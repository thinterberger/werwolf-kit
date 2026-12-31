// Plays through the built app in a phone-sized browser. Run: bun run build && bun run e2e
// Set SHOTS=<folder> to also save screenshots.
import { strict as assert } from 'node:assert'

import type { Page } from 'playwright-core'

import { WORDS } from '../src/lib/words'
import { launch } from './browser'

const PORT = 4179
const URL = `http://localhost:${PORT}/`
const shots = process.env['SHOTS']
const server = Bun.spawn(
  ['bunx', '--bun', 'vite', 'preview', '--port', String(PORT), '--strictPort'],
  { stdout: 'ignore', stderr: 'inherit' },
)
for (
  let i = 0;
  i < 50 &&
  !(await fetch(URL).then(
    (r) => r.ok,
    () => false,
  ));
  i++
)
  await Bun.sleep(100)

const browser = await launch()
const errors: string[] = []
const phone = async (locale: string, colorScheme: 'dark' | 'light', width = 390, height = 844) => {
  const context = await browser.newContext({
    locale,
    colorScheme,
    viewport: { width, height },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  })
  const page = await context.newPage()
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto(URL)
  return page
}
const shot = async (page: Page, name: string) => {
  if (shots !== undefined) await page.screenshot({ path: `${shots}/${name}.png` })
}
const btn = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })
const noSideScroll = async (page: Page, where: string) =>
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    `${where} scrolls sideways`,
  )
const hold = async (page: Page, selector: string, ms: number, during?: () => Promise<void>) => {
  const box = (await page.locator(selector).boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height - 20)
  await page.mouse.down()
  await page.waitForTimeout(ms)
  await during?.()
  await page.mouse.up()
}
const step = (name: string) => console.log(`✓ ${name}`)
/** Replaces the saved data. The app saves on every change, so write last and reload at once. */
const loadSaved = async (page: Page, json: string) => {
  await page.goto(URL)
  await page.evaluate((x) => localStorage.setItem('werwolf-kit:v1', x), json)
  await page.reload()
}

// Imposter
/** The word of the running round. */
const savedWord = async (page: Page) => {
  const json = await page.evaluate(() => localStorage.getItem('werwolf-kit:v1'))
  const id = /"word":"([^"]+)"/u.exec(json!)![1]
  return WORDS.find((w) => w.id === id)!
}
/** Everything about the word that must not be in the page, except on an open card. */
const noSecrets = async (page: Page, where: string) => {
  const { word, similar, hints } = await savedWord(page)
  const html = await page.locator('body').innerHTML()
  for (const text of [word, similar, ...hints].flatMap((x) => [x.de, x.en]))
    assert.ok(
      !new RegExp(`(?<!\\p{L})${RegExp.escape(text)}(?!\\p{L})`, 'u').test(html),
      `"${text}" is in the page: ${where}`,
    )
}
interface SeenCard {
  label: string
  main: string
  text: string
  starts: boolean
  places: string
}
/** Holds the card and reads it. */
const readCard = async (page: Page, during?: () => Promise<void>) => {
  let card: SeenCard | undefined
  await hold(page, '.card', 320, async () => {
    card = {
      label: await page.locator('.secret > .muted').innerText(),
      main: await page.locator('.big-word').innerText(),
      text: await page.locator('.tip').innerText(),
      starts: (await page.locator('.starts span').count()) > 0,
      places: await page
        .locator('.card, .secret > *, .hold')
        .evaluateAll((all) =>
          all
            .map((el) => [
              Math.round(el.getBoundingClientRect().y),
              el.clientHeight,
              getComputedStyle(el).color,
            ])
            .join(' '),
        ),
    }
    await during?.()
  })
  assert.equal(await page.locator('.secret').count(), 0, 'the card is covered after letting go')
  return card!
}
/** Passes the phone round and returns every card by name. */
const dealRound = async (
  page: Page,
  people: string[],
  each?: (name: string, card: SeenCard) => Promise<void>,
) => {
  const cards = new Map<string, SeenCard>()
  for (const name of people) {
    await page.getByRole('heading', { name, exact: true }).waitFor()
    const card = await readCard(page)
    cards.set(name, card)
    await each?.(name, card)
    await page.locator('.bar .primary').click()
  }
  await page.locator('.table').waitFor()
  return cards
}
const only = <T>(items: T[]) => {
  assert.equal(items.length, 1)
  return items[0]!
}

try {
  const page = await phone('en-US', 'dark')
  const names = [
    'Anna',
    'Ben',
    'Clara',
    'David',
    'Emma',
    'Felix',
    'Greta',
    'Hannes',
    'Ida',
    'Jonas',
  ]

  // Players
  assert.ok(await btn(page, 'Choose roles').isDisabled())
  await page.getByLabel('Add a name').fill([...names, 'Kim'].join(', '))
  await page.keyboard.press('Enter')
  await page.getByLabel('Add a name').fill('anna')
  await page.keyboard.press('Enter')
  await page.getByText('anna is already on the list.').waitFor()
  await page.getByLabel('Kim', { exact: true }).uncheck()
  await page.getByText('10 players', { exact: true }).waitFor()
  await shot(page, '1-players')
  await noSideScroll(page, 'players')
  await btn(page, 'Choose roles').click()
  step('players: add several, refuse duplicates, untick')

  // Roles and sets
  const row = (name: string) =>
    page
      .locator('.row')
      .filter({ has: page.getByRole('button', { name: new RegExp(`^${name}`, 'u') }) })
  const count = async (name: string) => Number(await row(name).locator('output').innerText())
  assert.deepEqual(
    [await count('Werewolf'), await count('Cupid'), await count('Villager')],
    [2, 1, 3],
  )
  await btn(page, 'Chaos').click()
  assert.equal(await count('Jester'), 1)
  assert.equal(await row('Jester').locator('.change').innerText(), '+1')
  assert.equal(await row('Villager').locator('.change').innerText(), '−3')
  await shot(page, '2-roles-chaos')
  assert.ok(await btn(page, 'One more: Elder').isDisabled())
  await btn(page, 'One fewer: Jester').click()
  await page.getByText(/^Adjusted/u).waitFor()
  await btn(page, 'One more: Jester').click()
  assert.equal(await page.getByText(/^Adjusted/u).count(), 0)
  await btn(page, 'Classic').click()
  await noSideScroll(page, 'roles')
  step('roles: sets update live, manual changes are marked')

  // Custom role in a custom team, placed in the night
  await btn(page, 'Create your own role').click()
  await page.getByLabel('Name', { exact: true }).fill('Vampire')
  await btn(page, '+ New team').click()
  await page.getByLabel('Team name').fill('Vampires')
  await page.getByLabel('What can this role do?').fill('Bites one player each night.')
  await page.getByLabel('Night order').selectOption({ label: 'After Werewolf, Lone Wolf' })
  await shot(page, '3-editor')
  await btn(page, 'Save').click()
  assert.ok(
    await page.getByRole('heading', { name: /^Vampires/u }).isVisible(),
    'the typed team is created on save',
  )
  await btn(page, 'One more: Vampire').click()
  assert.equal(await count('Villager'), 2)
  await row('Vampire').getByRole('button').first().click()
  assert.equal(
    await page.getByLabel('Night order').locator('option:checked').innerText(),
    'After Werewolf, Lone Wolf',
  )
  await page.keyboard.press('Escape')
  step('custom role: own team, night order, survives editing')

  // Reveal
  await btn(page, 'Deal roles').click()
  const dealt: Record<string, string> = {}
  for (const [i, name] of names.entries()) {
    await page.getByRole('heading', { name, exact: true }).waitFor()
    const next = page.locator('.bar .primary')
    assert.ok(await next.isDisabled(), 'cannot continue before looking')
    if (i === 0) {
      await shot(page, '4-reveal-hidden')
      await page.locator('.card').click()
      assert.ok(await next.isDisabled(), 'a short tap is not a look')
    }
    await hold(page, '.card', 320, async () => {
      dealt[name] = await page.locator('.face strong').innerText()
      if (i === 0) await shot(page, '5-reveal-open')
    })
    assert.equal(
      await page.locator('.face strong').count(),
      0,
      'role leaves the page after letting go',
    )
    if (i === 4) {
      await page.reload()
      await page.getByRole('heading', { name, exact: true }).waitFor()
      assert.equal(await page.locator('.face strong').count(), 0)
      await hold(page, '.card', 320, async () =>
        assert.equal(await page.locator('.face strong').innerText(), dealt[name]),
      )
    }
    await next.click()
  }
  const tally = Object.values(dealt)
  assert.equal(tally.filter((r) => r === 'Werewolf').length, 2)
  assert.equal(tally.filter((r) => r === 'Vampire').length, 1)
  step('reveal: hold only, hidden after release, survives a reload')

  // Handover
  await shot(page, '6-handover')
  await hold(page, '.holdable', 300)
  assert.equal(await page.getByText('Are you the game master?').count(), 0)
  await hold(page, '.holdable', 1100)
  await page.getByText('Are you the game master?').waitFor()
  await shot(page, '7-game-master')
  await btn(page, 'No').click()
  assert.equal(await page.getByRole('heading', { name: 'Overview' }).count(), 0)
  await hold(page, '.holdable', 1100)
  await btn(page, 'Yes, open the overview').click()
  await page.getByRole('heading', { name: 'Overview' }).waitFor()
  step('handover: long press, then yes or no')

  // Overview
  const details = (name: string) => seat(name).locator('.name').click()
  const seat = (name: string) => page.locator('.seat').filter({ hasText: name })
  for (const name of names)
    assert.ok((await seat(name).innerText()).includes(dealt[name]!), `${name} shows ${dealt[name]}`)
  const wolf = names.find((n) => dealt[n] === 'Werewolf')!
  const seer = names.find((n) => dealt[n] === 'Seer')!
  const tallyText = () => page.locator('.tally').innerText()
  assert.match(await tallyText(), /Werewolves\s+2/u)
  for (const name of [wolf, seer]) {
    await details(name)
    await btn(page, 'Lovers').click()
    if (name === wolf) {
      await page.getByLabel('Note').fill('In love')
      await shot(page, '8-player')
    }
    await btn(page, 'Close').click()
  }
  assert.match(await tallyText(), /Lovers\s+2/u)
  assert.match(await tallyText(), /Werewolves\s+2/u)
  await btn(page, `Mark ${wolf} as dead`).click()
  assert.match(await tallyText(), /9 of 10 alive/u)
  assert.match(await tallyText(), /Lovers\s+1/u)
  assert.match(await tallyText(), /Werewolves\s+1/u)
  await btn(page, `Mark ${wolf} as alive`).click()
  assert.match(await tallyText(), /10 of 10 alive/u)
  await btn(page, `Mark ${wolf} as dead`).click()
  const unlock = async () => {
    assert.equal(await page.locator('.seat').count(), 0, 'roles are covered')
    await hold(page, '.holdable', 1100)
    await btn(page, 'Yes, open the overview').click()
  }
  await page.reload()
  await unlock()
  await btn(page, 'Hide roles').click()
  await unlock()
  assert.match(await tallyText(), /9 of 10 alive/u)
  await btn(page, 'How a round works').click()
  await shot(page, '10-help')
  await btn(page, 'Close').click()
  await btn(page, 'By night order').click()
  const order = (await page.locator('.seat .wake').allInnerTexts()).map(Number)
  assert.deepEqual(
    order,
    [...order].toSorted((a, b) => a - b),
  )
  assert.ok(await page.getByText('Don’t wake up').isVisible())
  await page.evaluate(() => scrollTo(0, 0))
  await shot(page, '9-overview-night')
  await noSideScroll(page, 'overview')
  step('overview: lovers count in both teams, dead, notes, night order, reload')

  // The first player in the list opens too
  await btn(page, 'By player').click()
  await page.locator('.seat .name').first().click()
  await page.locator('dialog').getByRole('heading', { name: 'Anna' }).waitFor()
  await btn(page, 'Close').click()

  // Changing a role stays secret in the public list
  const villager = names.find((n) => dealt[n] === 'Villager')!
  await details(villager)
  await page.getByLabel('Change role').selectOption({ label: 'Werewolf' })
  await btn(page, 'Close').click()
  assert.match(await tallyText(), /Werewolves\s+2/u)
  await btn(page, 'Roles in play').click()
  assert.match(await page.locator('.role-list').innerText(), /Werewolf\s+2/u)
  await btn(page, 'Close').click()

  // A mis-tap on "show again" can be cancelled without revealing anything
  await details(villager)
  await btn(page, 'Show the card again').click()
  await btn(page, 'Cancel').click()
  await unlock()

  // Show one card again, then through the handover again
  await details(villager)
  await btn(page, 'Show the card again').click()
  await hold(page, '.card', 320, async () =>
    assert.equal(await page.locator('.face strong').innerText(), 'Werewolf'),
  )
  await btn(page, 'Done').click()
  await hold(page, '.holdable', 1100)
  await btn(page, 'Yes, open the overview').click()
  step('overview: change a role, show a card again')

  // Offline
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await page.context().setOffline(true)
  await page.reload()
  await unlock()
  await btn(page, 'New game').click()
  await btn(page, 'Deal again with the same roles').click()
  await page.getByRole('heading', { name: 'Anna', exact: true }).waitFor()
  await btn(page, 'Stop dealing').click()
  await page.locator('dialog').getByRole('button', { name: 'Stop dealing' }).click()
  await page.getByRole('heading', { name: 'Which roles?' }).waitFor()
  assert.equal(await count('Vampire'), 1)
  step('works offline, new game keeps people and roles')

  // Visibility settings
  await btn(page, 'Nothing').click()
  await btn(page, 'Deal roles').click()
  assert.equal(await page.locator('.role-list').count(), 0)
  await btn(page, 'Stop dealing').click()
  await page.locator('dialog').getByRole('button', { name: 'Stop dealing' }).click()
  await btn(page, 'Only roles').click()
  await btn(page, 'Deal roles').click()
  assert.ok((await page.locator('.role-list li').count()) > 0)
  assert.equal(await page.locator('.role-list b').count(), 0)
  step('roles in play: full, names only, hidden')

  // German, light, small phone, large group with long names
  const de = await phone('de-AT', 'light', 320, 568)
  await de
    .getByLabel('Name hinzufügen')
    .fill(
      Array.from({ length: 18 }, (_, i) => (i ? `Person ${i}` : 'Maximiliana-Alexandra')).join(','),
    )
  await de.keyboard.press('Enter')
  await shot(de, 'de-1-players')
  await noSideScroll(de, 'German players')
  await btn(de, 'Rollen wählen').click()
  await btn(de, 'Chaos').click()
  await shot(de, 'de-2-roles')
  await noSideScroll(de, 'German roles')
  await btn(de, 'Rollen verteilen').click()
  await shot(de, 'de-3-reveal-hidden')
  const label = (await de.locator('.hold').boundingBox())!
  const bar = (await de.locator('.bar .primary').boundingBox())!
  assert.ok(label.y + label.height <= bar.y, 'the hold area is not covered on a small phone')
  await hold(de, '.card', 320, async () => {
    await shot(de, 'de-3-reveal')
    await noSideScroll(de, 'German reveal')
  })
  await de.locator('.bar .primary').click()
  for (let i = 1; i < 18; i++) {
    await hold(de, '.card', 260)
    await de.locator('.bar .primary').click()
  }
  await hold(de, '.holdable', 1100)
  await btn(de, 'Ja, Übersicht öffnen').click()
  await shot(de, 'de-4-overview')
  await noSideScroll(de, 'German overview')
  await btn(de, 'Neues Spiel').click()
  await btn(de, 'Personen oder Rollen ändern').click()
  await btn(de, 'Switch language to English').click()
  await de.getByRole('heading', { name: 'Who is playing?' }).waitFor()
  step('German, light theme, small phone, 18 players, language switch')

  // No werewolves needs a confirmation
  await btn(de, 'Choose roles').click()
  for (let i = 0; i < 4; i++) await btn(de, 'One fewer: Werewolf').click()
  await btn(de, 'Deal roles').click()
  await btn(de, 'Change roles').click()
  assert.equal(await de.locator('.card').count(), 0)
  await btn(de, 'Deal roles').click()
  await btn(de, 'Deal anyway').click()
  await de.locator('.card').waitFor()
  step('dealing without werewolves asks first')

  // Imposter. Data saved before there was a second game still loads, with Werewolf chosen.
  const im = await phone('en-US', 'light')
  const five = ['Anna', 'Ben', 'Clara', 'David', 'Emma']
  await loadSaved(
    im,
    JSON.stringify({
      players: five.map((name, i) => ({ id: String(i), name, present: true })),
      set: 'chaos',
      counts: null,
      roles: [],
      teams: [],
      visibility: 'full',
      lang: null,
      sort: 'player',
      game: null,
    }),
  )
  const pressed = (name: string) =>
    btn(im, name)
      .getAttribute('aria-pressed')
      .then((x) => x === 'true')
  assert.ok(await pressed('Werewolf'))
  await im.getByText('5 players Works best with 6 to 18 players.').waitFor()
  await btn(im, 'Choose roles').click()
  assert.ok(await pressed('Chaos'), 'old settings survive')
  await btn(im, '5 players').click()
  step('old saved data still loads')

  // Choosing the game
  await btn(im, 'Imposter').click()
  await im.getByText(/^Find out who doesn’t know/u).waitFor()
  assert.equal(await im.getByText('Everyone except the game master').count(), 0)
  assert.equal(await im.locator('.bar .hint').innerText(), '5 players')
  await im.getByLabel('Ben', { exact: true }).uncheck()
  await im.getByLabel('Clara', { exact: true }).uncheck()
  await im.getByText('3 players Works best with 4 to 8 players.').waitFor()
  await im.getByLabel('David', { exact: true }).uncheck()
  assert.ok(await btn(im, 'Set up the round').isDisabled())
  await im.reload()
  assert.ok(await pressed('Imposter'), 'the chosen game is saved')
  for (const name of ['Ben', 'Clara', 'David']) await im.getByLabel(name, { exact: true }).check()
  await shot(im, 'im-1-players')
  await btn(im, 'Set up the round').click()
  step('imposter: choose the game, texts and numbers follow')

  // Setup
  const number = () => im.locator('.count output').innerText()
  assert.equal(await number(), '1')
  assert.ok(await btn(im, 'One fewer imposter').isDisabled())
  await btn(im, 'One more imposter').click()
  assert.equal(await number(), '2')
  assert.ok(await btn(im, 'One more imposter').isDisabled(), 'fewer than half are imposters')
  await im.getByText('Suggested: 1').waitFor()
  await btn(im, '5 players').click()
  await im.getByLabel('Emma', { exact: true }).uncheck()
  await btn(im, 'Set up the round').click()
  assert.equal(await number(), '1', 'the number stays valid with fewer players')
  await btn(im, '4 players').click()
  await im.getByLabel('Emma', { exact: true }).check()
  await btn(im, 'Set up the round').click()
  await btn(im, 'One fewer imposter').click()
  assert.ok(await pressed('Only when starting'))
  await btn(im, 'Undercover').click()
  assert.equal(await btn(im, 'Only when starting').count(), 0, 'no hints in Undercover')
  await btn(im, 'Imposter').click()
  await btn(im, 'Always').click()
  const categories = ['Food and drink', 'Places', 'Pop culture', 'Everyday life']
  for (const name of categories) await btn(im, name).click()
  await btn(im, 'Parties').click()
  assert.ok(await pressed('Parties'), 'the last category stays')
  await im.getByText('At least one category has to stay.').waitFor()
  assert.equal(await im.getByLabel(/^Dirty words/u).isChecked(), false)
  await shot(im, 'im-2-setup')
  await noSideScroll(im, 'imposter setup')
  await im.reload()
  await btn(im, 'Set up the round').click()
  assert.ok(await pressed('Always'), 'the settings are saved')
  assert.equal(await pressed('Pop culture'), false)
  await btn(im, 'How a round works').click()
  await im.locator('dialog').getByRole('heading', { name: 'Undercover' }).waitFor()
  await im.locator('dialog').evaluate((d) => d.scrollTo(0, d.scrollHeight))
  assert.ok((await btn(im, 'Close').boundingBox())!.y >= 0, 'the help can be closed at its end')
  await btn(im, 'Close').click()
  step('imposter: number, hints and categories, all saved')

  // Dealing, with a reload in the middle
  await btn(im, 'Deal the cards').click()
  await btn(im, 'Stop dealing').click()
  await btn(im, 'Keep dealing').click()
  assert.ok(await im.locator('.bar .primary').isDisabled(), 'cannot continue before looking')
  await im.locator('.card').click()
  assert.ok(await im.locator('.bar .primary').isDisabled(), 'a short tap is not a look')
  await noSecrets(im, 'covered card')
  const cards = await dealRound(im, five, async (name, card) => {
    if (name !== 'Clara') return
    await im.reload()
    await im.getByRole('heading', { name, exact: true }).waitFor()
    assert.ok(await im.locator('.bar .primary').isDisabled())
    assert.deepEqual(await readCard(im), card, 'the same card after a reload')
  })
  const secret = await savedWord(im)
  assert.equal(secret.category, 'party')
  const imposter = only(five.filter((n) => cards.get(n)!.label === 'You are'))
  assert.equal(cards.get(imposter)!.main, 'Imposter')
  assert.ok(secret.hints.some((h) => cards.get(imposter)!.text.startsWith(`Your hint: “${h.en}”.`)))
  for (const name of five.filter((n) => n !== imposter)) {
    assert.equal(cards.get(name)!.label, 'Your word is')
    assert.equal(cards.get(name)!.main, secret.word.en)
  }
  assert.equal(
    new Set([...cards.values()].map((c) => c.places)).size,
    1,
    'all cards have the same layout and colours',
  )
  const starter = only(five.filter((n) => cards.get(n)!.starts))
  step('imposter: one imposter, the same word for all others, same layout, survives a reload')

  // The table
  const atTable = async () => {
    await im.getByRole('heading', { name: `${starter} starts` }).waitFor()
    await im.getByText('1 imposter is among you.').waitFor()
    await noSecrets(im, 'table')
  }
  await atTable()
  await shot(im, 'im-3-table')
  await im.reload()
  await atTable()
  await btn(im, 'Look at a card again').click()
  await noSecrets(im, 'names on the table')
  await btn(im, 'Close').click()
  await btn(im, 'Look at a card again').click()
  await btn(im, imposter).click()
  await noSecrets(im, 'look again')
  await btn(im, 'Cancel').click()
  await atTable()
  for (const name of [imposter, five.find((n) => n !== imposter)!]) {
    await btn(im, 'Look at a card again').click()
    await btn(im, name).click()
    await im.getByRole('heading', { name, exact: true }).waitFor()
    assert.deepEqual(await readCard(im), cards.get(name))
    await btn(im, 'Done').click()
    await atTable()
  }
  await btn(im, 'How a round works').click()
  await im.waitForTimeout(250)
  await shot(im, 'im-4-help')
  await btn(im, 'Close').click()
  step('imposter: nothing secret on the table, look again, reload')

  // The result in two steps
  const shown = im.locator('.big-word')
  await im.locator('.holdable').click()
  await hold(im, '.holdable', 400)
  await atTable()
  const showWho = async () => {
    await hold(im, '.holdable', 1100)
    await im.waitForTimeout(400)
    await im.getByRole('heading', { name: imposter, exact: true }).waitFor()
    await im.getByText('The imposter was').waitFor()
    assert.equal(await shown.count(), 0, 'letting go does not show the word')
    await noSecrets(im, 'first step of the result')
  }
  await showWho()
  await shot(im, 'im-5-who')
  await im.reload()
  await atTable()
  await showWho()
  // A double tap must not skip the word.
  const show = (await btn(im, 'Show the word').boundingBox())!
  await im.mouse.dblclick(show.x + show.width / 2, show.y + show.height / 2)
  assert.equal(await shown.innerText(), secret.word.en)
  await shot(im, 'im-6-word')
  await im.reload()
  await atTable()
  // The same with a keyboard
  await im.locator('.holdable').focus()
  await im.keyboard.down(' ')
  await im.waitForTimeout(1100)
  await im.keyboard.up(' ')
  await im.waitForTimeout(400)
  assert.equal(await shown.count(), 0)
  await btn(im, 'Show the word').press('Enter')
  assert.equal(await shown.innerText(), secret.word.en)
  await im.waitForTimeout(500)
  step('imposter: result only after a long press, the word one step later, reload covers it')

  // The next rounds
  await btn(im, 'Next round').click()
  await dealRound(im, five)
  const second = await savedWord(im)
  assert.notEqual(second.id, secret.id)
  await btn(im, 'New round').click()
  await noSecrets(im, 'new round')
  await btn(im, 'Deal a new word').click()
  await im.getByRole('heading', { name: 'Anna', exact: true }).waitFor()
  assert.ok(![secret.id, second.id].includes((await savedWord(im)).id))
  await dealRound(im, five)
  await btn(im, 'New round').click()
  await btn(im, 'Change setup').click()
  await im.getByRole('heading', { name: 'Round setup' }).waitFor()
  assert.ok(await pressed('Always'))
  step('imposter: next round has a new word, also without showing the old one')

  // Undercover: no card says anything about the role
  await btn(im, 'Undercover').click()
  await btn(im, 'Deal the cards').click()
  const markup = new Set<string>()
  const under = new Map<string, SeenCard>()
  for (const name of five) {
    await im.getByRole('heading', { name, exact: true }).waitFor()
    const card = await readCard(im, async () => {
      const html = await im.locator('.card').innerHTML()
      assert.doesNotMatch(html, /imposter|undercover/iu)
      // Apart from the word itself and who starts, all cards are the same.
      markup.add(
        html
          .replace(/(<strong[^>]*?) style="[^"]*">[^<]*/u, '$1>')
          .replace('<span>You start</span>', ''),
      )
    })
    under.set(name, card)
    await im.locator('.bar .primary').click()
  }
  assert.equal(markup.size, 1, 'the cards have the same form')
  const both = await savedWord(im)
  const wordFor = (name: string) => under.get(name)!.main
  const odd = only(five.filter((n) => five.filter((x) => wordFor(x) === wordFor(n)).length === 1))
  const normal = wordFor(five.find((n) => n !== odd)!)
  assert.deepEqual([wordFor(odd), normal].toSorted(), [both.word.en, both.similar.en].toSorted())
  await im.getByText('One of you has a different word and doesn’t know it.').waitFor()
  await noSecrets(im, 'undercover table')
  await shot(im, 'im-7-undercover')
  await hold(im, '.holdable', 1100)
  await im.getByRole('heading', { name: odd, exact: true }).waitFor()
  await noSecrets(im, 'undercover, first step')
  await im.waitForTimeout(400)
  await btn(im, 'Show both words').click()
  assert.match(
    await im.locator('.words').innerText(),
    new RegExp(`Everyone else had\\s+${normal}\\s+${odd} had\\s+${wordFor(odd)}`, 'u'),
  )
  await shot(im, 'im-8-undercover-words')
  await im.waitForTimeout(500)
  await btn(im, 'Change setup').click()
  await btn(im, 'Imposter').click()
  step('undercover: a similar word for one, and no card tells who it is')

  // Dirty words
  const categoriesDealt = async (rounds: number) => {
    const found: string[] = []
    for (let i = 0; i < rounds; i++) {
      // Not where "Stop dealing" was a moment ago: that would count as a double tap.
      await btn(im, 'Deal the cards').click({ position: { x: 12, y: 12 } })
      found.push((await savedWord(im)).category)
      await btn(im, 'Stop dealing').click()
      await im.locator('dialog').getByRole('button', { name: 'Stop dealing' }).click()
    }
    return found
  }
  assert.deepEqual([...new Set(await categoriesDealt(12))], ['party'])
  await im.getByLabel(/^Dirty words/u).check()
  await im.reload()
  await btn(im, 'Set up the round').click()
  assert.ok(await im.getByLabel(/^Dirty words/u).isChecked(), 'the choice is saved')
  assert.deepEqual([...new Set(await categoriesDealt(40))].toSorted(), ['dirty', 'party'])
  step('dirty words: off at first, then mixed in')

  // German on a small phone, with a long name and a long word
  const small = await phone('de-AT', 'dark', 320, 568)
  const crew = ['Maximiliana-Alexandra', 'Ben', 'Clara', 'David']
  await btn(small, 'Imposter').click()
  await small.getByLabel('Name hinzufügen').fill(crew.join(','))
  await small.keyboard.press('Enter')
  await noSideScroll(small, 'German imposter players')
  await btn(small, 'Runde einrichten').click()
  await btn(small, 'Undercover').click()
  await small.getByLabel(/^Versaute Wörter/u).check()
  await shot(small, 'im-de-1-setup')
  await noSideScroll(small, 'German imposter setup')
  await btn(small, 'Karten verteilen').click()
  const area = (await small.locator('.hold').boundingBox())!
  const footer = (await small.locator('.bar .primary').boundingBox())!
  assert.ok(area.y + area.height <= footer.y, 'the hold area is not covered on a small phone')
  await dealRound(small, crew)
  await small.getByText('Eine Person hat ein anderes Wort und weiß es nicht.').waitFor()
  await noSecrets(small, 'German table')
  await shot(small, 'im-de-2-table')
  await noSideScroll(small, 'German table')
  await hold(small, '.holdable', 1100)
  await small.waitForTimeout(400)
  await btn(small, 'Beide Wörter zeigen').click()
  assert.equal(await small.locator('.big-word').count(), 2)
  await shot(small, 'im-de-3-words')
  await noSideScroll(small, 'German result')
  await small.waitForTimeout(500)
  await btn(small, 'Nächste Runde').click()
  await small.getByRole('heading', { name: crew[0]!, exact: true }).waitFor()

  // Two taps in the same place: the second one must not deal cards.
  const start = (await small.locator('.bar .primary').boundingBox())!
  await hold(small, '.card', 320)
  await btn(small, 'Verteilen abbrechen').click()
  await small.locator('dialog').getByRole('button', { name: 'Verteilen abbrechen' }).click()
  await btn(small, '4 Personen').click()
  await small.waitForTimeout(800)
  const middle = [start.x + start.width / 2, start.y + start.height / 2] as const
  await small.mouse.click(...middle)
  await small.waitForTimeout(300)
  await small.mouse.click(...middle)
  assert.equal(await small.locator('.card').count(), 0, 'a double tap stays on the setup screen')
  await small.waitForTimeout(800)
  await small.mouse.click(...middle)
  await small.locator('.card').waitFor()

  // A very long name without spaces
  await small.evaluate(() => {
    const saved = localStorage.getItem('werwolf-kit:v1') ?? ''
    localStorage.setItem(
      'werwolf-kit:v1',
      saved
        .replaceAll(
          /"name":"[^"]*","imposter":true/gu,
          '"name":"Donaudampfschifffahrtsgesellschaftskapitän","imposter":true',
        )
        .replace('"phase":"deal"', '"phase":"table"'),
    )
  })
  await small.reload()
  await hold(small, '.holdable', 1100)
  await small.waitForTimeout(400)
  await btn(small, 'Beide Wörter zeigen').click()
  await noSideScroll(small, 'result with a very long name')
  step('imposter in German on a small phone, double taps, very long names')

  // Text size and real touch: the finger that holds must never answer the question
  const people = ['Anna', 'Benjamin', 'Maximilian', 'David']
  const roles = ['seer', 'werewolf', 'villager', 'bodyguard']
  const save = (phase: string) =>
    JSON.stringify({
      players: people.map((name, i) => ({ id: String(i), name, present: true })),
      set: 'chaos',
      sort: 'night',
      game: phase && {
        seats: people.map((name, i) => ({
          name,
          role: roles[i],
          extraTeams: i < 2 ? ['lovers'] : [],
          alive: i !== 1,
          note: '',
        })),
        dealt: Object.fromEntries(roles.map((x) => [x, 1])),
        phase,
        current: 3,
      },
    })
  const saveRound = (phase: string) =>
    JSON.stringify({
      players: people.map((name, i) => ({ id: String(i), name, present: true })),
      kind: 'imposter',
      round: phase && {
        version: 'undercover',
        word: 'pregnancy-test',
        swapped: false,
        seats: people.map((name, i) => ({ name, imposter: i === 2, hint: null })),
        starter: 3,
        phase,
        current: 3,
      },
    })
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 844],
  ] as const)
    for (const percent of [100, 115, 130, 160])
      for (const locale of ['de', 'en']) {
        const where = `${width}x${height}, ${percent}%, ${locale}`
        const context = await browser.newContext({
          locale,
          viewport: { width, height },
          isMobile: true,
          hasTouch: true,
        })
        const p = await context.newPage()
        p.setDefaultTimeout(5000)
        const cdp = await context.newCDPSession(p)
        await cdp.send('Page.enable')
        await cdp.send('Page.setFontSizes', {
          fontSizes: { standard: Math.round((16 * percent) / 100) },
        })
        const load = (phase: string) => loadSaved(p, save(phase))
        const touch = async (
          selector: string,
          at: number,
          ms: number,
          during?: () => Promise<void>,
        ) => {
          await p.locator(selector).scrollIntoViewIfNeeded()
          const box = (await p.locator(selector).boundingBox())!
          const point = {
            x: box.x + box.width / 2,
            y: Math.min(box.y + box.height * at, height - 2),
          }
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
          await p.waitForTimeout(ms)
          await during?.()
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
          await p.waitForTimeout(420)
        }
        const fits = async (screen: string) => {
          assert.ok(
            await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            `${screen} scrolls sideways (${where})`,
          )
          // Texts of one short word must not be broken apart, and nothing may cover them.
          const broken = await p.evaluate(() =>
            [
              ...document.querySelectorAll(
                '.row .person, .row .grow > span:not(.emoji):not(.who):not(.wake)',
              ),
            ].flatMap((el) => {
              const node = [...el.childNodes].find((n) => (n.textContent ?? '').trim() !== '')!
              const range = document.createRange()
              range.selectNodeContents(node)
              const word = node.textContent!.trim()
              return word.length <= 8 && !word.includes(' ') && range.getClientRects().length > 1
                ? [word]
                : []
            }),
          )
          assert.deepEqual(broken, [], `${screen}: broken words (${where})`)
        }

        await load('')
        await p.locator('.bar .primary').tap()
        await fits('roles')
        if (percent === 160) await shot(p, `big-roles-${width}-${locale}`)

        await load('deal')
        await touch('.hold', 0.5, 320, async () => {
          const text = (await p.locator('.face p:last-child').boundingBox())!
          assert.ok(
            text.y >= 0 && text.y + text.height <= height,
            `the role text is visible while holding (${where})`,
          )
          if (percent === 160) await shot(p, `big-card-${width}-${locale}`)
        })
        assert.ok(await p.locator('.bar .primary').isEnabled(), `the label can be held (${where})`)

        await load('overview')
        for (const at of [0.15, 0.5, 0.85]) {
          await touch('.holdable', at, 1250)
          assert.equal(
            await p.locator('.overview').count(),
            0,
            `release opened the overview (${where})`,
          )
          assert.equal(
            await p.locator('dialog[open]').count(),
            1,
            `release closed the question (${where})`,
          )
          await p.locator('dialog .secondary').tap()
          assert.equal(await p.locator('dialog[open]').count(), 0)
        }
        await touch('.holdable', 0.5, 1250)
        await p.locator('dialog .primary').tap()
        await p.locator('.overview').waitFor()
        await fits('overview')
        if (percent === 160) await shot(p, `big-overview-${width}-${locale}`)

        // Imposter with the longest words
        const loadRound = (phase: string) => loadSaved(p, saveRound(phase))
        await loadRound('')
        await p.locator('.bar .primary').tap()
        await p.locator('.count').waitFor()
        await fits('imposter setup')
        if (percent === 160) await shot(p, `big-im-setup-${width}-${locale}`)

        await loadRound('deal')
        await touch('.hold', 0.5, 320, async () => {
          for (const part of ['.big-word', '.tip', '.starts span']) {
            const box = (await p.locator(part).boundingBox())!
            const top = (await p.locator('.hold').boundingBox())!.y
            assert.ok(
              box.y >= 0 && box.y + box.height <= Math.min(top, height),
              `${part} is visible while holding (${where})`,
            )
          }
          if (percent === 160) await shot(p, `big-im-card-${width}-${locale}`)
        })
        assert.ok(await p.locator('.bar .primary').isEnabled(), `the label can be held (${where})`)

        for (const at of [0.15, 0.5, 0.85]) {
          await loadRound('table')
          await fits('table')
          await touch('.holdable', at, 1250)
          await p.locator('.result').waitFor()
          assert.equal(
            await p.locator('.big-word').count(),
            0,
            `release showed the word (${where})`,
          )
        }
        const tapped = (await p.locator('.words .primary').boundingBox())!
        await p.locator('.words .primary').tap()
        assert.equal(await p.locator('.big-word').count(), 2)
        await p.waitForTimeout(400)
        await p.touchscreen.tap(tapped.x + tapped.width / 2, tapped.y + tapped.height / 2)
        await p.waitForTimeout(100)
        assert.equal(
          await p.locator('.big-word').count(),
          2,
          `a second tap skips the word (${where})`,
        )
        await fits('imposter result')
        if (percent === 160) await shot(p, `big-im-result-${width}-${locale}`)
        await context.close()
      }
  step('large text on three phone sizes, with real touch')

  assert.deepEqual(errors, [])
  step('no browser errors')
} finally {
  await browser.close()
  server.kill()
}

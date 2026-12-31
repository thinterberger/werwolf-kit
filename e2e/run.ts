// Plays through the built app in a phone-sized browser. Run: bun run build && bun run e2e
// Set SHOTS=<folder> to also save screenshots.
import { strict as assert } from 'node:assert'
import type { Page } from 'playwright-core'
import { launch } from './browser'

const PORT = 4179
const URL = `http://localhost:${PORT}/`
const shots = process.env.SHOTS
const server = Bun.spawn(['bunx', '--bun', 'vite', 'preview', '--port', String(PORT), '--strictPort'], { stdout: 'ignore', stderr: 'inherit' })
for (let i = 0; i < 50 && !(await fetch(URL).then((r) => r.ok, () => false)); i++) await Bun.sleep(100)

const browser = await launch()
const errors: string[] = []
const phone = async (locale: string, colorScheme: 'dark' | 'light', size = { width: 390, height: 844 }) => {
  const context = await browser.newContext({ locale, colorScheme, viewport: size, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })
  const page = await context.newPage()
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto(URL)
  return page
}
const shot = async (page: Page, name: string) => {
  if (shots) await page.screenshot({ path: `${shots}/${name}.png` })
}
const btn = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' })
const noSideScroll = async (page: Page, where: string) =>
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${where} scrolls sideways`)
const hold = async (page: Page, selector: string, ms: number, during?: () => Promise<void>) => {
  const box = (await page.locator(selector).boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height - 20)
  await page.mouse.down()
  await page.waitForTimeout(ms)
  await during?.()
  await page.mouse.up()
}
const step = (name: string) => console.log(`✓ ${name}`)

try {
  const page = await phone('en-US', 'dark')
  const names = ['Anna', 'Ben', 'Clara', 'David', 'Emma', 'Felix', 'Greta', 'Hannes', 'Ida', 'Jonas']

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
  const row = (name: string) => page.locator('.row').filter({ has: page.getByRole('button', { name: new RegExp(`^${name}`) }) })
  const count = async (name: string) => Number(await row(name).locator('output').innerText())
  assert.deepEqual([await count('Werewolf'), await count('Cupid'), await count('Villager')], [2, 1, 3])
  await btn(page, 'Chaos').click()
  assert.equal(await count('Jester'), 1)
  assert.equal(await row('Jester').locator('.change').innerText(), '+1')
  assert.equal(await row('Villager').locator('.change').innerText(), '−3')
  await shot(page, '2-roles-chaos')
  assert.ok(await btn(page, 'One more: Elder').isDisabled())
  await btn(page, 'One fewer: Jester').click()
  await page.getByText(/^Adjusted/).waitFor()
  await btn(page, 'One more: Jester').click()
  assert.equal(await page.getByText(/^Adjusted/).count(), 0)
  await btn(page, 'Classic').click()
  await noSideScroll(page, 'roles')
  step('roles: sets update live, manual changes are marked')

  // Custom role in a custom team, placed in the night
  await btn(page, 'Create your own role').click()
  await page.getByLabel('Name', { exact: true }).fill('Vampire')
  await btn(page, '+ New team').click()
  await page.getByLabel('Team name').fill('Vampires')
  await btn(page, 'Create team').click()
  await page.getByLabel('What can this role do?').fill('Bites one player each night.')
  await page.getByLabel('Night order').selectOption({ label: 'After Werewolf, Lone Wolf' })
  await shot(page, '3-editor')
  await btn(page, 'Save').click()
  await btn(page, 'One more: Vampire').click()
  assert.equal(await count('Villager'), 2)
  await row('Vampire').getByRole('button').first().click()
  assert.equal(await page.getByLabel('Night order').locator('option:checked').innerText(), 'After Werewolf, Lone Wolf')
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
    assert.equal(await page.locator('.face strong').count(), 0, 'role leaves the page after letting go')
    if (i === 4) {
      await page.reload()
      await page.getByRole('heading', { name, exact: true }).waitFor()
      assert.equal(await page.locator('.face strong').count(), 0)
      await hold(page, '.card', 320, async () => assert.equal(await page.locator('.face strong').innerText(), dealt[name]))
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
  const seat = (name: string) => page.locator('.seat').filter({ hasText: name })
  for (const name of names) assert.ok((await seat(name).innerText()).includes(dealt[name]!), `${name} shows ${dealt[name]}`)
  const wolf = names.find((n) => dealt[n] === 'Werewolf')!
  const seer = names.find((n) => dealt[n] === 'Seer')!
  const tallyText = () => page.locator('.tally').innerText()
  assert.match(await tallyText(), /Werewolves\s+2/)
  for (const name of [wolf, seer]) {
    await btn(page, `Details for ${name}`).click()
    await btn(page, 'Lovers').click()
    if (name === wolf) {
      await page.getByLabel('Note').fill('In love')
      await shot(page, '8-player')
    }
    await btn(page, 'Close').click()
  }
  assert.match(await tallyText(), /Lovers\s+2/)
  assert.match(await tallyText(), /Werewolves\s+2/)
  await btn(page, `${wolf} is dead`).click()
  assert.match(await tallyText(), /9 of 10 alive/)
  assert.match(await tallyText(), /Lovers\s+1/)
  assert.match(await tallyText(), /Werewolves\s+1/)
  await page.reload()
  assert.match(await tallyText(), /9 of 10 alive/)
  await btn(page, 'By night order').click()
  const order = (await page.locator('.seat .wake').allInnerTexts()).map(Number)
  assert.deepEqual(order, [...order].sort((a, b) => a - b))
  assert.ok(await page.getByText('Don’t wake up').isVisible())
  await page.evaluate(() => scrollTo(0, 0))
  await shot(page, '9-overview-night')
  await noSideScroll(page, 'overview')
  step('overview: lovers count in both teams, dead, notes, night order, reload')

  // Changing a role stays secret in the public list
  const villager = names.find((n) => dealt[n] === 'Villager')!
  await btn(page, `Details for ${villager}`).click()
  await page.getByLabel('Change role').selectOption({ label: 'Werewolf' })
  await btn(page, 'Close').click()
  assert.match(await tallyText(), /Werewolves\s+2/)
  await btn(page, 'Roles in play').click()
  assert.match(await page.locator('.role-list').innerText(), /Werewolf\s+2/)
  await btn(page, 'Close').click()

  // Show one card again, then through the handover again
  await btn(page, `Details for ${villager}`).click()
  await btn(page, 'Show the card again').click()
  await hold(page, '.card', 320, async () => assert.equal(await page.locator('.face strong').innerText(), 'Werewolf'))
  await btn(page, 'Done').click()
  await hold(page, '.holdable', 1100)
  await btn(page, 'Yes, open the overview').click()
  step('overview: change a role, show a card again')

  // Offline
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.context().setOffline(true)
  await page.reload()
  await page.getByRole('heading', { name: 'Overview' }).waitFor()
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
  const de = await phone('de-AT', 'light', { width: 320, height: 568 })
  await de.getByLabel('Name hinzufügen').fill(Array.from({ length: 18 }, (_, i) => (i ? `Person ${i}` : 'Maximiliana-Alexandra')).join(','))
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

  assert.deepEqual(errors, [])
  step('no browser errors')
} finally {
  await browser.close()
  server.kill()
}

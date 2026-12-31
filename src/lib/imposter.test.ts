import { describe, expect, test } from 'bun:test'

import {
  cardOf,
  dealRound,
  DEFAULT_SETTINGS,
  imposterCount,
  maxImposters,
  moreImpostersFrom,
  pickWord,
  suggestedImposters,
  wordsOf,
} from './imposter'
import { restore } from './saved'
import type { Round, Settings } from './types'
import { CATEGORIES, wordById, WORDS } from './words'

const names = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
const LANGS = ['de', 'en'] as const
const settings = (change: Partial<Settings> = {}): Settings => ({ ...DEFAULT_SETTINGS, ...change })
const dealt = (change: Partial<Settings> = {}, people = names) =>
  dealRound(people, settings(change), []).round
const rounds = (n: number, change: Partial<Settings> = {}, people = names) =>
  Array.from({ length: n }, () => dealt(change, people))
/** Plays rounds one after the other and returns the ids of their words. */
const play = (n: number, change: Partial<Settings> = {}, before: string[] = []) => {
  let used = before
  return Array.from({ length: n }, () => {
    const picked = pickWord(settings(change), used)
    used = picked.used
    return picked.word.id
  })
}
const isDirty = (id: string) => wordById(id)!.category === 'dirty'
const hasHint = (round: Round) => round.seats.map((s) => s.hint !== null)
const load = (value: unknown) => restore(JSON.stringify(value))
const imposterSeats = (round: Round) => round.seats.filter((s) => s.imposter)

describe('number of imposters', () => {
  test('the suggestion is 1, and 2 from 8 players', () => {
    expect([3, 4, 7, 8, 12, 20].map((n) => suggestedImposters(n))).toEqual([1, 1, 1, 2, 2, 2])
  })
  test('the limit stays below half of the players', () => {
    expect([3, 4, 5, 6, 7, 8, 9, 20].map((n) => maxImposters(n))).toEqual([1, 1, 2, 2, 3, 3, 4, 4])
    for (let n = 3; n <= 40; n++) {
      expect(maxImposters(n) * 2).toBeLessThan(n)
      expect(suggestedImposters(n)).toBeLessThanOrEqual(maxImposters(n))
    }
  })
  test('one more is possible from the number of players that is shown', () => {
    for (let n = 3; n <= 20; n++) {
      const from = moreImpostersFrom(n)
      if (from === null) expect(maxImposters(n)).toBe(4)
      else {
        expect(maxImposters(from)).toBe(maxImposters(n) + 1)
        expect(maxImposters(from - 1)).toBe(maxImposters(n))
      }
    }
  })
  test('a chosen number stays valid when players leave', () => {
    expect(imposterCount(null, 8)).toBe(2)
    expect(imposterCount(3, 8)).toBe(3)
    expect(imposterCount(3, 5)).toBe(2)
    expect(imposterCount(3, 3)).toBe(1)
    expect(imposterCount(0, 8)).toBe(1)
  })
})

describe('dealing a round', () => {
  test('every player gets a card, and the right number are imposters', () => {
    for (const imposters of [null, 1, 2, 3])
      for (const round of rounds(50, { imposters })) {
        expect(round.seats.map((s) => s.name)).toEqual(names)
        expect(imposterSeats(round)).toHaveLength(imposters ?? 2)
        const cards = names.map((_, i) => cardOf(round, i))
        expect(cards.filter((c) => 'hint' in c)).toHaveLength(imposters ?? 2)
        const words = new Set(cards.flatMap((c) => ('word' in c ? [c.word] : [])))
        expect([...words]).toEqual([wordById(round.word)!.word])
      }
  })
  test('imposter and starter are pure chance and independent', () => {
    const people = ['A', 'B', 'C', 'D']
    const hits = Array.from({ length: 16 }, () => 0)
    for (const round of rounds(16_000, {}, people))
      hits[round.starter * 4 + round.seats.findIndex((s) => s.imposter)]!++
    for (const h of hits) expect(Math.abs(h - 1000)).toBeLessThan(180)
  })
  test('undercover: everyone has a word, and nothing tells the imposter', () => {
    let swapped = 0
    for (const round of rounds(400, { version: 'undercover', hints: 'always', dirty: true })) {
      const { word, similar } = wordById(round.word)!
      const { group, imposters } = wordsOf(round)
      expect(new Set([group, imposters])).toEqual(new Set([word, similar]))
      for (const [i, seat] of round.seats.entries()) {
        expect(cardOf(round, i)).toEqual({ word: seat.imposter ? imposters! : group })
        expect(seat.hint).toBeNull()
      }
      if (round.swapped) swapped++
    }
    expect(Math.abs(swapped - 200)).toBeLessThan(60)
  })
})

describe('hints', () => {
  test('always: every imposter, and nobody else', () => {
    const seen = new Set<number | null>()
    for (const round of rounds(100, { hints: 'always' })) {
      expect(hasHint(round)).toEqual(round.seats.map((s) => s.imposter))
      for (const s of imposterSeats(round)) seen.add(s.hint)
    }
    // Both hints of a word come up.
    expect(seen).toEqual(new Set([0, 1]))
  })
  test('starter: only an imposter who starts', () => {
    const many = rounds(300, { hints: 'starter' })
    for (const round of many)
      expect(hasHint(round)).toEqual(round.seats.map((s, i) => s.imposter && i === round.starter))
    expect(many.some((r) => hasHint(r).includes(true))).toBe(true)
  })
  test('never: nobody', () => {
    for (const round of rounds(100, { hints: 'never' })) expect(hasHint(round)).not.toContain(true)
  })
  test('the card shows a hint of the word', () => {
    for (const round of rounds(50, { hints: 'always' })) {
      const i = round.seats.findIndex((s) => s.imposter)
      const card = cardOf(round, i)
      const hint = 'hint' in card ? card.hint : null
      expect(wordById(round.word)!.hints.some((h) => h === hint)).toBe(true)
    }
  })
})

describe('picking words', () => {
  test('no word twice until all were used, then never twice in a row', () => {
    for (let i = 0; i < 200; i++) {
      const played = play(41, { categories: ['food'] })
      expect(new Set(played.slice(0, 20)).size).toBe(20)
      expect(new Set(played.slice(20, 40)).size).toBe(20)
      expect(played[20]).not.toBe(played[19])
      expect(played[40]).not.toBe(played[39])
    }
    expect(new Set(play(100)).size).toBe(100)
  })
  test('only the chosen categories', () => {
    const played = play(60, { categories: ['pop', 'party'] })
    expect(new Set(played.map((id) => wordById(id)!.category))).toEqual(new Set(['pop', 'party']))
  })
  test('starting one category again keeps the others in mind', () => {
    const all = play(100)
    const { used } = pickWord(settings({ categories: ['food'] }), all)
    expect(used).toHaveLength(81)
  })
  test('dirty words only if wanted, then about every third round', () => {
    expect(play(200).some((id) => isDirty(id))).toBe(false)
    const dirty = play(3000, { dirty: true, categories: ['places'] }).filter((id) => isDirty(id))
    expect(Math.abs(dirty.length - 1000)).toBeLessThan(150)
    // They have a list of their own: 100 different ones before any comes again.
    expect(new Set(dirty.slice(0, 100)).size).toBe(100)
  })
})

describe('word list', () => {
  test('5 times 20 words and 100 dirty ones, with unique ids', () => {
    for (const c of CATEGORIES) expect(WORDS.filter((w) => w.category === c)).toHaveLength(20)
    expect(WORDS.filter((w) => w.category === 'dirty')).toHaveLength(100)
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(200)
  })
  for (const lang of LANGS) {
    const texts = WORDS.map((w) => ({
      word: w.word[lang],
      similar: w.similar[lang],
      hints: w.hints.map((h) => h[lang]),
    }))
    test(`${lang}: complete, and no word is used twice`, () => {
      const all = texts.flatMap((x) => [x.word, x.similar])
      for (const text of [...all, ...texts.flatMap((x) => x.hints)]) {
        expect(text).toBe(text.trim())
        expect(text).not.toBe('')
        expect(text).not.toMatch(/[|/]/u)
      }
      // Also makes sure that the similar word is another one.
      const lower = all.map((x) => x.toLowerCase())
      expect(lower.filter((x, i) => lower.indexOf(x) !== i)).toEqual([])
    })
    test(`${lang}: hints are different and don't contain the word`, () => {
      const bad = texts.filter(({ word, similar, hints }) => {
        const [a = '', b = ''] = hints.map((h) => h.toLowerCase())
        return (
          a === b ||
          [a, b].some(
            (h) =>
              h.includes(word.toLowerCase()) ||
              word.toLowerCase().includes(h) ||
              h === similar.toLowerCase(),
          )
        )
      })
      expect(bad).toEqual([])
    })
  }
  test('every line has exactly two languages with four texts', async () => {
    const source = await Bun.file(new URL('words.ts', import.meta.url)).text()
    const lines = source.split('\n').filter((l) => /^[a-z-]+ \| /u.test(l))
    expect(lines).toHaveLength(200)
    expect(
      lines.filter((l) => {
        const parts = l.split(' | ').map((p) => p.split(' / ').length)
        return parts.join() !== '1,4,4'
      }),
    ).toEqual([])
  })
})

describe('saved data', () => {
  const fresh = restore(null)
  test('a new app starts with Werewolf', () => {
    expect(fresh).toMatchObject({ kind: 'werewolf', players: [], round: null, game: null })
    expect(fresh.settings).toEqual(DEFAULT_SETTINGS)
  })
  test('data from before Imposter keeps working', () => {
    const old = {
      players: [{ id: '1', name: 'Anna', present: true }],
      set: 'chaos',
      counts: { werewolf: 1 },
      visibility: 'names',
      lang: 'de',
      sort: 'night',
      game: {
        seats: [{ name: 'Anna', role: 'seer', extraTeams: [], alive: true, note: '' }],
        dealt: { seer: 1 },
        phase: 'overview',
        current: 0,
      },
    }
    const loaded: unknown = load(old)
    expect(loaded).toEqual({ ...fresh, ...old, game: { ...old.game, phase: 'handover' } })
  })
  test('a round survives, but a shown result is covered again', () => {
    const round = dealt()
    expect(load({ round }).round).toEqual(round)
    for (const phase of ['who', 'word'])
      expect(load({ round: { ...round, phase } }).round?.phase).toBe('table')
  })
  test('broken values fall back instead of failing', () => {
    for (const json of ['', 'x', 'null', '7', '[]', '"a"', '{"players":5}'])
      expect(restore(json)).toEqual(fresh)
    const round = dealt()
    for (const broken of [
      7,
      {},
      { ...round, word: 'gone' },
      { ...round, seats: [] },
      { ...round, seats: [null] },
      { ...round, starter: 99 },
      { ...round, current: '0' },
      { ...round, phase: 'x' },
      { ...round, version: 'x' },
    ])
      expect(load({ round: broken }).round).toBeNull()
    expect(
      load({
        kind: 'chess',
        players: [null, 'Anna', { id: '1', name: 'Ben', present: true }],
        set: 'x',
        counts: { seer: 'many' },
        roles: [null],
        teams: [{}],
        game: { phase: 'deal' },
        settings: { version: 1, imposters: 'two', hints: null, categories: ['x'], dirty: 'yes' },
        used: [1, 'gone', 'pizza'],
      }),
    ).toEqual({
      ...fresh,
      players: [{ id: '1', name: 'Ben', present: true }],
      used: ['pizza'],
    })
  })
})

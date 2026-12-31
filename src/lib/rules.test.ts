import { describe, expect, test } from 'bun:test'

import { ROLES, TEAMS, VILLAGER } from './roles'
import {
  aliveByTeam,
  deal,
  nightAfter,
  sameCounts,
  SET_IDS,
  setCounts,
  sum,
  wakeNumbers,
  withVillagers,
  wolvesFor,
} from './rules'
import type { Role, Seat } from './types'

const role = (id: string) => ROLES.find((r) => r.id === id)!
const seat = (r: string, extra: Partial<Seat> = {}): Seat => ({
  name: r,
  role: r,
  extraTeams: [],
  alive: true,
  note: '',
  ...extra,
})
/** The wake-up number of a custom role that is placed after the given night position. */
const wakeNumberAfter = (after: number | null) => {
  const custom: Role = { ...role(VILLAGER), id: 'x', night: nightAfter(ROLES, after) }
  return wakeNumbers([...ROLES, custom]).get('x')
}

describe('roles', () => {
  test('12 unique roles with a known team and both languages', () => {
    expect(new Set(ROLES.map((r) => r.id)).size).toBe(12)
    for (const r of ROLES) {
      expect(TEAMS.some((t) => t.id === r.team)).toBe(true)
      for (const text of [r.name, r.text])
        for (const lang of ['de', 'en'] as const)
          expect(typeof text === 'object' && text[lang]).toBeTruthy()
    }
  })
})

describe('sets', () => {
  test('always fit the player count and only use known roles', () => {
    for (const set of SET_IDS)
      for (let n = 3; n <= 40; n++) {
        const counts = withVillagers(setCounts(set, n), n)
        expect(sum(counts)).toBe(n)
        for (const [id, c] of Object.entries(counts)) {
          expect(role(id)).toBeDefined()
          expect(c).toBeGreaterThanOrEqual(0)
        }
      }
  })
  test('werewolves scale as agreed', () => {
    expect([6, 7, 8, 11, 12, 15, 16, 18].map((n) => wolvesFor(n))).toEqual([1, 1, 2, 2, 3, 3, 4, 4])
  })
  test('agreed line-ups', () => {
    expect(setCounts('beginner', 8)).toEqual({ werewolf: 2, seer: 1, bodyguard: 1 })
    expect(setCounts('classic', 7)).toEqual({ werewolf: 1, seer: 1, witch: 1, hunter: 1 })
    expect(setCounts('chaos', 12)['elder']).toBeUndefined()
    expect(setCounts('chaos', 13)['elder']).toBe(1)
  })
  test('comparison ignores zero entries', () => {
    expect(sameCounts({ a: 1, b: 0 }, { a: 1 })).toBe(true)
    expect(sameCounts({ a: 1 }, { a: 2 })).toBe(false)
  })
})

describe('dealing', () => {
  const names = ['A', 'B', 'C', 'D', 'E', 'F']
  test('hands out exactly the chosen roles', () => {
    const counts = withVillagers(setCounts('classic', 6), 6)
    const got: Record<string, number> = {}
    for (const s of deal(names, counts)) got[s.role] = (got[s.role] ?? 0) + 1
    expect(sameCounts(got, counts)).toBe(true)
  })
  test('refuses a wrong number of roles', () => {
    expect(() => deal(names, { werewolf: 7 })).toThrow()
    expect(() => deal(names, { werewolf: 7, [VILLAGER]: -1 })).toThrow()
  })
  test('every seat is equally likely to be the werewolf', () => {
    const hits = names.map(() => 0)
    for (let i = 0; i < 12000; i++)
      hits[deal(names, { werewolf: 1, [VILLAGER]: 5 }).findIndex((s) => s.role === 'werewolf')]!++
    for (const h of hits) expect(Math.abs(h - 2000)).toBeLessThan(250)
  })
})

describe('overview', () => {
  test('a player in two teams counts in both, the dead do not count', () => {
    const seats = [
      seat('werewolf', { extraTeams: ['lovers'] }),
      seat('seer', { extraTeams: ['lovers'], alive: false }),
      seat(VILLAGER),
      seat('jester', { alive: false }),
    ]
    expect(aliveByTeam(seats, role)).toEqual({ wolves: 1, lovers: 1, village: 1, solo: 0 })
  })
  test('an extra team equal to the main team counts once', () => {
    expect(aliveByTeam([seat('werewolf', { extraTeams: ['wolves'] })], role)).toEqual({ wolves: 1 })
  })
  test('wake-up numbers have no gaps and werewolves wake together', () => {
    const n = wakeNumbers(
      ['witch', 'werewolf', 'lonewolf', 'cupid', 'hunter'].map((id) => role(id)),
    )
    expect(Object.fromEntries(n)).toEqual({ cupid: 1, werewolf: 2, lonewolf: 2, witch: 3 })
  })
  test('a custom role can be placed first, between and last', () => {
    expect(wakeNumberAfter(null)).toBe(1)
    expect(wakeNumberAfter(30)).toBe(4)
    expect(wakeNumberAfter(50)).toBe(6)
  })
})

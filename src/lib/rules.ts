import { must } from './must'
import { VILLAGER } from './roles'
import type { Counts, Role, Seat, SetId } from './types'

export const MIN_PLAYERS = 3
export const BEST_MIN = 6
export const BEST_MAX = 18

/** Special roles per set, in order of importance, with the player count they start at. */
const SPECIALS: Record<SetId, [role: string, from: number][]> = {
  beginner: [
    ['seer', 0],
    ['bodyguard', 8],
    ['hunter', 10],
  ],
  classic: [
    ['seer', 0],
    ['witch', 0],
    ['hunter', 0],
    ['cupid', 8],
    ['girl', 10],
    ['bodyguard', 12],
  ],
  chaos: [
    ['seer', 0],
    ['witch', 0],
    ['hunter', 0],
    ['jester', 0],
    ['cursed', 0],
    ['cupid', 8],
    ['girl', 10],
    ['lonewolf', 10],
    ['bodyguard', 12],
    ['elder', 13],
  ],
}

export const SET_IDS: SetId[] = ['beginner', 'classic', 'chaos']

/** 1 werewolf up to 7 players, 2 from 8, 3 from 12, 4 from 16, ... */
export const wolvesFor = (players: number) => Math.max(1, Math.floor(players / 4))

/** Roles a set suggests for this many players, without the villagers that fill the rest. */
export function setCounts(set: SetId, players: number): Counts {
  const wolves = wolvesFor(players)
  const specials = SPECIALS[set]
    .filter(([, from]) => players >= from)
    .slice(0, Math.max(0, players - wolves))
  return { werewolf: wolves, ...Object.fromEntries(specials.map(([role]) => [role, 1])) }
}

export const sum = (counts: Counts) => Object.values(counts).reduce((a, b) => a + b, 0)

/** Adds the villagers. The number is negative if there are more roles than players. */
export const withVillagers = (counts: Counts, players: number): Counts => ({
  ...counts,
  [VILLAGER]: players - sum(counts),
})

export function sameCounts(a: Counts, b: Counts) {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].every(
    (k) => (a[k] ?? 0) === (b[k] ?? 0),
  )
}

/** Unbiased random integer below max. */
export function randomBelow(max: number) {
  const limit = Math.floor(2 ** 32 / max) * max
  for (;;) {
    const [value = limit] = crypto.getRandomValues(new Uint32Array(1))
    if (value < limit) return value % max
  }
}

export function shuffle<T>(items: T[]): T[] {
  const pile = [...items]
  const shuffled: T[] = []
  while (pile.length > 0) shuffled.push(...pile.splice(randomBelow(pile.length), 1))
  return shuffled
}

export function deal(names: string[], counts: Counts): Seat[] {
  const pile = Object.entries(counts).flatMap(([role, n]) =>
    Array.from({ length: Math.max(0, n) }, () => role),
  )
  if (pile.length !== names.length)
    throw new Error(`${pile.length} roles for ${names.length} players`)
  const roles = shuffle(pile)
  return names.map((name, i) => ({
    name,
    role: must(roles[i], 'a role for every player'),
    extraTeams: [],
    alive: true,
    note: '',
  }))
}

/** Main team first, then the extra ones, each only once. */
export const teamsOf = (seat: Seat, role: Role) => [...new Set([role.team, ...seat.extraTeams])]

/** Living players per team. Someone in two teams counts in both. */
export function aliveByTeam(seats: Seat[], roleOf: (id: string) => Role): Counts {
  const out: Counts = {}
  for (const seat of seats)
    for (const team of teamsOf(seat, roleOf(seat.role)))
      out[team] = (out[team] ?? 0) + (seat.alive ? 1 : 0)
  return out
}

/** Role id -> wake-up number (1, 2, 3, ...) among the given roles. */
export function wakeNumbers(roles: Role[]): Map<string, number> {
  const steps = [...new Set(roles.flatMap((r) => (r.night === null ? [] : [r.night])))].toSorted(
    (a, b) => a - b,
  )
  return new Map(
    roles.flatMap((r) => (r.night === null ? [] : [[r.id, steps.indexOf(r.night) + 1] as const])),
  )
}

/** A night position directly after the given one (null = first of all). */
export function nightAfter(roles: Role[], after: number | null): number {
  const steps = roles.flatMap((r) => (r.night === null ? [] : [r.night])).toSorted((a, b) => a - b)
  if (after === null) return (steps[0] ?? 10) - 10
  const next = steps.find((n) => n > after)
  return next === undefined ? after + 10 : (after + next) / 2
}

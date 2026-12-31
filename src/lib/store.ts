import { createEffect, createRoot, createSignal } from 'solid-js'
import { createStore, produce, unwrap } from 'solid-js/store'

import { dealRound, imposterCount, suggestedImposters } from './imposter'
import { PLAIN_VILLAGER, ROLES, SOLO, TEAMS, VILLAGER } from './roles'
import { deal, sameCounts, setCounts, withVillagers } from './rules'
import { restore, type State } from './saved'
import type { Category, Counts, Game, Role, Round, Seat, SetId } from './types'

const KEY = 'werwolf-kit:v1'

function load() {
  try {
    return restore(localStorage.getItem(KEY))
  } catch {
    // Storage blocked: start fresh.
    return restore(null)
  }
}

export const [state, setState] = createStore<State>(load())

createRoot(() =>
  createEffect(() => {
    const json = JSON.stringify(state)
    try {
      localStorage.setItem(KEY, json)
    } catch {
      // Storage blocked or full: the game still works, it just won't survive a reload.
    }
  }),
)

/** Setup screen. Not saved: a new start begins with the players. */
export const [step, setStep] = createSignal<'players' | 'setup'>('players')

const newId = () => Math.random().toString(36).slice(2, 10)

// Players

export const present = () => state.players.filter((p) => p.present)

/** Adds one or more names (separated by commas or line breaks). Returns those already on the list. */
export function addPlayers(input: string): string[] {
  const known = new Set(state.players.map((p) => p.name.toLowerCase()))
  const duplicates: string[] = []
  for (const name of input
    .split(/[,;\n]/u)
    .map((n) => n.trim())
    .filter(Boolean)) {
    if (known.has(name.toLowerCase())) {
      duplicates.push(name)
      continue
    }
    known.add(name.toLowerCase())
    setState('players', (ps) => [...ps, { id: newId(), name, present: true }])
  }
  return duplicates
}

export const togglePlayer = (id: string) =>
  setState(
    'players',
    (p) => p.id === id,
    'present',
    (v) => !v,
  )
export const removePlayer = (id: string) =>
  setState('players', (ps) => ps.filter((p) => p.id !== id))

// Werewolf: teams and roles

export const allTeams = () => [...TEAMS, ...state.teams]
export const teamById = (id: string) => allTeams().find((x) => x.id === id) ?? SOLO

/** All roles, grouped by team. */
export const allRoles = () => {
  const roles = [...ROLES, ...state.roles]
  return allTeams().flatMap((team) => roles.filter((r) => r.team === team.id))
}
export const roleById = (id: string): Role =>
  ROLES.find((r) => r.id === id) ?? state.roles.find((r) => r.id === id) ?? PLAIN_VILLAGER

export function addTeam(name: string, color: string): string {
  const id = `team-${newId()}`
  setState('teams', (ts) => [...ts, { id, name, color, custom: true }])
  return id
}
export const removeTeam = (id: string) => setState('teams', (ts) => ts.filter((x) => x.id !== id))

/** Creates the role, or replaces it if the id exists. */
export function saveRole(role: Omit<Role, 'id' | 'custom'> & { id?: string | undefined }) {
  const saved: Role = { ...role, id: role.id ?? `role-${newId()}`, custom: true }
  setState('roles', (rs) =>
    role.id === undefined ? [...rs, saved] : rs.map((r) => (r.id === role.id ? saved : r)),
  )
}

export function removeRole(id: string) {
  setState(
    produce((s) => {
      s.roles = s.roles.filter((r) => r.id !== id)
      if (s.counts) delete s.counts[id]
    }),
  )
}

// Werewolf: role selection

const chosen = (): Counts => state.counts ?? setCounts(state.set, present().length)

/** Role counts for the current players, including villagers. */
export const counts = () => withVillagers(chosen(), present().length)

export const pickSet = (set: SetId) => setState({ set, counts: null })

export function changeCount(role: string, by: number) {
  const next = { ...chosen() }
  next[role] = Math.max(0, (next[role] ?? 0) + by)
  if (!next[role]) delete next[role]
  const isSuggestion = sameCounts(next, setCounts(state.set, present().length))
  setState(
    produce((s) => {
      s.counts = isSuggestion ? null : next
    }),
  )
}

// Werewolf: game

function dealRoles(names: string[], dealt: Counts) {
  const seats = deal(names, dealt)
  setState(
    produce((s) => {
      s.game = { seats, dealt, phase: 'deal', current: 0 }
    }),
  )
}

export function startGame() {
  dealRoles(
    present().map((p) => p.name),
    counts(),
  )
}

/** Same people and same roles as the running game, dealt afresh. */
export function dealAgain() {
  const game = unwrap(state).game
  if (!game) return
  dealRoles(
    game.seats.map((s) => s.name),
    { ...game.dealt },
  )
}

export function endGame(next: 'players' | 'setup') {
  setStep(next)
  setState('game', null)
}

export function nextReveal() {
  setState(
    produce((s) => {
      const g = s.game
      if (!g) return
      if (g.phase === 'deal' && g.current < g.seats.length - 1) g.current++
      else g.phase = 'handover'
    }),
  )
}

export const showCardAgain = (seat: number) =>
  setState(
    produce((s) => {
      if (s.game) Object.assign(s.game, { phase: 'again', current: seat })
    }),
  )

const setPhase = (phase: Game['phase']) =>
  setState(
    produce((s) => {
      if (s.game) s.game.phase = phase
    }),
  )

/** Covers the overview, or leaves a card that is shown again. */
export const hideRoles = () => setPhase('handover')

export const openOverview = () => setPhase('overview')

export const updateSeat = (index: number, change: (s: Seat) => void) =>
  setState(
    produce((s) => {
      const seat = s.game?.seats[index]
      if (seat) change(seat)
    }),
  )

// Imposter

/** The number of imposters for the current players. */
export const imposters = () => imposterCount(state.settings.imposters, present().length)

export function changeImposters(by: number) {
  const next = imposters() + by
  const isSuggestion = next === suggestedImposters(present().length)
  setState('settings', 'imposters', isSuggestion ? null : next)
}

/** The last chosen category stays, since a round needs words. */
export function toggleCategory(id: Category) {
  const now = state.settings.categories
  const next = now.includes(id) ? now.filter((c) => c !== id) : [...now, id]
  if (next.length > 0) setState('settings', 'categories', next)
}

function dealCards(names: string[]) {
  const { round, used } = dealRound(names, state.settings, state.used)
  setState(
    produce((s) => {
      s.round = round
      s.used = used
    }),
  )
}

export const startRound = () => dealCards(present().map((p) => p.name))

/** Same people and settings as the running round, with a new word. */
export const nextRound = () => dealCards(state.round?.seats.map((s) => s.name) ?? [])

export function endRound() {
  setStep('setup')
  setState('round', null)
}

export const setRoundPhase = (phase: Round['phase']) =>
  setState(
    produce((s) => {
      if (s.round) s.round.phase = phase
    }),
  )

export function nextCard() {
  setState(
    produce((s) => {
      const r = s.round
      if (!r) return
      if (r.phase === 'deal' && r.current < r.seats.length - 1) r.current++
      else r.phase = 'table'
    }),
  )
}

/** One player looks at their card once more. */
export const lookAtCardAgain = (seat: number) =>
  setState(
    produce((s) => {
      if (s.round) Object.assign(s.round, { phase: 'again', current: seat })
    }),
  )

export { VILLAGER }

import { createEffect, createRoot, createSignal } from 'solid-js'
import { createStore, produce, unwrap } from 'solid-js/store'

import { PLAIN_VILLAGER, ROLES, SOLO, TEAMS, VILLAGER } from './roles'
import { deal, sameCounts, setCounts, withVillagers } from './rules'
import type { Counts, Game, Lang, Player, Role, Seat, SetId, Team, Visibility } from './types'

interface State {
  players: Player[]
  set: SetId
  /** Own role counts (without villagers); null follows the chosen set. */
  counts: Counts | null
  roles: Role[]
  teams: Team[]
  visibility: Visibility
  /** null follows the phone. */
  lang: Lang | null
  sort: 'player' | 'night'
  game: Game | null
}

const KEY = 'werwolf-kit:v1'
const EMPTY: State = {
  players: [],
  set: 'classic',
  counts: null,
  roles: [],
  teams: [],
  visibility: 'full',
  lang: null,
  sort: 'player',
  game: null,
}

/** Only checks the lists, since every screen needs them. Anything else falls back to EMPTY. */
function isSaved(value: unknown): value is Partial<State> {
  if (typeof value !== 'object' || value === null) return false
  const lists = new Map<string, unknown>(Object.entries(value))
  return ['players', 'roles', 'teams'].every(
    (key) => !lists.has(key) || Array.isArray(lists.get(key)),
  )
}

function load(): State {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    const saved: State = { ...structuredClone(EMPTY), ...(isSaved(stored) ? stored : {}) }
    // Whoever reloads has to confirm being the game master again.
    if (saved.game?.phase === 'overview') saved.game.phase = 'handover'
    return saved
  } catch {
    return structuredClone(EMPTY)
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
export const [step, setStep] = createSignal<'players' | 'roles'>('players')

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

// Teams and roles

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

// Role selection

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

// Game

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

export function endGame(next: 'players' | 'roles') {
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

export { VILLAGER }

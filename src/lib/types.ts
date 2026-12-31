export type Lang = 'de' | 'en'
/** Built-in texts exist in both languages; custom ones stay exactly as typed. */
export type Text = string | Record<Lang, string>

export interface Team {
  id: string
  name: Text
  color: string
  custom?: boolean
}

export interface Role {
  id: string
  name: Text
  text: Text
  icon: string
  /** Main team. */
  team: string
  /** Position in the night. Equal numbers wake together, null never wakes. */
  night: number | null
  custom?: boolean
}

export interface Player {
  id: string
  name: string
  present: boolean
}

export interface Seat {
  name: string
  role: string
  /** Teams on top of the role's main team, e.g. lovers. */
  extraTeams: string[]
  alive: boolean
  note: string
}

/** Role id -> how many. */
export type Counts = Record<string, number>
export type SetId = 'beginner' | 'classic' | 'chaos'
export type Visibility = 'full' | 'names' | 'hidden'

export interface Game {
  seats: Seat[]
  /** The roles as dealt; later role changes stay secret. */
  dealt: Counts
  /** deal: everyone looks once. again: one player looks again. */
  phase: 'deal' | 'again' | 'handover' | 'overview'
  current: number
}

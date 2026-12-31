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

/** The two games in this app. */
export type GameKind = 'werewolf' | 'imposter'

// Imposter

export type Category = 'food' | 'places' | 'pop' | 'daily' | 'party'

export interface Word {
  id: string
  category: Category | 'dirty'
  word: Record<Lang, string>
  /** The other word in Undercover: the first clues fit both. */
  similar: Record<Lang, string>
  hints: [Record<Lang, string>, Record<Lang, string>]
}

/** imposter: they know it and have no word. undercover: they have a similar word and don't know. */
export type Version = 'imposter' | 'undercover'
/** Who gets a hint: every imposter, only one who starts the round, or nobody. */
export type HintRule = 'always' | 'starter' | 'never'

export interface Settings {
  version: Version
  /** Number of imposters; null follows the suggestion. */
  imposters: number | null
  hints: HintRule
  /** Never empty. */
  categories: Category[]
  dirty: boolean
}

export interface RoundSeat {
  name: string
  imposter: boolean
  /** Which of the word's hints is on the card; null for none. */
  hint: 0 | 1 | null
}

export interface Round {
  version: Version
  /** Id in the word list. */
  word: string
  /** Undercover: the group has the similar word, and the imposter the actual one. */
  swapped: boolean
  seats: RoundSeat[]
  /** Index of the player who says the first clue. */
  starter: number
  /** deal and again: as in Game. who: the imposters are shown. word: the word as well. */
  phase: 'deal' | 'again' | 'table' | 'who' | 'word'
  current: number
}

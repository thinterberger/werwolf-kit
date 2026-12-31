import { must } from './must'
import { randomBelow, shuffle } from './rules'
import type { HintRule, Round, Settings, Text, Version, Word } from './types'
import { CATEGORIES, wordById, WORDS } from './words'

export const IMPOSTER_BEST_MIN = 4
export const IMPOSTER_BEST_MAX = 8
const MOST_IMPOSTERS = 4

export const VERSIONS: Version[] = ['imposter', 'undercover']
export const HINT_RULES: HintRule[] = ['always', 'starter', 'never']

export const DEFAULT_SETTINGS: Settings = {
  version: 'imposter',
  imposters: null,
  hints: 'starter',
  categories: CATEGORIES,
  dirty: false,
}

export const suggestedImposters = (players: number) => (players >= 8 ? 2 : 1)

/** Always fewer than half of the players. */
export const maxImposters = (players: number) =>
  Math.max(1, Math.min(MOST_IMPOSTERS, Math.ceil(players / 2) - 1))

/** With how many players there could be one more imposter; null if there can't be more. */
export const moreImpostersFrom = (players: number) => {
  const now = maxImposters(players)
  return now < MOST_IMPOSTERS ? 2 * now + 3 : null
}

/** The chosen number, or the suggestion, within what this many players allow. */
export const imposterCount = (chosen: number | null, players: number) =>
  Math.min(Math.max(1, chosen ?? suggestedImposters(players)), maxImposters(players))

/**
 * Picks a word that wasn't used yet, and returns it with the new list of used ids (oldest first).
 * Once all words that fit the settings are used, they start again.
 */
export function pickWord(settings: Settings, used: string[]): { word: Word; used: string[] } {
  // About every third round, if wanted.
  const dirty = settings.dirty && randomBelow(3) === 0
  const pool = WORDS.filter((w) =>
    w.category === 'dirty' ? dirty : !dirty && settings.categories.includes(w.category),
  )
  const inPool = new Set(pool.map((w) => w.id))
  const usedHere = new Set(used.filter((id) => inPool.has(id)))
  const startAgain = usedHere.size === pool.length
  const latest = [...usedHere].at(-1)
  const choices = pool.filter((w) => (startAgain ? w.id !== latest : !usedHere.has(w.id)))
  const word = must(choices[randomBelow(choices.length)], 'a word for this round')
  return {
    word,
    used: [...(startAgain ? used.filter((id) => !inPool.has(id)) : used), word.id],
  }
}

export function dealRound(names: string[], settings: Settings, used: string[]) {
  const picked = pickWord(settings, used)
  const imposters = new Set(
    shuffle([...names.keys()]).slice(0, imposterCount(settings.imposters, names.length)),
  )
  // Independent of the roles, so the first player tells nothing.
  const starter = randomBelow(names.length)
  // With "starter", other imposters get no hint: it would tell them that an imposter starts.
  const getsHint = (index: number) =>
    settings.version === 'imposter' &&
    imposters.has(index) &&
    (settings.hints === 'always' || (settings.hints === 'starter' && index === starter))
  const round: Round = {
    version: settings.version,
    word: picked.word.id,
    swapped: settings.version === 'undercover' && randomBelow(2) === 0,
    seats: names.map((name, i) => ({
      name,
      imposter: imposters.has(i),
      hint: getsHint(i) ? (randomBelow(2) === 0 ? 0 : 1) : null,
    })),
    starter,
    phase: 'deal',
    current: 0,
  }
  return { round, used: picked.used }
}

/** The word of the group, and in Undercover the one of the imposters. */
export function wordsOf(round: Round): { group: Text; imposters: Text | null } {
  const { word, similar } = must(wordById(round.word), 'the word of this round')
  if (round.version === 'imposter') return { group: word, imposters: null }
  return round.swapped ? { group: similar, imposters: word } : { group: word, imposters: similar }
}

/** What is on a player's card. In Undercover it only ever holds a word, so nothing gives them away. */
export function cardOf(round: Round, index: number): { word: Text } | { hint: Text | null } {
  const seat = must(round.seats[index], 'the player of this card')
  const words = wordsOf(round)
  if (!seat.imposter) return { word: words.group }
  if (words.imposters !== null) return { word: words.imposters }
  return {
    hint: seat.hint === null ? null : must(wordById(round.word), 'the word').hints[seat.hint],
  }
}

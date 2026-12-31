import { DEFAULT_SETTINGS, HINT_RULES, VERSIONS } from './imposter'
import { SET_IDS } from './rules'
import type {
  Category,
  Counts,
  Game,
  GameKind,
  Lang,
  Player,
  Role,
  Round,
  RoundSeat,
  Seat,
  SetId,
  Settings,
  Team,
  Visibility,
} from './types'
import { CATEGORIES, wordById } from './words'

export interface State {
  players: Player[]
  /** The game chosen on the first screen. */
  kind: GameKind

  // Werewolf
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

  // Imposter
  settings: Settings
  /** Ids of the words that were already played, oldest first. */
  used: string[]
  round: Round | null
}

type Fields = Record<string, unknown>
const isFields = (value: unknown): value is Fields => typeof value === 'object' && value !== null

/** The items of a list that pass the check. Anything else counts as an empty list. */
const list = <T>(value: unknown, isItem: (item: unknown) => item is T): T[] =>
  Array.isArray(value) ? value.filter((item) => isItem(item)) : []

const oneOf = <T, F>(options: readonly T[], value: unknown, fallback: F): T | F =>
  options.find((o) => o === value) ?? fallback

const hasTexts = (value: unknown, ...keys: string[]): value is Fields =>
  isFields(value) && keys.every((key) => typeof value[key] === 'string')

const isIndexOf = (items: unknown[], value: unknown) =>
  typeof value === 'number' && items[value] !== undefined

const isText = (value: unknown) => typeof value === 'string' || hasTexts(value, 'de', 'en')
const isPlayer = (value: unknown): value is Player => hasTexts(value, 'id', 'name')
const isTeam = (value: unknown): value is Team =>
  hasTexts(value, 'id', 'color') && isText(value['name'])
const isRole = (value: unknown): value is Role =>
  hasTexts(value, 'id', 'team', 'icon') && isText(value['name']) && isText(value['text'])
const isCounts = (value: unknown): value is Counts =>
  isFields(value) && Object.values(value).every((n) => typeof n === 'number')
const isSeat = (value: unknown): value is Seat =>
  hasTexts(value, 'name', 'role') && Array.isArray(value['extraTeams'])
const isGame = (value: unknown): value is Game =>
  isFields(value) &&
  Array.isArray(value['seats']) &&
  value['seats'].every((seat) => isSeat(seat)) &&
  isIndexOf(value['seats'], value['current']) &&
  isCounts(value['dealt']) &&
  oneOf(['deal', 'again', 'handover', 'overview'], value['phase'], null) !== null

const isRoundSeat = (value: unknown): value is RoundSeat =>
  hasTexts(value, 'name') &&
  typeof value['imposter'] === 'boolean' &&
  [0, 1, null].some((hint) => hint === value['hint'])
const isWordId = (value: unknown): value is string =>
  typeof value === 'string' && wordById(value) !== undefined
const isRound = (value: unknown): value is Round =>
  isFields(value) &&
  oneOf(VERSIONS, value['version'], null) !== null &&
  // A word may be gone after an update.
  isWordId(value['word']) &&
  Array.isArray(value['seats']) &&
  value['seats'].every((seat) => isRoundSeat(seat)) &&
  isIndexOf(value['seats'], value['starter']) &&
  isIndexOf(value['seats'], value['current']) &&
  oneOf(['deal', 'again', 'table', 'who', 'word'], value['phase'], null) !== null

function readSettings(value: unknown): Settings {
  const saved = isFields(value) ? value : {}
  const categories = CATEGORIES.filter((c: Category) =>
    list(saved['categories'], (x): x is Category => x === c).includes(c),
  )
  const imposters = saved['imposters']
  return {
    version: oneOf(VERSIONS, saved['version'], DEFAULT_SETTINGS.version),
    imposters: typeof imposters === 'number' && Number.isInteger(imposters) ? imposters : null,
    hints: oneOf(HINT_RULES, saved['hints'], DEFAULT_SETTINGS.hints),
    categories: categories.length > 0 ? categories : [...CATEGORIES],
    dirty: saved['dirty'] === true,
  }
}

function parse(json: string | null): Fields {
  try {
    const value: unknown = JSON.parse(json ?? '{}')
    return isFields(value) ? value : {}
  } catch {
    return {}
  }
}

/** Reads the saved state. Whatever is missing or broken falls back to how a new app starts. */
export function restore(json: string | null): State {
  const saved = parse(json)
  const game = isGame(saved['game']) ? saved['game'] : null
  // Whoever reloads has to confirm being the game master again.
  if (game?.phase === 'overview') game.phase = 'handover'
  const round = isRound(saved['round']) ? saved['round'] : null
  // A reload never shows the result by itself.
  if (round?.phase === 'who' || round?.phase === 'word') round.phase = 'table'
  return {
    players: list(saved['players'], isPlayer),
    kind: oneOf(['werewolf', 'imposter'] as const, saved['kind'], 'werewolf'),
    set: oneOf(SET_IDS, saved['set'], 'classic'),
    counts: isCounts(saved['counts']) ? saved['counts'] : null,
    roles: list(saved['roles'], isRole),
    teams: list(saved['teams'], isTeam),
    visibility: oneOf(['full', 'names', 'hidden'] as const, saved['visibility'], 'full'),
    lang: oneOf(['de', 'en'] as const, saved['lang'], null),
    sort: oneOf(['player', 'night'] as const, saved['sort'], 'player'),
    game,
    settings: readSettings(saved['settings']),
    used: list(saved['used'], isWordId),
    round,
  }
}

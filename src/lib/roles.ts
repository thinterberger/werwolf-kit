import type { Role, Team } from './types'

export const SOLO: Team = { id: 'solo', name: { de: 'Einzelgänger', en: 'Solo' }, color: '#8f6fd8' }

export const TEAMS: Team[] = [
  { id: 'village', name: { de: 'Dorf', en: 'Village' }, color: '#3f9d6b' },
  { id: 'wolves', name: { de: 'Werwölfe', en: 'Werewolves' }, color: '#d64550' },
  SOLO,
  { id: 'lovers', name: { de: 'Liebespaar', en: 'Lovers' }, color: '#e678ae' },
]

export const TEAM_COLORS = ['#2a9d9d', '#e08a3c', '#4a7fd6', '#93a83a', '#a9744f', '#8a8f9c']

export const VILLAGER = 'villager'

export const PLAIN_VILLAGER: Role = {
  id: VILLAGER,
  team: 'village',
  icon: '🧑‍🌾',
  night: null,
  name: { de: 'Dorfbewohner', en: 'Villager' },
  text: {
    de: 'Du hast keine besondere Fähigkeit. Hör genau zu, diskutiere mit und stimmt die Werwölfe raus.',
    en: 'You have no special power. Listen closely, join the discussion and help vote out the werewolves.',
  },
}

export const ROLES: Role[] = [
  PLAIN_VILLAGER,
  {
    id: 'seer',
    team: 'village',
    icon: '🔮',
    night: 40,
    name: { de: 'Seherin', en: 'Seer' },
    text: {
      de: 'Zeig jede Nacht auf eine Person. Die Spielleitung verrät dir, ob sie ein Werwolf ist.',
      en: 'Each night, point at one player. The game master shows you whether they are a werewolf.',
    },
  },
  {
    id: 'witch',
    team: 'village',
    icon: '🧪',
    night: 50,
    name: { de: 'Hexe', en: 'Witch' },
    text: {
      de: 'Du hast zwei Tränke, jeden nur einmal: Einer rettet das Opfer der Werwölfe, der andere tötet eine Person.',
      en: 'You have two potions, each for a single use: one saves the werewolves’ victim, the other kills a player.',
    },
  },
  {
    id: 'hunter',
    team: 'village',
    icon: '🏹',
    night: null,
    name: { de: 'Jäger', en: 'Hunter' },
    text: {
      de: 'Wenn du stirbst, wählst du sofort eine Person, die mit dir stirbt.',
      en: 'When you die, you immediately choose one other player who dies with you.',
    },
  },
  {
    id: 'bodyguard',
    team: 'village',
    icon: '🛡️',
    night: 20,
    name: { de: 'Leibwächter', en: 'Bodyguard' },
    text: {
      de: 'Beschütze jede Nacht eine Person vor den Werwölfen, aber nie zweimal hintereinander dieselbe.',
      en: 'Each night, protect one player from the werewolves, but never the same player twice in a row.',
    },
  },
  {
    id: 'cupid',
    team: 'village',
    icon: '💘',
    night: 10,
    name: { de: 'Amor', en: 'Cupid' },
    text: {
      de: 'Wähle in der ersten Nacht zwei Personen, die sich verlieben. Stirbt eine, stirbt auch die andere.',
      en: 'On the first night, choose two players who fall in love. If one of them dies, so does the other.',
    },
  },
  {
    id: 'girl',
    team: 'village',
    icon: '👧',
    night: null,
    name: { de: 'Kleines Mädchen', en: 'Little Girl' },
    text: {
      de: 'Du darfst heimlich blinzeln, während die Werwölfe wach sind. Lass dich nicht erwischen.',
      en: 'You may secretly peek while the werewolves are awake. Don’t let them catch you.',
    },
  },
  {
    id: 'elder',
    team: 'village',
    icon: '🧓',
    night: null,
    name: { de: 'Dorfältester', en: 'Elder' },
    text: {
      de: 'Den ersten Angriff der Werwölfe überlebst du. Erst der zweite tötet dich.',
      en: 'You survive the first werewolf attack. Only the second one kills you.',
    },
  },
  {
    id: 'cursed',
    team: 'village',
    icon: '🌘',
    night: null,
    name: { de: 'Verfluchter', en: 'Cursed' },
    text: {
      de: 'Du gehörst zum Dorf. Greifen dich die Werwölfe an, stirbst du nicht, sondern wirst einer von ihnen.',
      en: 'You belong to the village. If the werewolves attack you, you don’t die: you become one of them.',
    },
  },
  {
    id: 'werewolf',
    team: 'wolves',
    icon: '🐺',
    night: 30,
    name: { de: 'Werwolf', en: 'Werewolf' },
    text: {
      de: 'Einigt euch jede Nacht auf ein Opfer. Am Tag tust du so, als wärst du unschuldig.',
      en: 'Each night, agree on a victim with the other werewolves. By day, pretend to be innocent.',
    },
  },
  {
    id: 'jester',
    team: 'solo',
    icon: '🃏',
    night: null,
    name: { de: 'Narr', en: 'Jester' },
    text: {
      de: 'Du gewinnst, wenn das Dorf dich rauswählt. Mach dich verdächtig, aber nicht zu auffällig.',
      en: 'You win if the village votes you out. Act suspicious, but don’t make it too obvious.',
    },
  },
  {
    id: 'lonewolf',
    team: 'solo',
    icon: '🐾',
    night: 30,
    name: { de: 'Einsamer Wolf', en: 'Lone Wolf' },
    text: {
      de: 'Du wachst und jagst mit den Werwölfen, gewinnst aber nur, wenn du als Letzter übrig bleibst.',
      en: 'You wake and hunt with the werewolves, but you only win if you are the last one alive.',
    },
  },
]

export const ROLE_ICONS = [
  '🧛',
  '🧙',
  '🧟',
  '👻',
  '🧝',
  '🥷',
  '👑',
  '🕵️',
  '🧑‍⚕️',
  '🧑‍🍳',
  '🤡',
  '😈',
  '🐻',
  '🦊',
  '🐦‍⬛',
  '🐍',
  '🔪',
  '🔥',
  '🪄',
  '🎵',
  '💰',
  '⚖️',
  '🌙',
  '⭐',
]

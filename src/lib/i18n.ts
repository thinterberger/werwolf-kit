import { createMemo, createRoot } from 'solid-js'

import { state } from './store'
import type { Lang, Text } from './types'

const en = {
  language: 'Deutsch',
  switchLanguage: 'Sprache auf Deutsch umstellen',
  close: 'Close',
  cancel: 'Cancel',
  save: 'Save',

  players: 'Who is playing?',
  playersHint: 'Everyone except the game master. The phone is passed around in this order.',
  addPlayer: 'Add a name',
  add: 'Add',
  noPlayers: 'No names yet. You can add several at once, separated by commas.',
  duplicate: (name: string) => `${name} is already on the list.`,
  remove: (name: string) => `Remove ${name}`,
  playing: (n: number) => (n === 1 ? '1 player' : `${n} players`),
  needPlayers: (n: number) => `At least ${n} players are needed.`,
  outsideRange: (min: number, max: number) => `Works best with ${min} to ${max} players.`,
  toRoles: 'Choose roles',

  roles: 'Which roles?',
  sets: 'Suggested sets',
  beginner: 'Beginner',
  classic: 'Classic',
  chaos: 'Chaos',
  beginnerHint: 'Few special roles. Good for a first game.',
  classicHint: 'The well-known roles in a balanced mix.',
  chaosHint: 'Many special roles, and hardly anyone is ordinary.',
  adjusted: 'Adjusted. Tap a set to go back to its suggestion.',
  fillsRest: 'fills the rest',
  more: (role: string) => `One more: ${role}`,
  fewer: (role: string) => `One fewer: ${role}`,
  full: 'Every player has a role. Take one out to add another.',
  tooMany: (n: number) =>
    n === 1 ? '1 role too many. Take one out.' : `${n} roles too many. Take some out.`,
  noWolves: 'There are no werewolves in this game.',
  noWolvesAsk: 'Deal without werewolves?',
  changeRoles: 'Change roles',
  dealAnyway: 'Deal anyway',
  manyWolves: 'At least half the players are werewolves. The village will have a hard time.',
  newRole: 'Create your own role',
  visibility: 'What players see about the roles in play',
  visFull: 'Roles and counts',
  visNames: 'Only roles',
  visHidden: 'Nothing',
  deal: 'Deal roles',

  editRole: 'Edit role',
  roleName: 'Name',
  mainTeam: 'Main team',
  roleText: 'What can this role do?',
  icon: 'Icon',
  night: 'Night order',
  nightNever: 'Doesn’t wake up',
  nightFirst: 'Wakes up first',
  nightAfter: (roles: string) => `After ${roles}`,
  deleteRole: 'Delete role',
  newTeam: 'New team',
  teamName: 'Team name',
  teamColor: (n: number) => `Colour ${n}`,
  createTeam: 'Create team',
  deleteTeam: (team: string) => `Delete team ${team}`,

  passTo: 'Pass the phone to',
  again: 'Look again',
  holdHint: 'Hold to see your role',
  releaseHint: 'Let go to hide it',
  onlyYou: (name: string) => `Only ${name} should look now.`,
  youAre: 'You are',
  nextPlayer: 'Done, next player',
  finish: 'Done',
  progress: (i: number, n: number) => `${i} of ${n}`,
  stopDeal: 'Stop dealing',
  stopDealAsk: 'Stop dealing?',
  stopDealText: 'The roles dealt so far no longer count.',
  keepDealing: 'Keep dealing',

  handover: 'Give the phone to the game master',
  handoverText: 'The next screen shows every role.',
  holdToOpen: 'Hold to open',
  areYouGm: 'Are you the game master?',
  areYouGmText: 'If you open this as a player, you spoil the game for everyone.',
  yesGm: 'Yes, open the overview',
  no: 'No',

  overview: 'Overview',
  aliveOf: (a: number, n: number) => `${a} of ${n} alive`,
  sortBy: 'Sort by',
  byPlayer: 'By player',
  byNight: 'By night order',
  wakes: (n: number) => `Wakes up as number ${n}`,
  sleeps: 'Don’t wake up',
  dead: 'Dead',
  markDead: (name: string) => `Mark ${name} as dead`,
  markAlive: (name: string) => `Mark ${name} as alive`,
  hide: 'Hide roles',
  rolesInPlay: 'Roles in play',
  changeRole: 'Change role',
  extraTeams: 'Extra teams',
  extraTeamsHint:
    'For lovers, for example: mark both of them here. They then also count in that team.',
  note: 'Note',
  notePlaceholder: 'Anything you want to remember',
  showCard: 'Show the card again',
  newGame: 'New game',
  newGameText: 'This ends the current game.',
  sameAgain: 'Deal again with the same roles',
  changeSetup: 'Change players or roles',

  help: 'How a round works',
  helpParts: [
    {
      title: 'Night',
      steps: [
        'Everyone closes their eyes.',
        'Sort the list by night order and call the roles from top to bottom. Each one wakes up, silently points at someone and goes back to sleep.',
        'Call the roles of dead players too, so nobody learns who had them.',
        'Some roles only act once, such as Cupid on the first night. Tap a player to read what their role does.',
      ],
    },
    {
      title: 'Day',
      steps: [
        'Everyone opens their eyes. Say who died and tap the skull next to their name.',
        'The living discuss who might be a werewolf.',
        'Everyone votes. Whoever gets the most votes is out. Agree beforehand what happens in a tie.',
        'Then the next night begins.',
      ],
    },
    {
      title: 'Who wins?',
      steps: [
        'The village wins when all werewolves are out.',
        'The werewolves win when they are at least as many as everyone else.',
        'Solo roles have their own goal. It is in their role text.',
      ],
    },
  ],

  // Imposter
  game: 'Which game?',
  werewolf: 'Werewolf',
  imposter: 'Imposter',
  playersHintImposter:
    'Find out who doesn’t know the secret word. Everyone plays, and the phone is passed around in this order.',
  toSetup: 'Set up the round',

  setup: 'Round setup',
  version: 'Version',
  undercover: 'Undercover',
  versionHints: {
    imposter: 'Everyone sees the same word. Only the imposter has none and has to bluff.',
    undercover: 'The imposter gets a similar word and isn’t told. Nobody knows their own role.',
  },
  imposterCount: 'Number of imposters',
  moreImposters: 'One more imposter',
  fewerImposters: 'One fewer imposter',
  suggestion: (n: number) => `Suggested: ${n}`,
  moreFrom: (players: number) => `More from ${players} players`,
  hints: 'Hint for the imposter',
  hintRules: { always: 'Always', starter: 'Only when starting', never: 'Never' },
  hintRuleHints: {
    always: 'Every imposter sees a hint about the word.',
    starter: 'Only an imposter who has to say the first word sees a hint.',
    never: 'Imposters have to manage without any help.',
  },
  categories: 'Categories',
  categoryNames: {
    food: 'Food and drink',
    places: 'Places',
    pop: 'Pop culture',
    daily: 'Everyday life',
    party: 'Parties',
  },
  oneCategory: 'At least one category has to stay.',
  dirty: 'Dirty words',
  dirtyHint: 'About every third round gets explicit, whatever the categories.',
  dealCards: 'Deal the cards',

  holdCard: 'Hold to see your card',
  stopCardsText: 'The cards dealt so far no longer count.',
  yourWord: 'Your word is',
  wordCard: 'Say something that fits, but don’t make it too easy.',
  undercoverCard: 'Someone has a different word. It could be you.',
  hintCard: (hint: string) => `Your hint: “${hint}”. Don’t let it show.`,
  noHintCard: 'You don’t know the word. Listen closely and blend in.',
  youStart: 'You start',

  starts: (name: string) => `${name} starts`,
  tableText:
    'Take turns saying one word about the secret word. Then discuss, count to three and all point at someone.',
  tableTextUndercover:
    'Take turns saying one word about your own word. Then discuss, count to three and all point at someone.',
  among: (n: number) => (n === 1 ? '1 imposter is among you.' : `${n} imposters are among you.`),
  amongUndercover: (n: number) =>
    n === 1
      ? 'One of you has a different word and doesn’t know it.'
      : `${n} of you have a different word and don’t know it.`,
  lookAgain: 'Look at a card again',
  whoLooks: 'Who wants to look again?',
  whoLooksText: 'Only tap your own name.',
  newRound: 'New round',
  newRoundText:
    'Has someone never heard of their word? Just deal again. The old word stays secret.',
  newWord: 'Deal a new word',
  changeSettings: 'Change setup',
  holdToResolve: 'Hold to reveal who it was',

  itWas: (n: number): string => (n === 1 ? 'The imposter was' : 'The imposters were'),
  lastGuess: (n: number): string =>
    n === 1
      ? 'Caught? Then you get one guess before the word is shown. Not caught? Then you win.'
      : 'If you were caught, you get one guess before the word is shown. If nobody was caught, the imposters win.',
  lastGuessUndercover: (n: number): string =>
    n === 1
      ? 'Caught? Then you get one guess at the word everyone else had. Not caught? Then you win.'
      : 'If you were caught, you get one guess at the word everyone else had. If nobody was caught, the imposters win.',
  showWord: 'Show the word',
  showWords: 'Show both words',
  theWord: 'The word was',
  othersWord: 'Everyone else had',
  imposterWord: (names: string, _count: number) => `${names} had`,
  nextRound: 'Next round',

  imposterHelp: [
    {
      title: 'Clues',
      steps: [
        'Everyone except the imposter sees the same secret word.',
        'The named player starts, then you go round the table. Everyone says exactly one word about the secret word.',
        'Too clear, and the imposter guesses the word. Too vague, and you look suspicious yourself.',
      ],
    },
    {
      title: 'Discussion',
      steps: [
        'Talk about whose clue sounded odd. If you like, everyone says one more word.',
        'Count to three. Then everyone points at a suspect at the same time.',
        'Whoever has the most fingers pointing at them is caught. Agree beforehand what happens in a tie.',
      ],
    },
    {
      title: 'Who wins?',
      steps: [
        'Reveal who the imposter was. The word stays hidden for now.',
        'An imposter who wasn’t caught wins.',
        'A caught imposter gets one last guess at the word. If it is right, they still win. If not, everyone else wins.',
        'With several imposters, agree beforehand whether you have to catch one or all of them.',
      ],
    },
  ],
  undercoverHelp: {
    title: 'Undercover',
    steps: [
      'The imposter gets a similar word instead of none. Nobody is told, so it could be you.',
      'If the other clues don’t fit your word, you are probably the imposter. Don’t let it show.',
      'For the last guess, a caught imposter names the word everyone else had.',
    ],
  },
}

const de: typeof en = {
  language: 'English',
  switchLanguage: 'Switch language to English',
  close: 'Schließen',
  cancel: 'Abbrechen',
  save: 'Speichern',

  players: 'Wer spielt mit?',
  playersHint: 'Alle außer der Spielleitung. In dieser Reihenfolge geht das Handy herum.',
  addPlayer: 'Name hinzufügen',
  add: 'Hinzufügen',
  noPlayers: 'Noch keine Namen. Du kannst mehrere auf einmal eingeben, mit Komma getrennt.',
  duplicate: (name) => `${name} steht schon auf der Liste.`,
  remove: (name) => `${name} entfernen`,
  playing: (n) => (n === 1 ? '1 Person' : `${n} Personen`),
  needPlayers: (n) => `Es braucht mindestens ${n} Personen.`,
  outsideRange: (min, max) => `Am besten spielt es sich mit ${min} bis ${max} Personen.`,
  toRoles: 'Rollen wählen',

  roles: 'Welche Rollen?',
  sets: 'Vorschläge',
  beginner: 'Einsteiger',
  classic: 'Klassisch',
  chaos: 'Chaos',
  beginnerHint: 'Wenige Sonderrollen. Gut für das erste Spiel.',
  classicHint: 'Die bekannten Rollen, ausgewogen gemischt.',
  chaosHint: 'Viele Sonderrollen, kaum jemand ist gewöhnlich.',
  adjusted: 'Angepasst. Tippe auf einen Vorschlag, um ihn wiederherzustellen.',
  fillsRest: 'füllt den Rest auf',
  more: (role) => `Eine Rolle mehr: ${role}`,
  fewer: (role) => `Eine Rolle weniger: ${role}`,
  full: 'Alle haben eine Rolle. Nimm eine heraus, um eine andere hinzuzufügen.',
  tooMany: (n) =>
    n === 1 ? '1 Rolle zu viel. Nimm eine heraus.' : `${n} Rollen zu viel. Nimm welche heraus.`,
  noWolves: 'In diesem Spiel gibt es keine Werwölfe.',
  noWolvesAsk: 'Ohne Werwölfe verteilen?',
  changeRoles: 'Rollen ändern',
  dealAnyway: 'Trotzdem verteilen',
  manyWolves: 'Mindestens die Hälfte sind Werwölfe. Das Dorf wird es schwer haben.',
  newRole: 'Eigene Rolle erstellen',
  visibility: 'Was alle über die Rollen im Spiel sehen',
  visFull: 'Rollen und Anzahl',
  visNames: 'Nur Rollen',
  visHidden: 'Nichts',
  deal: 'Rollen verteilen',

  editRole: 'Rolle bearbeiten',
  roleName: 'Name',
  mainTeam: 'Hauptteam',
  roleText: 'Was kann diese Rolle?',
  icon: 'Symbol',
  night: 'Reihenfolge in der Nacht',
  nightNever: 'Wacht nicht auf',
  nightFirst: 'Wacht zuerst auf',
  nightAfter: (roles) => `Nach ${roles}`,
  deleteRole: 'Rolle löschen',
  newTeam: 'Neues Team',
  teamName: 'Name des Teams',
  teamColor: (n) => `Farbe ${n}`,
  createTeam: 'Team erstellen',
  deleteTeam: (team) => `Team ${team} löschen`,

  passTo: 'Gib das Handy an',
  again: 'Noch einmal ansehen',
  holdHint: 'Halten zum Aufdecken',
  releaseHint: 'Loslassen zum Verdecken',
  onlyYou: (name) => `Jetzt darf nur ${name} hinsehen.`,
  youAre: 'Du bist',
  nextPlayer: 'Fertig, weitergeben',
  finish: 'Fertig',
  progress: (i, n) => `${i} von ${n}`,
  stopDeal: 'Verteilen abbrechen',
  stopDealAsk: 'Verteilen abbrechen?',
  stopDealText: 'Die bisher verteilten Rollen gelten dann nicht mehr.',
  keepDealing: 'Weiter verteilen',

  handover: 'Gib das Handy der Spielleitung',
  handoverText: 'Der nächste Bildschirm zeigt alle Rollen.',
  holdToOpen: 'Zum Öffnen halten',
  areYouGm: 'Bist du die Spielleitung?',
  areYouGmText: 'Wenn du mitspielst und das hier öffnest, verdirbst du allen das Spiel.',
  yesGm: 'Ja, Übersicht öffnen',
  no: 'Nein',

  overview: 'Übersicht',
  aliveOf: (a, n) => `${a} von ${n} leben`,
  sortBy: 'Sortieren',
  byPlayer: 'Nach Person',
  byNight: 'Nach Nachtablauf',
  wakes: (n) => `Wacht als Nummer ${n} auf`,
  sleeps: 'Wachen nicht auf',
  dead: 'Tot',
  markDead: (name) => `${name} als tot markieren`,
  markAlive: (name) => `${name} als lebendig markieren`,
  hide: 'Rollen verdecken',
  rolesInPlay: 'Rollen im Spiel',
  changeRole: 'Rolle ändern',
  extraTeams: 'Weitere Teams',
  extraTeamsHint:
    'Zum Beispiel für das Liebespaar: Markiere hier beide. Sie zählen dann auch in diesem Team.',
  note: 'Notiz',
  notePlaceholder: 'Was du dir merken willst',
  showCard: 'Karte noch einmal zeigen',
  newGame: 'Neues Spiel',
  newGameText: 'Das laufende Spiel wird beendet.',
  sameAgain: 'Mit denselben Rollen neu verteilen',
  changeSetup: 'Personen oder Rollen ändern',

  help: 'So läuft eine Runde',
  helpParts: [
    {
      title: 'Nacht',
      steps: [
        'Alle schließen die Augen.',
        'Sortiere die Liste nach Nachtablauf und ruf die Rollen von oben nach unten auf. Jede wacht auf, zeigt stumm auf jemanden und schläft wieder ein.',
        'Ruf auch die Rollen von Toten auf, damit niemand erfährt, wer sie hatte.',
        'Manche Rollen handeln nur einmal, etwa Amor in der ersten Nacht. Tippe auf eine Person, um ihren Rollentext zu lesen.',
      ],
    },
    {
      title: 'Tag',
      steps: [
        'Alle öffnen die Augen. Sag, wer gestorben ist, und tippe auf den Totenkopf neben dem Namen.',
        'Die Lebenden diskutieren, wer ein Werwolf sein könnte.',
        'Alle stimmen ab. Wer die meisten Stimmen bekommt, ist raus. Klärt vorher, was bei Gleichstand gilt.',
        'Dann beginnt die nächste Nacht.',
      ],
    },
    {
      title: 'Wer gewinnt?',
      steps: [
        'Das Dorf gewinnt, wenn alle Werwölfe raus sind.',
        'Die Werwölfe gewinnen, wenn sie mindestens so viele sind wie alle anderen zusammen.',
        'Einzelgänger haben ein eigenes Ziel. Es steht in ihrem Rollentext.',
      ],
    },
  ],

  // Imposter
  game: 'Welches Spiel?',
  werewolf: 'Werwolf',
  imposter: 'Imposter',
  playersHintImposter:
    'Findet heraus, wer das geheime Wort nicht kennt. Alle spielen mit, und das Handy geht in dieser Reihenfolge herum.',
  toSetup: 'Runde einrichten',

  setup: 'Wie wollt ihr spielen?',
  version: 'Variante',
  undercover: 'Undercover',
  versionHints: {
    imposter: 'Alle sehen dasselbe Wort. Nur der Imposter hat keines und muss bluffen.',
    undercover:
      'Der Imposter bekommt ein ähnliches Wort und erfährt es nicht. Niemand kennt die eigene Rolle.',
  },
  imposterCount: 'Anzahl der Imposter',
  moreImposters: 'Ein Imposter mehr',
  fewerImposters: 'Ein Imposter weniger',
  suggestion: (n) => `Vorschlag: ${n}`,
  moreFrom: (players) => `Mehr ab ${players} Personen`,
  hints: 'Tipp für den Imposter',
  hintRules: { always: 'Immer', starter: 'Nur beim Anfangen', never: 'Nie' },
  hintRuleHints: {
    always: 'Jeder Imposter sieht einen Tipp zum Wort.',
    starter: 'Nur ein Imposter, der die Runde beginnt, sieht einen Tipp.',
    never: 'Imposter müssen ganz ohne Hilfe auskommen.',
  },
  categories: 'Kategorien',
  categoryNames: {
    food: 'Essen und Trinken',
    places: 'Orte',
    pop: 'Popkultur',
    daily: 'Alltag',
    party: 'Party',
  },
  oneCategory: 'Eine Kategorie muss übrig bleiben.',
  dirty: 'Versaute Wörter',
  dirtyHint: 'Etwa jede dritte Runde wird es schmutzig, egal welche Kategorien ihr gewählt habt.',
  dealCards: 'Karten verteilen',

  holdCard: 'Halten zum Aufdecken',
  stopCardsText: 'Die bisher verteilten Karten gelten dann nicht mehr.',
  yourWord: 'Dein Wort ist',
  wordCard: 'Sag etwas Passendes, aber mach es nicht zu leicht.',
  undercoverCard: 'Irgendwer hat ein anderes Wort. Vielleicht du.',
  hintCard: (hint) => `Dein Tipp: „${hint}“. Lass dir nichts anmerken.`,
  noHintCard: 'Du kennst das Wort nicht. Hör gut zu und fall nicht auf.',
  youStart: 'Du fängst an',

  starts: (name) => `${name} fängt an`,
  tableText:
    'Sagt reihum ein Wort, das zum geheimen Wort passt. Dann diskutiert ihr, zählt bis drei und zeigt alle auf jemanden.',
  tableTextUndercover:
    'Sagt reihum ein Wort, das zu eurem eigenen passt. Dann diskutiert ihr, zählt bis drei und zeigt alle auf jemanden.',
  among: (n) => (n === 1 ? 'Unter euch ist 1 Imposter.' : `Unter euch sind ${n} Imposter.`),
  amongUndercover: (n) =>
    n === 1
      ? 'Eine Person hat ein anderes Wort und weiß es nicht.'
      : `${n} Personen haben ein anderes Wort und wissen es nicht.`,
  lookAgain: 'Karte noch einmal ansehen',
  whoLooks: 'Wer schaut noch mal?',
  whoLooksText: 'Tippe nur auf deinen eigenen Namen.',
  newRound: 'Neue Runde',
  newRoundText:
    'Sagt jemandem das eigene Wort gar nichts? Dann verteilt einfach neu. Das alte Wort bleibt geheim.',
  newWord: 'Neues Wort verteilen',
  changeSettings: 'Einstellungen ändern',
  holdToResolve: 'Zum Auflösen halten',

  itWas: (n) => (n === 1 ? 'Imposter war' : 'Imposter waren'),
  lastGuess: (n) =>
    n === 1
      ? 'Erwischt? Dann darfst du einmal raten, bevor das Wort erscheint. Nicht erwischt? Dann hast du gewonnen.'
      : 'Wer erwischt wurde, darf einmal raten, bevor das Wort erscheint. Habt ihr niemanden erwischt, gewinnen die Imposter.',
  lastGuessUndercover: (n) =>
    n === 1
      ? 'Erwischt? Dann darfst du einmal raten, welches Wort die anderen hatten. Nicht erwischt? Dann hast du gewonnen.'
      : 'Wer erwischt wurde, darf einmal raten, welches Wort die anderen hatten. Habt ihr niemanden erwischt, gewinnen die Imposter.',
  showWord: 'Wort zeigen',
  showWords: 'Beide Wörter zeigen',
  theWord: 'Das Wort war',
  othersWord: 'Alle anderen hatten',
  imposterWord: (names, n) => `${names} ${n === 1 ? 'hatte' : 'hatten'}`,
  nextRound: 'Nächste Runde',

  imposterHelp: [
    {
      title: 'Hinweise',
      steps: [
        'Alle außer dem Imposter sehen dasselbe geheime Wort.',
        'Die genannte Person fängt an, dann geht es reihum. Alle sagen genau ein Wort, das zum geheimen Wort passt.',
        'Bist du zu deutlich, errät der Imposter das Wort. Bist du zu vage, machst du dich selbst verdächtig.',
      ],
    },
    {
      title: 'Diskussion',
      steps: [
        'Besprecht, wessen Hinweis komisch klang. Wenn ihr wollt, sagen alle noch ein Wort.',
        'Zählt bis drei. Dann zeigen alle gleichzeitig auf eine verdächtige Person.',
        'Wer die meisten Finger auf sich hat, ist erwischt. Klärt vorher, was bei Gleichstand gilt.',
      ],
    },
    {
      title: 'Wer gewinnt?',
      steps: [
        'Löst auf, wer Imposter war. Das Wort bleibt noch verdeckt.',
        'Wurde der Imposter nicht erwischt, gewinnt er.',
        'Ein erwischter Imposter darf das Wort noch einmal raten. Stimmt es, gewinnt er trotzdem. Sonst gewinnen alle anderen.',
        'Bei mehreren Impostern klärt ihr vorher, ob ihr einen oder alle erwischen müsst.',
      ],
    },
  ],
  undercoverHelp: {
    title: 'Undercover',
    steps: [
      'Der Imposter bekommt hier ein ähnliches Wort. Niemand erfährt davon, also könntest auch du es sein.',
      'Passen die Hinweise der anderen nicht zu deinem Wort, bist du wahrscheinlich der Imposter. Lass dir nichts anmerken.',
      'Beim letzten Raten nennt ein erwischter Imposter das Wort, das alle anderen hatten.',
    ],
  },
}

const deviceLang: Lang = navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en'
export const lang = (): Lang => state.lang ?? deviceLang

/** The current language's texts. */
export const t = createRoot(() => createMemo(() => (lang() === 'de' ? de : en)))
export const tr = (text: Text) => (typeof text === 'string' ? text : text[lang()])

import { must } from './must'
import type { Category, Word } from './types'

export const CATEGORIES: Category[] = ['food', 'places', 'pop', 'daily', 'party']

// One line per word: id | German | English
// Both languages hold the same four things: word / similar word / hint / hint
// Saved games refer to the ids, so an id stays as it is when its texts change.
const LISTS: Record<Category | 'dirty', string> = {
  food: `
pizza | Pizza / Döner / Freitag / Teilen | Pizza / Kebab / Friday / Sharing
croissant | Croissant / Brioche / Krümel / Hotel | Croissant / Brioche / Crumbs / Hotel
sushi | Sushi / Poke Bowl / Laufband / Erstes Date | Sushi / Poke bowl / Conveyor belt / First date
spaghetti | Spaghetti / Ramen / Flecken / Kindheit | Spaghetti / Ramen / Stains / Childhood
coffee | Kaffee / Energydrink / Montag / Italien | Coffee / Energy drink / Monday / Italy
beer | Bier / Cider / Feierabend / Bauch | Beer / Cider / After work / Belly
red-wine | Rotwein / Traubensaft / Kerzen / Teppich | Red wine / Grape juice / Candles / Carpet
cheese-fondue | Käsefondue / Schokobrunnen / Schnee / Gabel | Cheese fondue / Chocolate fountain / Snow / Fork
burger | Burger / Hotdog / Roadtrip / Serviette | Burger / Hot dog / Road trip / Napkin
ice-cream | Eisbecher / Mousse au Chocolat / Liebeskummer / Warteschlange | Ice cream / Chocolate mousse / Heartbreak / Queue
popcorn | Popcorn / Nachos / Dunkelheit / Explosion | Popcorn / Nachos / Darkness / Explosion
fried-egg | Spiegelei / Pfannkuchen / Katerfrühstück / Sonne | Fried egg / Pancake / Hangover / Sun
chilli | Chilischote / Wasabi / Mutprobe / Milch | Chilli pepper / Wasabi / Dare / Milk
avocado | Avocado / Hummus / Geduld / Hipster | Avocado / Hummus / Patience / Hipsters
cheesecake | Käsekuchen / Tiramisu / Oma / New York | Cheesecake / Tiramisu / Grandma / New York
garlic | Knoblauch / Zwiebel / Kussverbot / Zopf | Garlic / Onion / No kissing / Plait
schnitzel | Schnitzel / Chicken Nuggets / Sonntag / Hammer | Schnitzel / Chicken nuggets / Sunday / Hammer
gummy-bears | Gummibärchen / Marshmallows / Zahnarzt / Farben | Gummy bears / Marshmallows / Dentist / Colours
gin-tonic | Gin Tonic / Mojito / Gurke / Balkon | Gin and tonic / Mojito / Cucumber / Balcony
oysters | Austern / Schnecken / Luxus / Schlürfen | Oysters / Snails / Luxury / Slurping
`,
  places: `
airport | Flughafen / Hauptbahnhof / Abschied / Teures Wasser | Airport / Train station / Goodbyes / Overpriced water
beach | Strand / Freibad / Burg / Sonnenbrand | Beach / Outdoor pool / Castle / Sunburn
campsite | Campingplatz / Jugendherberge / Mücken / Dünne Wände | Campsite / Youth hostel / Mosquitoes / Thin walls
cruise | Kreuzfahrtschiff / Ferienanlage / Buffet / Übelkeit | Cruise ship / Holiday resort / Buffet / Nausea
paris | Paris / Rom / Liebe / Mode | Paris / Rome / Love / Fashion
las-vegas | Las Vegas / Dubai / Wüste / Geld weg | Las Vegas / Dubai / Desert / Losing money
venice | Venedig / Amsterdam / Tauben / Nasse Füße | Venice / Amsterdam / Pigeons / Wet feet
statue-of-liberty | Freiheitsstatue / Eiffelturm / Geschenk / Krone | Statue of Liberty / Eiffel Tower / Gift / Crown
everest | Mount Everest / Mond / Sauerstoff / Stau | Mount Everest / Moon / Oxygen / Traffic jam
sauna | Sauna / Whirlpool / Schweigen / Holz | Sauna / Hot tub / Silence / Wood
zoo | Zoo / Safari / Schulausflug / Glasscheibe | Zoo / Safari / School outing / Pane of glass
museum | Museum / Kirche / Regentag / Nicht anfassen | Museum / Church / Rainy day / Do not touch
ski-lift | Skilift / Riesenrad / Kalte Hände / Steckenbleiben | Ski lift / Ferris wheel / Cold hands / Getting stuck
roller-coaster | Achterbahn / Fallschirmsprung / Magen / Foto | Roller coaster / Parachute jump / Stomach / Photo
services | Raststätte / Tankstelle / Kleingeld / Steife Beine | Motorway services / Petrol station / Loose change / Stiff legs
hotel | Hotel / Krankenhaus / Bademantel / Langer Flur | Hotel / Hospital / Bathrobe / Long corridor
passport | Reisepass / Führerschein / Schlechtes Foto / Stempel | Passport / Driving licence / Bad photo / Stamp
lighthouse | Leuchtturm / Windmühle / Einsamkeit / Treppen | Lighthouse / Windmill / Loneliness / Stairs
suitcase | Koffer / Rucksack / Übergewicht / Rollen | Suitcase / Backpack / Overweight / Wheels
sahara | Sahara / Antarktis / Durst / Kalte Nächte | Sahara / Antarctica / Thirst / Cold nights
`,
  pop: `
harry-potter | Harry Potter / Der Herr der Ringe / Brille / Bahnhof | Harry Potter / The Lord of the Rings / Glasses / Railway station
james-bond | James Bond / Mission: Impossible / Casino / Sportwagen | James Bond / Mission: Impossible / Casino / Sports car
star-wars | Star Wars / Star Trek / Familienstreit / Roboter | Star Wars / Star Trek / Family trouble / Robots
titanic | Titanic / Fluch der Karibik / Kälte / Liebesgeschichte | Titanic / Pirates of the Caribbean / Cold / Love story
barbie | Barbie / Aschenputtel / Plastik / Viele Berufe | Barbie / Cinderella / Plastic / Many jobs
super-mario | Super Mario / Sonic / Schnurrbart / Springen | Super Mario / Sonic / Moustache / Jumping
pokemon | Pokémon / Tamagotchi / Schulhof / Sammeln | Pokémon / Tamagotchi / Playground / Collecting
simpsons | Die Simpsons / Family Guy / Wohnzimmer / Nie älter werden | The Simpsons / Family Guy / Living room / Never getting older
batman | Batman / Spider-Man / Reichtum / Nacht | Batman / Spider-Man / Wealth / Night
game-of-thrones | Game of Thrones / Vikings / Hochzeit / Intrigen | Game of Thrones / Vikings / Wedding / Scheming
jurassic-park | Jurassic Park / King Kong / Zaun / Insel | Jurassic Park / King Kong / Fence / Island
squid-game | Squid Game / Die Tribute von Panem / Schulden / Masken | Squid Game / The Hunger Games / Debt / Masks
netflix | Netflix / Kino / Passwort / Einschlafen | Netflix / Cinema / Password / Falling asleep
tiktok | TikTok / Instagram / Tanzen / Verlorene Zeit | TikTok / Instagram / Dancing / Wasted time
monopoly | Monopoly / Catan / Miete / Streit | Monopoly / Catan / Rent / Arguments
eurovision | Eurovision Song Contest / Olympische Spiele / Glitzer / Punkte | Eurovision Song Contest / Olympic Games / Glitter / Points
shrek | Shrek / Hulk / Märchen / Ohren | Shrek / Hulk / Fairy tale / Ears
minecraft | Minecraft / Lego / Bauen / Unter der Erde | Minecraft / Lego / Building / Underground
sherlock-holmes | Sherlock Holmes / Miss Marple / Nebel / Geige | Sherlock Holmes / Miss Marple / Fog / Violin
dracula | Dracula / Frankenstein / Umhang / Allergie | Dracula / Frankenstein / Cape / Allergy
`,
  daily: `
alarm-clock | Wecker / Feueralarm / Nachttisch / Hass | Alarm clock / Smoke detector / Bedside table / Hatred
meeting | Meeting / Elternabend / Kekse / Kalender | Meeting / Parents’ evening / Biscuits / Calendar
boss | Chef / Trainer / Lob / Großes Büro | Boss / Coach / Praise / Big office
job-interview | Bewerbungsgespräch / Erstes Date / Schweißhände / Gebügeltes Hemd | Job interview / First date / Sweaty palms / Ironed shirt
washing-machine | Waschmaschine / Geschirrspüler / Einzelne Socke / Keller | Washing machine / Dishwasher / Odd sock / Basement
tax-return | Steuererklärung / Frühjahrsputz / Schuhkarton / Aufschieben | Tax return / Spring cleaning / Shoebox / Putting it off
ikea | IKEA / Baumarkt / Beziehungstest / Verlaufen | IKEA / DIY store / Relationship test / Getting lost
traffic-jam | Stau / Supermarktkasse / Ferienbeginn / Hupen | Traffic jam / Supermarket checkout / Start of the holidays / Honking
dentist | Zahnarzt / Friseur / Zucker / Ausrede | Dentist / Hairdresser / Sugar / Excuse
leaf-blower | Laubbläser / Föhn / Nachbarn / Herbst | Leaf blower / Hairdryer / Neighbours / Autumn
group-chat | Gruppenchat / Familienfeier / Stumm / Zu viele Fotos | Group chat / Family reunion / Mute / Too many photos
home-office | Homeoffice / Krankenstand / Jogginghose / Katze | Working from home / Sick day / Jogging bottoms / Cat
gym | Fitnessstudio / Physiotherapie / Januar / Schlechtes Gewissen | Gym / Physiotherapy / January / Guilty conscience
password | Passwort / Haustürschlüssel / Haustier / Vergessen | Password / House key / Pet / Forgetting
umbrella | Regenschirm / Gummistiefel / Wind / Im Bus vergessen | Umbrella / Wellies / Wind / Left on the bus
printer | Drucker / Kaffeemaschine / Wut / Farbe | Printer / Coffee machine / Rage / Colour
lunch-break | Mittagspause / Nickerchen / Kollegen / Halb eins | Lunch break / Nap / Colleagues / Half past twelve
houseplant | Zimmerpflanze / Goldfisch / Fensterbank / Urlaub | Houseplant / Goldfish / Windowsill / Holiday
lift | Aufzug / Umkleidekabine / Smalltalk / Knöpfe | Lift / Changing room / Small talk / Buttons
sofa | Sofa / Badewanne / Fernbedienung / Umzug | Sofa / Bathtub / Remote control / Moving day
`,
  party: `
karaoke | Karaoke / Castingshow / Mut / Bildschirm | Karaoke / Talent show / Courage / Screen
hangover | Kater nach der Party / Grippe / Reue / Sonnenbrille | Hangover / Flu / Regret / Sunglasses
bouncer | Türsteher / Schiedsrichter / Nein / Schwarze Jacke | Bouncer / Referee / No / Black jacket
disco-ball | Discokugel / Christbaumkugel / Spiegel / Siebzigerjahre | Disco ball / Christmas bauble / Mirror / The seventies
wedding | Hochzeit / Abschlussball / Tränen / Sitzordnung | Wedding / Prom / Tears / Seating plan
stag-do | Junggesellenabschied / Klassenfahrt / Bedruckte T-Shirts / Peinlich | Stag do / School trip / Matching T-shirts / Embarrassing
beer-pong | Bierpong / Tischtennis / Uni / Zielen | Beer pong / Table tennis / University / Aiming
new-years-eve | Silvester / Geburtstag / Hohe Erwartungen / Lärm | New Year’s Eve / Birthday / High expectations / Noise
jaegermeister | Jägermeister / Hustensaft / Kräuter / Eiskalt | Jägermeister / Cough syrup / Herbs / Ice-cold
dance-floor | Tanzfläche / Boxring / Klebrig / Im Kreis stehen | Dance floor / Boxing ring / Sticky / Standing in a circle
halloween | Halloween / Karneval / Türklingel / Spinnweben | Halloween / Carnival / Ringing doorbells / Cobwebs
cloakroom | Garderobe im Club / Fundbüro / Zettel / Anstehen | Cloakroom / Lost property office / Slip of paper / Queueing
champagne | Champagner / Feuerwerk / Formel 1 / Kopfschmerzen | Champagne / Fireworks / Formula One / Headache
festival | Musikfestival / Volksfest / Schlamm / Dixi-Klo | Music festival / Funfair / Mud / Portable toilet
dj | DJ / Barkeeper / Wünsche / Nachtschicht | DJ / Bartender / Requests / Night shift
taxi | Taxi / Nachtbus / Rückbank / Trinkgeld | Taxi / Night bus / Back seat / Tip
barbecue | Grillparty / Lagerfeuer / Schürze / Nudelsalat | Barbecue / Campfire / Apron / Pasta salad
surprise-party | Überraschungsparty / Einbruch / Geheimnis / Lichtschalter | Surprise party / Burglary / Secret / Light switch
poker | Poker / Schach / Lügen / Zigarre | Poker / Chess / Lying / Cigar
twister | Twister / Yoga / Socken / Knoten | Twister / Yoga / Socks / Knot
`,
  // The similar word is always harmless, and the clues for both sound the same.
  dirty: `
penis | Penis / Gartenschlauch / Kaltes Wasser / Spitzname | Penis / Garden hose / Cold water / Nickname
vulva | Vulva / Orchidee / Lippen / Kunstwerk | Vulva / Orchid / Lips / Work of art
clitoris | Klitoris / Lichtschalter / Schatzsuche / Nicht so fest | Clitoris / Light switch / Treasure hunt / Not so hard
g-spot | G-Punkt / Atlantis / Landkarte / Glaubensfrage | G-spot / Atlantis / Map / Matter of faith
testicles | Hoden / Walnüsse / Fußball / Kälte | Testicles / Walnuts / Football / Cold
boobs | Brüste / Kopfkissen / Schwerkraft / Rückenschmerzen | Boobs / Pillows / Gravity / Back pain
nipples | Nippel / Klingelknopf / Klimaanlage / Weißes T-Shirt | Nipples / Doorbell / Air conditioning / White T-shirt
arse | Arsch / Pfirsich / Fahrradsattel / Jeans | Arse / Peach / Bicycle saddle / Jeans
foreskin | Vorhaut / Rollkragenpullover / Zurückziehen / Hat nicht jeder | Foreskin / Polo neck / Pulling back / Not everyone has one
pubic-hair | Schamhaare / Rasen / Modefrage / Zwischen den Zähnen | Pubic hair / Lawn / Changing fashions / Stuck in your teeth
vibrator | Vibrator / Elektrische Zahnbürste / Leerer Akku / Handgepäck | Vibrator / Electric toothbrush / Flat battery / Hand luggage
dildo | Dildo / Salatgurke / Saugnapf / Nachttisch | Dildo / Cucumber / Suction cup / Bedside table
butt-plug | Buttplug / Weinkorken / Schmuckstein / Locker lassen | Butt plug / Wine cork / Gemstone / Just relax
handcuffs | Plüschhandschellen / Armband / Schlüssel weg / Bettgestell | Fluffy handcuffs / Bracelet / Lost key / Bed frame
cock-ring | Penisring / Ehering / Ausdauer / Zu eng | Cock ring / Wedding ring / Stamina / Too tight
strap-on | Strap-on / Klettergurt / Rollentausch / Schnallen | Strap-on / Climbing harness / Swapping roles / Buckles
lube | Gleitgel / Sonnencreme / Reibung / Bettwäsche wechseln | Lube / Sun cream / Friction / Changing the sheets
sex-doll | Sexpuppe / Luftmatratze / Gute Zuhörerin / Lungenvolumen | Sex doll / Airbed / Good listener / Lung capacity
fleshlight | Taschenmuschi / Thermoskanne / Kein Smalltalk / Gut ausspülen | Fleshlight / Thermos flask / No small talk / Rinse well
penis-pump | Penispumpe / Staubsauger / Falsche Hoffnung / Unterdruck | Penis pump / Vacuum cleaner / False hope / Suction
whip | Peitsche / Fliegenklatsche / Zirkus / Guter Schwung | Whip / Fly swatter / Circus / Good swing
ball-gag | Ballknebel / Zahnschiene / Sabbern / Endlich Ruhe | Ball gag / Mouthguard / Drooling / Peace and quiet
latex-suit | Latexanzug / Neoprenanzug / Puder / Quietschen | Latex suit / Wetsuit / Powder / Squeaking
sex-swing | Liebesschaukel / Hängematte / Seekrank / Loch in der Decke | Sex swing / Hammock / Seasick / Hole in the ceiling
vibrating-egg | Vibro-Ei / Garagentoröffner / Reichweite / Abendessen zu zweit | Vibrating egg / Garage door opener / Range / Dinner for two
dildo-party | Dildoparty / Tupperparty / Prosecco / Sammelbestellung | Dildo party / Tupperware party / Prosecco / Group order
condom | Kondom / Luftballon / Geldbeutel / Banane | Condom / Balloon / Wallet / Banana
burst-condom | Geplatztes Kondom / Reifenpanne / Stoßgebet / Kalender | Burst condom / Flat tyre / Quick prayer / Calendar
viagra | Viagra / Backpulver / Spam-Ordner / Halbe Stunde warten | Viagra / Baking powder / Spam folder / Wait half an hour
thong | String-Tanga / Zahnseide / Stoffmangel / Zwickt | Thong / Dental floss / Fabric shortage / Rides up
blowjob | Blowjob / Eis am Stiel / Blickkontakt / Kiefermuskeln | Blowjob / Ice lolly / Eye contact / Jaw muscles
cunnilingus | Cunnilingus / Joghurtdeckel ablecken / Alphabet / Steifer Nacken | Cunnilingus / Licking the yoghurt lid / Alphabet / Stiff neck
handjob | Handjob / Cocktailshaker / Tennisarm / Rhythmus | Handjob / Cocktail shaker / Tennis elbow / Rhythm
fingering | Fingern / Gitarre spielen / Maniküre / Krampf | Fingering / Playing the guitar / Manicure / Cramp
deepthroat | Deepthroat / Schwertschlucken / Durch die Nase atmen / Jahrelange Übung | Deepthroat / Sword swallowing / Breathe through your nose / Years of practice
swallowing | Sperma schlucken / Proteinshake / Geschmackssache / Spart Wäsche | Swallowing cum / Protein shake / Matter of taste / Saves laundry
missionary | Missionarsstellung / Liegestütze / Klassiker / Zimmerdecke | Missionary position / Push-ups / A classic / Ceiling
doggy-style | Doggy Style / Boden schrubben / Knieschoner / Schöne Aussicht | Doggy style / Scrubbing the floor / Knee pads / Lovely view
cowgirl | Reiterstellung / Rodeo / Oberschenkel / Arbeitsteilung | Cowgirl position / Rodeo / Thighs / Division of labour
sixty-nine | Neunundsechzig / Yin und Yang / Multitasking / Kopfüber | Sixty-nine / Yin and yang / Multitasking / Upside down
anal-sex | Analsex / Rückwärts einparken / Ganz langsam / Vorher absprechen | Anal sex / Reverse parking / Nice and slow / Ask first
rimming | Arschlecken / Briefmarke anlecken / Vorher duschen / Kehrseite | Rimming / Licking a stamp / Shower first / Round the back
pulling-out | Rausziehen / Kuchen aus dem Ofen holen / Timing / Vertrau mir | Pulling out / Taking a cake out of the oven / Timing / Trust me
foreplay | Vorspiel / Vorspeise / Aufwärmen / Wird oft vergessen | Foreplay / Starter / Warming up / Often skipped
quickie | Quickie / Espresso / Stoppuhr / Halb angezogen | Quickie / Espresso / Stopwatch / Half dressed
threesome | Dreier / Fahrgemeinschaft / Terminproblem / Eifersucht | Threesome / Car share / Scheduling problem / Jealousy
orgy | Orgie / All-you-can-eat-Buffet / Wem gehört die Socke? / Viele Handtücher | Orgy / All-you-can-eat buffet / Whose sock is this? / Lots of towels
masturbation | Selbstbefriedigung / Meditation / Abgeschlossene Tür / Ich-Zeit | Masturbation / Meditation / Locked door / Me time
orgasm | Orgasmus / Niesen / Grimasse / Eingerollte Zehen | Orgasm / Sneezing / Funny face / Curled toes
faked-orgasm | Vorgetäuschter Orgasmus / Höfliches Lachen / Schauspielschule / Müdigkeit | Faked orgasm / Polite laugh / Drama school / Tiredness
cumshot | Abspritzen / Ketchupflasche / Taschentücher / In Deckung! | Cumshot / Ketchup bottle / Tissues / Take cover!
sperm | Sperma / Marathonläufer / Nur einer gewinnt / Gefrierschrank | Sperm / Marathon runners / Only one winner / Freezer
squirting | Squirten / Rasensprenger / Wasserschaden / Handtuch | Squirting / Garden sprinkler / Water damage / Towel
golden-shower | Natursekt / Sommerregen / Viel trinken / Plastikplane | Golden shower / Summer rain / Drink plenty / Plastic sheet
moaning | Stöhnen / Tennismatch / Lautstärke / Dünne Wände | Moaning in bed / Tennis match / Volume / Thin walls
dirty-talk | Dirty Talk / Fußballkommentar / Flüstern / Falsche Wortwahl | Dirty talk / Football commentary / Whispering / Poor choice of words
bondage | Bondage / Segelkurs / Baumarkt / Eingeschlafene Arme | Bondage / Sailing course / DIY store / Numb arms
role-play | Rollenspiel im Bett / Theaterprobe / Klempner / Nicht lachen | Bedroom role play / Theatre rehearsal / Plumber / Don’t laugh
glory-hole | Glory Hole / Geldautomat / Trennwand / Anonym | Glory hole / Cash machine / Partition wall / Anonymous
car-sex | Sex im Auto / Autokino / Handbremse / Beschlagene Scheiben | Sex in the car / Drive-in cinema / Handbrake / Steamed-up windows
beach-sex | Sex am Strand / Picknick / Peeling / Cocktail | Sex on the beach / Picnic / Exfoliation / Cocktail
shower-sex | Sex unter der Dusche / Waschstraße / Rutschgefahr / Wasserrechnung | Sex in the shower / Car wash / Slippery floor / Water bill
phone-sex | Telefonsex / Kundenhotline / Pro Minute / Schwerer Atem | Phone sex / Customer helpline / Per minute / Heavy breathing
webcam-sex | Webcam-Sex / Videokonferenz / Schlechtes WLAN / Fernbeziehung | Webcam sex / Video conference / Bad Wi-Fi / Long distance
sexting | Sexting / Einkaufsliste / Falscher Empfänger / Aubergine | Sexting / Shopping list / Wrong recipient / Aubergine
ex-sex | Sex mit dem Ex / Aufgewärmte Pizza / Alte Gewohnheit / Nur dieses eine Mal | Sex with your ex / Reheated pizza / Old habit / Just this once
morning-wood | Morgenlatte / Fahnenmast / Bauchlage / Vor dem Frühstück | Morning wood / Flagpole / Lying on your front / Before breakfast
not-getting-it-up | Keinen hochkriegen / Auto springt nicht an / Nervosität / Passiert jedem mal | Not getting it up / Car won’t start / Nerves / Happens to everyone
premature | Zu früh kommen / Fehlstart / Kurzstrecke / Entschuldigung | Coming too soon / False start / Short distance / Sorry
squeaky-bed | Quietschendes Bett / Trampolin / Ölkännchen / Verräterisch | Squeaky bed / Trampoline / Oil can / Dead giveaway
queef | Muschifurz / Luftpumpe / Trompete / Einfach ignorieren | Fanny fart / Bicycle pump / Trumpet / Just ignore it
cramp | Wadenkrampf beim Sex / Fußballfoul / Magnesium / Falsches Stöhnen | Leg cramp during sex / Football foul / Magnesium / Wrong kind of moaning
caught | Beim Sex erwischt werden / Geblitzt werden / Anklopfen / Bettdecke | Getting caught having sex / Getting caught speeding / Knocking / Duvet
wrong-name | Den falschen Namen stöhnen / Autokorrektur / Nacht auf dem Sofa / Stille | Moaning the wrong name / Autocorrect / Night on the sofa / Silence
zip | Penis im Reißverschluss / Finger in der Autotür / Notaufnahme / Eile | Penis caught in a zip / Finger in the car door / A&E / Rushing
stuck-object | Etwas im Po verloren / Schlüssel im Gully / Röntgen / Kreative Ausrede | Something lost up your bum / Keys down the drain / Radiologist / Creative excuse
nude-selfie | Nacktselfie / Röntgenbild / Cloud / Bauch einziehen | Nude selfie / X-ray / Cloud / Sucking your tummy in
dick-pic | Dickpic / Passfoto / Löschen / Komischer Winkel | Dick pic / Passport photo / Delete / Odd angle
porn | Porno / Kochsendung / Browserverlauf / Dünne Handlung | Porn film / Cooking show / Browser history / Thin plot
striptease | Striptease / Zaubershow / Socken zuerst / Songauswahl | Striptease / Magic show / Socks first / Choice of song
strip-poker | Strip-Poker / Waschtag / Kalte Füße / Absichtlich verlieren | Strip poker / Laundry day / Cold feet / Losing on purpose
swingers-club | Swingerclub / Tanzkurs / Badeschlappen / Schnittchen | Swingers’ club / Dance class / Flip-flops / Finger food
sex-shop | Sexshop / Apotheke / Kapuze / Beratung | Sex shop / Pharmacy / Hood / Expert advice
nudist-beach | FKK-Strand / Obststand / Blick nach oben / Sonnenbrand an neuen Stellen | Nudist beach / Fruit stall / Eyes up / Sunburn in new places
going-commando | Ohne Unterhose / Cabrio fahren / Luftzug / Vorsicht beim Bücken | Going commando / Driving a convertible / Draught / Careful bending over
one-night-stand | One-Night-Stand / Airbnb / Vergessener Name / Schuhe in der Hand | One-night stand / Airbnb / Forgotten name / Shoes in hand
walk-of-shame | Walk of Shame / Morgenlauf / Verschmierte Wimperntusche / Zu schick angezogen | Walk of shame / Morning run / Smudged mascara / Overdressed
friends-with-benefits | Freundschaft Plus / Probeabo / Kompliziert / Ohne Frühstück | Friends with benefits / Free trial / Complicated / No breakfast
affair | Affäre / Geheimagent / Zweites Handy / Überstunden | Affair / Secret agent / Second phone / Working late
open-relationship | Offene Beziehung / Wohngemeinschaft / Regeln / Gemeinsamer Kalender | Open relationship / Flatshare / Rules / Shared calendar
tinder-date | Tinder-Date / Gebrauchtwagenkauf / Alte Fotos / Fluchtplan | Tinder date / Buying a used car / Old photos / Escape plan
love-bite | Knutschfleck / Sonnenbrand / Schal im Sommer / Abdeckstift | Love bite / Sunburn / Scarf in summer / Concealer
kama-sutra | Kamasutra / Aufbauanleitung / Gelenkigkeit / Altes Buch | Kama Sutra / Assembly instructions / Flexibility / Old book
dry-spell | Flaute im Bett / Winterschlaf / Staub / Serienmarathon | Sexual dry spell / Hibernation / Dust / Binge-watching
safe-word | Safeword / Notbremse / Ananas / Vorher ausmachen | Safe word / Emergency brake / Pineapple / Agreed beforehand
dominatrix | Domina / Fahrlehrerin / Strenger Ton / Stiefel | Dominatrix / Driving instructor / Strict tone / Boots
brazilian-wax | Brazilian Waxing / Pflaster abreißen / Schreien / Beine breit | Brazilian wax / Ripping off a plaster / Screaming / Legs apart
pregnancy-test | Schwangerschaftstest / Corona-Test / Zielen / Lange fünf Minuten | Pregnancy test / Covid test / Aiming / Five long minutes
dick-contest | Schwanzvergleich / Anglerlatein / Lineal / Übertreibung | Dick-measuring contest / Fishing stories / Ruler / Exaggeration
undoing-a-bra | BH öffnen / Safe knacken / Einhändig / Haken | Undoing a bra / Cracking a safe / One-handed / Hooks
`,
}

function parse(category: Word['category']): Word[] {
  return LISTS[category]
    .trim()
    .split('\n')
    .map((line) => {
      const [id, de, en] = line.split(' | ').map((part) => part.split(' / '))
      const text = (i: number) => ({
        de: must(de?.[i], `German text ${i} in "${line}"`),
        en: must(en?.[i], `English text ${i} in "${line}"`),
      })
      return {
        id: must(id?.[0], `the id in "${line}"`),
        category,
        word: text(0),
        similar: text(1),
        hints: [text(2), text(3)],
      }
    })
}

export const WORDS: Word[] = [...CATEGORIES, 'dirty' as const].flatMap((c) => parse(c))

const byId = new Map(WORDS.map((w) => [w.id, w]))
export const wordById = (id: string) => byId.get(id)

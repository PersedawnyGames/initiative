/* ==========================================================================
   Initiative — site data
   --------------------------------------------------------------------------
   This is the only file you need to edit to keep the site up to date.
   Everything (roster, events, FC info) is rendered from here.
   ========================================================================== */

/* --- Free Company details ----------------------------------------------- */
const FC = {
  name: 'Initiative',
  dataCenter: 'Light',
  world: 'Alpha',
  region: 'EU',
  lodestone: 'https://eu.finalfantasyxiv.com/lodestone/freecompany/9279948507173654675/',
  discord: 'https://discord.gg/ffinit',        // from the FC slogan on the Lodestone

  // Everything below is refreshed automatically from the Lodestone
  // (see lodestone.js). These values only show if it can't be reached.
  tag: 'INIT',
  founded: '2026',
  members: 490,
  rank: 30,
  recruitment: 'Open',
  estateName: 'Initiative Sanctum',
  estateAddress: 'Plot 30, 19 Ward, Mist (Medium)'
};

/* --- Ranks ---------------------------------------------------------------
   Which in-game FC ranks appear on the roster page, in this order.
   name:   the rank exactly as the Lodestone member list shows it
   label:  the heading used on the site
-------------------------------------------------------------------------- */
const RANKS = [
  { name: 'The Emperor', label: 'Emperor' },
  { name: 'Overseer',    label: 'Overseer' },
  { name: 'Council',     label: 'Council' }
];

/* Order of the cards on the roster page, by the title shown on each card
   (a member's `rankLabel` below, or else their rank's label above). */
const ROSTER_ORDER = ['Emperor', 'Overseer', 'High Council', 'Council'];

/* Which of those titles actually appear on the roster page. Anything not
   listed here (e.g. 'High Council') is left off. Remove this constant, or add
   a title back to the list, to show it again. */
const ROSTER_SHOW = ['Emperor', 'Overseer', 'Council'];

/* --- Roster --------------------------------------------------------------
   One row per character. Anyone on the Lodestone member list holding one of
   the RANKS above appears on the roster page automatically.

   Edit these yourself:
     discord   their Discord name
     role      their role in the community
     rankLabel (optional) show this title on their card instead of the rank's
               label (e.g. 'High Council') — sorting still follows the rank
     hidden    (optional) true = keep this character off the roster page
     altOf     (optional) the Lodestone id of their main character — an alt
               with this set shares the main's card instead of getting its own

   Refreshed from the Lodestone (matched by id) — the values here are only a
   saved copy, shown if the Lodestone can't be reached:
     name · rank · id · portrait
-------------------------------------------------------------------------- */
const MEMBERS = [
  { name: 'Cipher Imperius',   discord: 'Cipher',           role: 'Community Leadership',  rank: 'The Emperor', id: '61287057', portrait: 'https://img2.finalfantasyxiv.com/f/8385d4f331e00b9a92abd1dc2322de6d_6132295fcf5570fb8b0a944ef322a598fl0.jpg?1789544578' },
  { name: 'Dino Dan',          discord: 'Nemo Rosa',        role: 'Member Management',     rank: 'Overseer',    rankLabel: 'Overseer', altOf: '3078113', id: '61277910', portrait: 'https://img2.finalfantasyxiv.com/f/e931fbe7c5b039f2a3017dcab855f1eb_6132295fcf5570fb8b0a944ef322a598fl0.jpg?1789545688' },
  { name: 'Lumina Cipher',      discord: '',                 role: '',                      rank: 'Overseer',    hidden: true, id: '61342026', portrait: '' },
  { name: 'Ninja Novak',        discord: '',                 role: '',                      rank: 'Overseer',    hidden: true, id: '61355324', portrait: '' },
  { name: 'Kidagakash Nedakh', discord: 'Kida (Alba)',      role: 'Member Support',        rank: 'Legend',       rankLabel: 'High Council', id: '61302595', portrait: 'https://img2.finalfantasyxiv.com/f/4d1a1d6d3046ff53ad533b185b39a5a2_6132295fcf5570fb8b0a944ef322a598fl0.jpg?1789545546' },
  { name: 'Nemo Rosa',         discord: 'Nemo Rosa',        role: 'Member Management',     rank: 'Overseer',    rankLabel: 'Overseer', id: '3078113', portrait: 'https://img2.finalfantasyxiv.com/f/8c09e967f667289e22af8a7804d36e9e_6132295fcf5570fb8b0a944ef322a598fl0.jpg?1789545883' },
  { name: 'Opal Noxfleuret',   discord: 'Opal Noxfleuret',  role: 'Estate Management',     rank: 'Legend',       rankLabel: 'High Council', id: '38510729', portrait: 'https://img2.finalfantasyxiv.com/f/0adce7b73914ddc306318aac1eeea802_6132295fcf5570fb8b0a944ef322a598fl0.jpg?1789546719' },
  { name: 'Dawn Undomiel',     discord: 'Dawn Undomiel',    role: 'Events Manager',        rank: 'Overseer',    rankLabel: 'Overseer',     id: '61417925', portrait: 'https://img2.finalfantasyxiv.com/f/62a93a3aafe9b6af1b2572395ae096ec_6132295fcf5570fb8b0a944ef322a598fl0.jpg?1789546626' },
  { name: 'Mizuki Sasaki',      discord: 'Summer / Mizuki',  role: 'FC Operations Manager', rank: 'Council',     altOf: '56325437', id: '60104764', portrait: '' },
  { name: 'Pale King',        discord: 'Pale King',        role: 'High-End Content Lead', rank: 'Council',     id: '61342637', portrait: 'https://img2.finalfantasyxiv.com/f/a0de494ee474fe0ebb025b3b81dfc74d_6132295fcf5570fb8b0a944ef322a598fl0.jpg?1789547107' },
  { name: 'Summer Cassidy',    discord: 'Summer / Mizuki',  role: 'FC Operations Manager', rank: 'Council',     id: '56325437', portrait: 'https://img2.finalfantasyxiv.com/f/ad695212e542b122edc3d95d88633d83_6132295fcf5570fb8b0a944ef322a598fl0.jpg?1789547815' }
];

/* --- Event type colors ----------------------------------------------------
   Used for the calendar's filter pills and event bars. Add a line here
   whenever you start using a new `type` below — anything without a match
   just falls back to gold.
-------------------------------------------------------------------------- */
const EVENT_TYPE_COLORS = {
  Raid:            '#e0665c',
  Social:          '#6fd3e8',
  Newbie:          '#7cc576',
  Event:           '#c8a95e',
  FF14:            '#b18cf0',
  'Game Night':    '#e8944a',
  Movie:           '#5c8ce0',
  'FC Month':      '#e06ba8',
  'Treasure Maps': '#2fb8a3'
};

/* --- Upcoming events -----------------------------------------------------
   date:     'YYYY-MM-DD', the first (or only) day
   endDate:  'YYYY-MM-DD', optional — only set this for something that runs
             more than one day (inclusive). E.g. a fan meet from the 10th to
             the 12th: date: '2026-09-10', endDate: '2026-09-12'. Leave it
             out for a normal one-night event and it's just that one day.
   image:    (optional) a picture for the event, e.g. image: 'assets/img/events/2026-11-07.jpg'
             — it's shown on the home page's "Event of the week" card when the event
             falls on a Saturday. Drop the file in assets/img/events/.
   adventDay: (optional) the day of the December advent calendar this event
             belongs to — it shows as "???" until that day, then takes its real
             title and details from the ADVENT list further down.
   time:     free text  ·  type: short label — give it a color above so it
             shows up on the calendar, otherwise it's just gold
   signups:  (optional, Duty Night only) set to false to close sign-ups for that
             night — the sign-up page then shows "Sign-ups are closed".
   content:  (optional, Duty Night only) what we're running that night,
             e.g. content: 'Shadowbringers Extremes' — it shows on the
             sign-up page (duty.html). Every event titled "Duty Night" (older ones: "Sprout Night")
             gets its own sign-up automatically.
   mounts:   (optional, Duty Night only) which mount sets can drop, so
             people can tick the ones they still need — e.g.
             mounts: ['hw-extremes']. The sets are in SPROUT_MOUNTS below.
-------------------------------------------------------------------------- */
const EVENTS = [
  {
    date: '2026-08-04',
    endDate: '2026-10-05',
    title: 'Yo-kai Watch: Gather One, Gather All!',
    type: 'FF14',
    detail: 'Official crossover event. Gather Yo-kai medals starting in Ul’dah and trade them for minions, weapons and furnishings, plus the Whisper-go mount. Also brings back rewards from past Yo-kai Watch collabs. Runs 4 Aug, 8:00 GMT – 5 Oct, 14:59 GMT.'
  },
  {
    date: '2026-09-01',
    endDate: '2026-09-30',
    title: 'FC Room Competition',
    type: 'FC Month'
  },
  {
    date: '2026-09-01',
    endDate: '2026-09-30',
    title: 'FC Bingo',
    type: 'FC Month'
  },
  {
    date: '2026-10-01',
    endDate: '2026-10-31',
    title: 'FFXIV HALLOWEEN & COSTUME PHOTO CHALLENGE',
    type: 'FC Month'
  },
  {
    date: '2026-11-01',
    endDate: '2026-11-30',
    title: 'Color Me Contagious',
    type: 'FC Month'
  },
  {
    date: '2026-11-01',
    endDate: '2026-11-30',
    title: 'Official Morbol Art Competition',
    type: 'FC Month'
  },
  {
    date: '2026-12-01',
    endDate: '2026-12-31',
    title: 'Christmas Fashion',
    type: 'FC Month'
  },
  {
    date: '2026-09-09',
    endDate: '2026-10-19',
    title: 'Moogle Treasure Trove: The First Hunt for Astronomy',
    type: 'FF14',
    detail: 'Official seasonal event, first of a two-part special tied to the Evercold expansion. Earn irregular tomestones from duties and complete minimog/ultimog challenges for a shot at the Uolon horn mount. Runs 9 Sep, 8:00 GMT – 19 Oct, 14:59 GMT.'
  },
  {
    date: '2026-09-24',
    endDate: '2026-10-13',
    title: 'A Nocturne for Heroes: FFXIV x FFXV',
    type: 'FF14',
    detail: 'Official crossover event with Final Fantasy XV returns. Requires level 50 and the MSQ "The Ultimate Weapon" (A Realm Reborn) completed — start "The Man in Black" from Kipih Jakkya in Ul’dah, Old Steps of Nald. Rewards include the 4-seat Regalia Type-G mount (200,000 MGP), the Lucian Prince (Noctis) attire from the quests, the Modern Aesthetics – Lucian Locks hairstyle (20,000 MGP), a Noctis Triple Triad card (10,000 MGP), and FFXV orchestrion rolls. Runs 24 Sep, 8:00 GMT – 13 Oct, 14:59 GMT.'
  },
  {
    date: '2026-10-07',
    endDate: '2026-10-27',
    title: 'FFXIV x Fall Guys Collaboration',
    type: 'FF14',
    detail: 'Official crossover event returns. Requires level 15 and one of the early MSQ quests "The Gridanian Envoy", "The Ul’dahn Envoy" or "The Lominsan Envoy" — start "Just Crowning Around" from Lewena at the Gold Saucer. Join Blunderville shows to earn Manderville Gold Saucer Fame (MGF) and exchange it for Fall Guys-themed outfits, Winner’s Crowns, furnishings and an orchestrion roll (MGF can only be earned during the event). Runs 7 Oct, 8:00 GMT – 27 Oct, 14:59 GMT.'
  },
  {
    date: '2026-10-15',
    endDate: '2026-11-02',
    title: 'All Saints’ Wake 2026',
    type: 'FF14',
    detail: 'Official seasonal Halloween event — "A Grisly Affair of Mortals and Bears". Requires level 15; speak with the Pumpkin-headed Apparition in Old Gridania (X:10.2, Y:9.4) to begin. Rewards include spooky armor and furnishings, and a peddler sells items from previous years’ events. Seasonal quests can’t be completed once the event ends. Runs 15 Oct, 8:00 GMT – 2 Nov, 14:59 GMT (dates may change).'
  },
  {
    date: '2026-10-28',
    endDate: '2027-02-23',
    title: 'Keybound Brawler: FFXIV x FFVII Remake',
    type: 'FF14',
    detail: 'Official Final Fantasy VII Remake collaboration at the Manderville Gold Saucer. Requires level 15 and one of the early MSQ quests "The Gridanian Envoy", "The Ul’dahn Envoy" or "The Lominsan Envoy", plus "It Could Happen to You" — then take "Keyward Bound" from Catlike Mammet at the Gold Saucer. A keyboard is required. Play Keybound Brawler to earn MGC and exchange it for Avalanche gear, a Wind-up Barret, orchestrion rolls and more (MGC can only be earned during the event). Runs from 28 Oct, 8:00 GMT until Patch 8.0 (Evercold) releases.'
  },
  {
    date: '2026-11-04',
    title: 'Evercold Pre-orders Open',
    type: 'FF14',
    detail: 'Pre-orders for FINAL FANTASY XIV: Evercold open on the official store.'
  },
  {
    date: '2026-11-10',
    title: 'Patch 7.58',
    type: 'FF14',
    detail: 'Patch 7.58 goes live after maintenance. Crystalline Conflict Season 21 ends and the final results are announced the same day.'
  },
  {
    date: '2026-11-18',
    endDate: '2026-12-09',
    title: 'The Path Infernal: FFXIV x FFXVI',
    type: 'FF14',
    detail: 'Official crossover event with Final Fantasy XVI returns, identical to previous runs (the event quest can also be replayed with Seasonal Event Replay). Rewards include the Torgal mount, the Metian Attire inspired by Clive Rosfield, a minion and orchestrion rolls. Runs 18 Nov, 8:00 GMT – 9 Dec, 14:59 GMT.'
  },
  {
    date: '2026-12-01',
    title: 'Crucible Rankings: Season 1 Ends',
    type: 'FF14',
    detail: 'Crucible Rankings Season 1 ends on 1 Dec at 4:59 GMT. A pre-season period follows in which Crucible Rankings can’t be played.'
  },
  {
    date: '2026-12-04',
    time: '12:00 ST',
    title: 'Letter from the Producer LIVE XCIV',
    type: 'FF14',
    detail: 'Official livestream (11:00 GMT) covering updates to character creation and customisation in Evercold, with a live gameplay demonstration. Watch on YouTube, Niconico Live or Twitch. Time subject to change.'
  },
  {
    date: '2026-12-08',
    title: 'Crucible Rankings: Season 2 Starts',
    type: 'FF14',
    detail: 'Crucible Rankings Season 2 begins on 8 Dec at 5:00 GMT and runs until the start of Patch 8.0 maintenance. Dates and times are subject to change.'
  },
  {
    date: '2026-12-01',
    title: 'Moogle Treasure Trove: The Second Hunt for Astronomy',
    type: 'FF14',
    detail: 'Official seasonal event, second part of the two-part special tied to Evercold. Earn irregular tomestones of astronomy II from duties (Level Sync must be on in unrestricted parties; not awarded with Duty Support or squadrons) and complete minimog/ultimog challenges for uolon horn vouchers. Rewards: a dodo horn, a diamond gwiber trumpet and the uolon horn. New this hunt: 30 tomestones buy one voucher, and First Hunt vouchers still work. Starts 1 Dec; the end date has not been announced.'
  },
  {
    date: '2026-12-01',
    title: 'Cross-region Data Center Travel',
    type: 'FF14',
    detail: 'Temporary cross-region travel opens during maintenance: North America ↔ Europe, plus routes to Oceania. Meant to ease congestion around Patch 8.0 and may become permanent depending on feedback.'
  },
  {
    date: '2026-12-01',
    title: 'The Road to Evercold Promotion',
    type: 'FF14',
    detail: 'Official promotion with the longest free login campaign ever (play free for up to 30 days) and Tales of Adventure: Winter’s Prelude available for a limited time. See the Road to Evercold special site for details.'
  },
  {
    date: '2026-12-04',
    time: '20:00 ST',
    title: 'Wedding of ElKa BeeR & Sophya Hailgard',
    type: 'Event',
    image: 'assets/img/events/2026-12-04.jpg',
    detail: 'You are invited to join a celebration of love and forever: the wedding of ElKa BeeR & Sophya Hailgard. “Together, our adventure continues…” Starts 22:00 (UTC+3), which is 20:00 server time. Heads up: this overlaps Friendslop Friday.'
  },
  {
    date: '2027-03-27',
    title: 'FFXIV Orchestra Concert: Bangkok',
    type: 'FF14',
    detail: 'Real-world concert on the Eorzean Symphony World Tour at Prince Mahidol Hall, Bangkok. The tour continues in London on 5 April.'
  },
  {
    date: '2026-12-11',
    time: '22:00 ST',
    title: 'Remarriage Ceremony of Tcho & Hinoko Aruda',
    type: 'Event',
    image: 'assets/img/events/2026-12-11.jpg',
    detail: 'Join Tcho and Hinoko Aruda for their remarriage ceremony. “Two hearts, one journey, and a lifetime together.” Indeed, they’ve already been married before… just not in their formal attire. ♡ Starts 22:00 CET (21:00 GMT), which is 22:00 server time. This is after Friendslop Friday, which starts at 20:00 ST.'
  },
  {
    date: '2027-01-06',
    time: '20:00 ST',
    title: 'Duty Night',
    type: 'Raid',
    detail: 'Our open night: tell us what you can play and what you want to play, and we queue up duties together. New players and old hands welcome.'
  },
  {
    date: '2026-12-17',
    endDate: '2026-12-31',
    title: 'Starlight Celebration 2026: A Sleigh Ride to Remember',
    type: 'FF14',
    detail: 'Official seasonal event. Speak with Amh Garanjy in Old Gridania to start “Dashing through the Starlight” (level 15). Rewards include a mount, an outdoor furnishing and three furnishings; the Starlight supplier also sells items from past years. Runs 17 Dec, 8:00 GMT – 31 Dec, 14:59 GMT.'
  },
  {
    date: '2027-04-05',
    title: 'FFXIV Orchestra Concert: London',
    type: 'FF14',
    detail: 'Real-world concert on the Eorzean Symphony World Tour at Eventim Apollo, London. Tickets on sale 17 Dec, 10:00 GMT.'
  },
  {
    date: '2027-04-11',
    title: 'FFXIV Orchestra Concert: Paris',
    type: 'FF14',
    detail: 'Real-world afternoon concert on the Eorzean Symphony World Tour at Grand Rex, Paris. Tickets on sale 17 Dec, 10:00 CET.'
  },
  {
    date: '2027-07-11',
    title: 'FFXIV Orchestra Concert: Costa Mesa',
    type: 'FF14',
    detail: 'Real-world concert on the Eorzean Symphony World Tour at Segerstrom Hall, Costa Mesa. Tickets on sale 17 Dec, 10:00 PST.'
  },
  {
    date: '2027-02-19',
    endDate: '2027-02-23',
    title: 'FFXIV: Evercold Launch',
    type: 'FF14',
    detail: 'The Evercold expansion (Patch 8.0). Early access begins Friday 19 Feb 2027 at 9:00 GMT; full launch is Tuesday 23 Feb 2027.'
  },
  {
    date: '2026-09-18',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night'
  },
  {
    date: '2026-09-19',
    time: '20:00 ST',
    title: 'Reels & Riches',
    type: 'Treasure Maps',
    detail: 'International Talk Like a Pirate Day — ocean fishing and treasure maps. Bring at least 2 treasure maps, and complete the Ocean Fishing unlock quest beforehand. All fishing levels welcome!'
  },
  {
    date: '2026-09-20',
    time: '20:00 ST',
    title: 'Sunday Movie Night — Kimi no Na wa',
    type: 'Movie'
  },
  {
    date: '2026-09-23',
    time: '20:00 ST',
    title: 'Sprout Night',
    type: 'Raid',
    detail: 'A run through the content from our earlier FC events — for sprouts and anyone who missed it the first time around.'
  },
  {
    date: '2026-09-25',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night',
    detail: 'Jackbox / free game night.'
  },
  {
    date: '2026-09-27',
    time: '19:00 ST',
    title: 'Unholy Banana & Serinah Starweaver’s Wedding',
    type: 'Event'
  },
  {
    date: '2026-09-27',
    time: '20:00 ST',
    title: 'Sunday Movie Night — Nimona',
    type: 'Movie',
    detail: 'This week’s pick: Nimona (2023) — a knight framed for a crime he didn’t commit teams up with a shape-shifting outcast to clear his name and take down the kingdom that betrayed them both.'
  },
  {
    date: '2026-09-26',
    time: '20:00 ST',
    title: 'The Binding Coil of Bahamut',
    type: 'Raid'
  },
  {
    date: '2026-09-30',
    time: '20:00 ST',
    title: 'Treasure Maps',
    type: 'Treasure Maps'
  },
  {
    date: '2026-10-02',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night'
  },
  {
    date: '2026-10-03',
    time: '20:00 ST',
    title: 'From Mahjong to Minions: Gold Saucer Night',
    type: 'Event',
    detail: 'Join INIT for a relaxed evening of learning and playing together! Choose the games you’d like to explore: Triple Triad, Doman Mahjong, Lord of Verminion, or Chocobo Racing.'
  },
  {
    date: '2026-10-04',
    time: '20:00 ST',
    title: 'Sunday Movie Night — Weathering With You',
    type: 'Movie',
    detail: 'This week’s pick: Weathering With You (2019) — a runaway teen in Tokyo befriends a girl with the mysterious power to part the clouds, and the two turn her gift into a business as an unusually rainy summer pushes their world toward its breaking point.'
  },
  {
    date: '2026-10-16',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night'
  },
  {
    date: '2026-10-17',
    time: '20:00 ST',
    title: 'Hide and Seek in Gridania',
    type: 'Social'
  },
  {
    date: '2026-10-18',
    time: '19:00 ST',
    title: 'Finia Dei & Lime Bell’s Wedding',
    type: 'Event'
  },
  {
    date: '2026-10-14',
    time: '20:00 ST',
    title: 'Treasure Maps',
    type: 'Treasure Maps'
  },
  {
    date: '2026-10-23',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night'
  },
  {
    date: '2026-10-24',
    time: '20:00 ST',
    title: 'Alexander Raids',
    type: 'Raid'
  },
  {
    date: '2026-10-28',
    time: '20:00 ST',
    title: 'Treasure Maps',
    type: 'Treasure Maps'
  },
  {
    date: '2026-10-30',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night'
  },
  {
    date: '2026-10-31',
    title: '???',
    type: 'Event'
  },
  {
    date: '2026-11-07',
    time: '20:00 ST',
    title: 'Morbol Parade & Kugane Tower Speedrun',
    type: 'Event',
    image: 'assets/img/events/2026-11-07.jpg',
    detail: 'Dress up in your funniest Morbol-inspired outfit (green and purple are mandatory) and join the parade, then race through Kugane Tower for a chance to win 1 MILLION GILS! Open to everyone, even non-FC members!'
  },
  {
    date: '2026-11-11',
    time: '20:00 ST',
    title: 'Endwalker Treasure Hunt',
    type: 'Treasure Maps',
    detail: 'Grab your maps, gather your friends and embark on an Endwalker treasure hunt filled with riches and surprises!'
  },
  {
    date: '2026-11-14',
    time: '20:00 ST',
    title: 'Aurum Vale Speedrun Challenge',
    type: 'Raid',
    image: 'assets/img/events/2026-11-14.jpg',
    detail: 'Think you can conquer Aurum Vale faster than anyone else? Join our Morbol speedrun competition (rules will be dispensed by the officers before the event).'
  },
  {
    date: '2026-11-21',
    title: 'FATEs, Morbols & Hide and Seek',
    type: 'Event',
    detail: 'Farm FATEs in your funniest outfits, then get ready for a wild game of Morbol hide and seek!'
  },
  {
    date: '2026-11-25',
    time: '20:00 ST',
    title: 'Treasure Hunt',
    type: 'Treasure Maps',
    detail: 'Another treasure hunt awaits! Grab your maps and get ready for an evening of adventure, loot and unexpected surprises!'
  },
  {
    date: '2026-11-27',
    time: '22:00 ST',
    title: 'Wedding of Snow and Chonobaatar',
    type: 'Event',
    detail: 'Join us in celebrating the union of Snow and Chonobaatar \u2665'
  },
  {
    date: '2026-11-28',
    time: '20:00 ST',
    title: 'M.O.R.B.O.L. Scavenger Hunt & Glam Contest',
    type: 'Event',
    detail: 'Complete 6 mysterious objectives, collect the letters M.O.R.B.O.L., then show off your finest glam in a fabulous fashion showdown!'
  },
  {
    date: '2026-11-04',
    time: '20:00 ST',
    title: 'Sprout Night',
    type: 'Raid',
    content: 'Stormblood Extremes',
    mounts: ['sb-extremes'],
    detail: 'A run through the content from our earlier FC events — for sprouts and anyone who missed it the first time around.'
  },
  {
    date: '2026-11-06',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night'
  },
  {
    date: '2026-11-13',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night'
  },
  {
    date: '2026-11-20',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night'
  },
  {
    date: '2026-11-27',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night'
  },
  {
    date: '2026-12-04',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night'
  },
  {
    date: '2026-12-11',
    time: '20:00 ST',
    title: 'Friendslop Friday',
    type: 'Game Night'
  },
  {
    date: '2026-12-02',
    time: '20:00 ST',
    title: 'Duty Night',
    type: 'Raid',
    signups: false,
    detail: 'Our open night: tell us what you can play and what you want to play, and we queue up duties together. New players and old hands welcome.'
  },
  {
    date: '2026-12-09',
    time: '20:00 ST',
    title: 'Treasure Maps',
    type: 'Treasure Maps'
  },
  {
    date: '2026-12-23',
    time: '20:00 ST',
    title: 'Treasure Maps',
    type: 'Treasure Maps'
  },
  {
    date: '2026-12-05',
    time: '20:00 ST',
    title: 'Festive Mount Parade',
    type: 'Event',
    detail: 'Starlight season is here, and we’re riding out in style! 🌟 We gather in the big cities on foot, then ride out in one big line of festive mounts across the Coerthas Central Highlands. Bring your best holiday glam and your favourite mount. Prizes for the coolest, silliest and most festive.'
  },
  {
    date: '2026-12-12',
    time: '18:00 ST',
    title: 'Ceremony of Eternal Bonding: Fantine Duforte & Jeya Wue',
    type: 'Event',
    image: 'assets/img/events/2026-12-12-wedding.jpg',
    detail: 'Join us for the wedding of Fantine Duforte & Jeya Wue. “Two souls, one promise, an eternity together.” May the Twelve smile upon their union. Starts 18:00 (GMT+1), which is 18:00 server time.'
  },
  {
    date: '2026-12-12',
    time: '20:00 ST',
    title: 'A Christmas-y Movie Saturday',
    type: 'Movie',
    image: 'assets/img/events/2026-12-12-movie.jpg',
    detail: 'This week’s pick: Gremlins (1984) — a boy gets a cute, fuzzy Christmas present with three strict rules, and when they get broken his quiet small town turns into chaos. Grab your snacks!'
  },
  {
    date: '2026-12-16',
    time: '20:00 ST',
    title: 'FC Fight Night',
    type: 'Event',
    detail: 'A friendly FC fight night: PvP duels and Crystalline Conflict matches between FC members. May the best fighter win!'
  },
  {
    date: '2026-12-18',
    time: '20:00 ST',
    title: 'FC Crafting & Auction',
    type: 'Event',
    detail: 'Craft together as an FC, then bid in the auction of things in the prize chest.'
  },
  {
    date: '2026-12-19',
    title: 'Initiative 6-Month Anniversary',
    type: 'Event',
    detail: 'Initiative turns six months old! Join us for a celebration of half a year together.'
  },
];

/* --- What we do (home page cards) --------------------------------------- */
const ACTIVITIES = [
  {
    icon: 'sword',
    title: 'Raid Nights',
    text: 'Old-tier trials and raids like the Binding Coil of Bahamut, plus Duty Night runs of whatever the group fancies. No fixed static required.'
  },
  {
    icon: 'users',
    title: 'Social & Casual',
    text: 'Game nights like Friendslop Friday, Gold Saucer nights such as Reels & Riches, and a Sunday Movie Night most weeks.'
  },
  {
    icon: 'sprout',
    title: 'New Players',
    text: 'Duty Night is our open night: say what you can play and want to play, and we queue up duties together. Perfect if you are new or just missed something.'
  },
  {
    icon: 'house',
    title: 'FC Perks',
    text: 'A stocked FC chest, active buffs, a workshop, and a monthly FC Room Competition and FC Bingo to keep things interesting.'
  }
];

/* --- Duty Night content log --------------------------------------------
   Shown on the Events page under the calendar — a running list of what
   we've already covered on Duty Night, grouped by category. Add a new
   item to a category's list, or a whole new category, as we go.
-------------------------------------------------------------------------- */
const SPROUT_NIGHT_CONTENT = [
  {
    category: 'Extremes',
    items: ['A Realm Reborn', 'Heavensward', 'Stormblood']
  },
  {
    category: 'Deep Dungeons',
    items: ['Palace of the Dead']
  },
  {
    category: 'Raids',
    items: ['The Binding Coil of Bahamut', 'Alexander']
  }
];

/* --- Duty Night mounts --------------------------------------------------
   Which mounts can drop from the content we run. On the sign-up page people
   tick the ones they still need, and the roster counts them up.

   To use a set on a night, add  mounts: ['set-name']  to that Duty Night
   in EVENTS above, e.g.  mounts: ['hw-extremes']. You can list more than
   one set for a night: mounts: ['arr-extremes', 'hw-extremes'].

   On nights WITHOUT a mounts line, people instead pick what they'd like
   to run from SPROUT_NIGHT_CONTENT above, then tick the mounts they still
   need from that. `content: [category, item]` links a set to an entry in
   that list. Add a new entry there and it shows up as a choice; if a set
   here has the same [category, item], its mounts come with it.

   Checked against the FFXIV Online Wiki (Extreme Trial mounts list).
   `reward` is the mount you get for collecting the whole set (via a quest);
   it's shown as a hint, not something people tick.
-------------------------------------------------------------------------- */
const SPROUT_MOUNTS = {
  'arr-extremes': {
    label: 'A Realm Reborn Extremes',
    content: ['Extremes', 'A Realm Reborn'],
    mounts: [
      { name: 'Aithon',    from: 'The Bowl of Embers (Extreme), Ifrit' },
      { name: 'Xanthos',   from: 'The Howling Eye (Extreme), Garuda' },
      { name: 'Gullfaxi',  from: 'The Navel (Extreme), Titan' },
      { name: 'Enbarr',    from: 'The Whorleater (Extreme), Leviathan' },
      { name: 'Markab',    from: 'The Striking Tree (Extreme), Ramuh' },
      { name: 'Boreas',    from: 'The Akh Afah Amphitheatre (Extreme), Shiva' },
      { name: 'Nightmare', from: 'Rare drop in Bowl of Embers, Navel or Howling Eye (Extreme). Not needed for Kirin' }
    ],
    reward: { name: 'Kirin', how: 'Quest "A Legend for a Legend" after all six horses (Nightmare not needed)' }
  },

  'hw-extremes': {
    label: 'Heavensward Extremes',
    content: ['Extremes', 'Heavensward'],
    mounts: [
      { name: 'White Lanner',   from: 'The Limitless Blue (Extreme), Bismarck' },
      { name: 'Rose Lanner',    from: 'Thok ast Thok (Extreme), Ravana' },
      { name: 'Round Lanner',   from: "The Minstrel's Ballad: Thordan's Reign" },
      { name: 'Warring Lanner', from: 'Containment Bay S1T7 (Extreme), Sephirot' },
      { name: 'Dark Lanner',    from: "The Minstrel's Ballad: Nidhogg's Rage" },
      { name: 'Sophic Lanner',  from: 'Containment Bay P1T6 (Extreme), Sophia' },
      { name: 'Demonic Lanner', from: 'Containment Bay Z1T9 (Extreme), Zurvan' }
    ],
    reward: { name: 'Firebird', how: 'Quest "Fiery Wings, Fiery Hearts" after all seven lanners' }
  },

  'sb-extremes': {
    label: 'Stormblood Extremes',
    content: ['Extremes', 'Stormblood'],
    mounts: [
      { name: 'Reveling Kamuy',   from: 'The Pool of Tribute (Extreme), Susano' },
      { name: 'Blissful Kamuy',   from: 'Emanation (Extreme), Lakshmi' },
      { name: 'Legendary Kamuy',  from: "The Minstrel's Ballad: Shinryu's Domain" },
      { name: 'Auspicious Kamuy', from: 'The Jade Stoa (Extreme), Byakko' },
      { name: 'Lunar Kamuy',      from: "The Minstrel's Ballad: Tsukuyomi's Pain" },
      { name: 'Euphonious Kamuy', from: "Hells' Kier (Extreme), Suzaku" },
      { name: 'Hallowed Kamuy',   from: 'The Wreath of Snakes (Extreme), Seiryu' }
    ],
    reward: { name: 'Kamuy of the Nine Tails', how: 'Quest "A Lone Wolf No More" after all seven kamuy' }
  },

  'shb-extremes': {
    label: 'Shadowbringers Extremes',
    content: ['Extremes', 'Shadowbringers'],
    mounts: [
      { name: 'Fae Gwiber',      from: 'The Dancing Plague (Extreme), Titania' },
      { name: 'Innocent Gwiber', from: 'The Crown of the Immaculate (Extreme), Innocence' },
      { name: 'Shadow Gwiber',   from: "The Minstrel's Ballad: Hades's Elegy" },
      { name: 'Ruby Gwiber',     from: 'Cinder Drift (Extreme), Ruby Weapon' },
      { name: 'Gwiber of Light', from: 'The Seat of Sacrifice (Extreme), Warrior of Light' },
      { name: 'Emerald Gwiber',  from: 'Castrum Marinum (Extreme), Emerald Weapon' },
      { name: 'Diamond Gwiber',  from: 'The Cloud Deck (Extreme), Diamond Weapon' }
    ],
    reward: { name: 'Landerwaffe', how: 'Quest "The Dragon Made" after all seven gwibers' }
  },

  'ew-extremes': {
    label: 'Endwalker Extremes',
    content: ['Extremes', 'Endwalker'],
    mounts: [
      { name: 'Lynx of Eternal Darkness', from: "The Minstrel's Ballad: Zodiark's Fall" },
      { name: 'Lynx of Divine Light',     from: "The Minstrel's Ballad: Hydaelyn's Call" },
      { name: 'Bluefeather Lynx',         from: "The Minstrel's Ballad: Endsinger's Aria" },
      { name: 'Lynx of Imperious Wind',   from: "Storm's Crown (Extreme), Barbariccia" },
      { name: 'Lynx of Righteous Fire',   from: 'Mount Ordeals (Extreme), Rubicante' },
      { name: 'Lynx of Fallen Shadow',    from: 'The Voidcast Dais (Extreme), Golbez' },
      { name: 'Lynx of Abyssal Grief',    from: 'The Abyssal Fracture (Extreme), Zeromus' }
    ],
    reward: { name: 'Apocryphal Bahamut', how: 'Quest "Wings of Hope" after all seven lynxes' }
  },

  'dt-extremes': {
    label: 'Dawntrail Extremes',
    content: ['Extremes', 'Dawntrail'],
    mounts: [
      { name: 'Wings of Ruin',           from: 'Worqor Lar Dor (Extreme), Valigarmanda' },
      { name: 'Wings of Resolve',        from: 'Everkeep (Extreme), Zoraal Ja' },
      { name: 'Wings of Eternity',       from: "The Minstrel's Ballad: Sphene's Burden" },
      { name: 'Wings of the Knighthood', from: 'Recollection (Extreme)' },
      { name: 'Wings of Death',          from: "The Minstrel's Ballad: Necron's Embrace" },
      { name: 'Wings of Mist',           from: 'Hell on Rails (Extreme)' },
      { name: 'Wings of Nihility',       from: 'The Unmaking (Extreme)' }
    ],
    reward: { name: 'Wings of Legacy', how: 'Quest "The Wing Spirit Cometh" after all seven wings' }
  },

  'palace-of-the-dead': {
    label: 'Palace of the Dead',
    content: ['Deep Dungeons', 'Palace of the Dead'],
    mounts: [
      { name: 'Black Pegasus',     from: 'Rare: Night Pegasus Whistle from Gold-trimmed Sacks, floors 151–200' },
      { name: 'Disembodied Head',  from: '10 Gelmorran Potsherds, traded with E-Una-Kotor at Quarrymill' }
    ]
  },

  'alexander-savage': {
    label: 'Alexander (Savage)',
    content: ['Raids', 'Alexander'],
    note: 'Only drop in Savage',
    mounts: [
      { name: 'Gobwalker',  from: 'Alexander - The Burden of the Father (Savage), A4S. 1 per clear, roll for it' },
      { name: 'Arrhidaeus', from: 'Alexander - The Soul of the Creator (Savage), A12S. 1 per clear, roll for it' }
    ]
  }
  // No mounts drop in The Binding Coil of Bahamut or in normal-mode Alexander.
};

/* --- Advent calendar (advent.html) ---------------------------------------
   One door per day. Edit the titles and text here — the page builds itself.
     day     the day of the month (1–24)
     kind    'daily'  = a daily surprise (gift icon)
             'event'  = a live FC event (star icon)
             'finale' = the Christmas finale (crown icon)
     emoji   shown next to the title once the door is opened
     extras  (optional) more things on the same day — a list of { emoji, title, text }
     empty   (optional) true = nothing planned yet — the door still shows, but opens to a
             "still being wrapped" note. Replace the line with a real one when it's decided.
   openThrough a number N = doors 1 to N can be opened right now even before their date
               (handy for testing); leave it out or use 0 to follow the dates only.
   lockByDate  true = each door only opens on its own date; false = every door
               opens on click, any time.
-------------------------------------------------------------------------- */
const ADVENT = {
  year: 2026,
  month: 12,
  lockByDate: true,    // true = doors unlock on their own date; false = every door opens on click
  openThrough: 0,      // doors 1 to this number are open early, whatever the date (0 = doors only open on their own date; 24 = everything open, for testing)
  remember: true,      // true = opened doors are remembered in the visitor's browser; false = doors close again on refresh (for testing)
  rememberDays: 30,    // forget opened doors after this many days without visiting (the timer restarts on every visit)
  days: [
    { day: 1,  kind: 'daily',  emoji: '🎄', title: 'Starlight Welcome & Secret Santa', text: 'Holiday greeting and festive FC announcement, plus Secret Santa: sign up and receive your gift exchange assignment.' },
    { day: 2,  kind: 'event',  emoji: '⚔️', title: 'Duty Night',               text: 'Our open night: tell us what you can play and what you want to play, and we queue up duties together.' },
    { day: 3,  kind: 'daily',  emoji: '🎁', title: 'Mystery Gift',             text: 'Chance to win a random minion, dye, or small prize.' },
    { day: 4,  kind: 'daily',  emoji: '📸', title: 'Screenshot Hunt',          text: 'Guess an Eorzean location from a screenshot.' },
    { day: 5,  kind: 'event',  emoji: '🏇', title: 'Festive Mount Parade',     text: 'Starlight season is here, and we’re riding out in style! 🌟 We gather in the big cities on foot, then ride out in one big line of festive mounts across the Coerthas Central Highlands. Bring your best holiday glam and your favourite mount. Prizes for the coolest, silliest and most festive.' },
    { day: 6,  kind: 'daily',  emoji: '🟩', title: 'Discord Wordle',          text: 'Do the Wordle in Discord for a chance to win 100K gil.' },
    { day: 7,  kind: 'daily',  emoji: '🎲', title: 'Minion Roll',              text: 'Any officer or higher can start a /roll — and the winner wins a minion!' },
    { day: 8,  kind: 'daily',  emoji: '🎼', title: 'Orchestrion Pick',        text: 'Share the FFXIV track that puts you in the holiday mood.' },
    { day: 9,  kind: 'event',  emoji: '🗺️', title: 'Treasure Maps',            text: 'Group treasure maps, portals, and loot!' },
    { day: 10, kind: 'daily',  emoji: '🧣', title: 'Cozy Corner',             text: 'Screenshot the coziest spot you can find in Eorzea or at your house.' },
    { day: 11, kind: 'daily',  emoji: '⚔️', title: 'One-Class Dungeon',       text: 'Clear a dungeon with everyone on the same class.' },
    { day: 12, kind: 'event',  emoji: '🍿', title: 'Movie Night',             text: 'A Christmas-y Movie Saturday: we’re watching Gremlins (1984). Grab your snacks!' },
    { day: 13, kind: 'daily',  emoji: '🐾', title: 'Festive Pets',            text: 'Post a Christmas picture of your pets.' },
    { day: 14, kind: 'daily',  emoji: '🎲', title: 'Minion Roll',              text: 'Any officer or higher can start a /roll — and the winner wins a minion!' },
    { day: 15, kind: 'daily',  emoji: '☁️', title: 'Cloud Gazing',            text: 'Take a photo of a real cloud and ask everyone what they see in it.' },
    { day: 16, kind: 'event',  emoji: '🥊', title: 'FC Fight Night',           text: 'A friendly FC fight night — PvP duels and Crystalline Conflict matches between FC members. May the best fighter win!' },
    { day: 17, kind: 'daily',  emoji: '🐻‍❄️', title: 'Polar Bear Swim',        text: 'Take a dip in the chilliest waters of Eorzea and share a screenshot of your polar bear swim.' },
    { day: 18, kind: 'event',  emoji: '🔨', title: 'FC Crafting & Auction',    text: 'Craft together as an FC, then bid in the auction of things in the prize chest.' },
    { day: 19, kind: 'event',  emoji: '🎂', title: 'Initiative 6-Month Anniversary', text: 'Initiative turns six months old! Join us for a celebration of half a year together.',
      extras: [
        { emoji: '🐥', title: 'Gold Saucer Challenge',     text: 'Chocobo racing, Triple Triad or any mini-game — share your best result.' },
        { emoji: '📷', title: 'FC Memories',               text: 'Share your favorite FC screenshot or memory from this year.' },
        { emoji: '🤶', title: 'Christmas Group Pic',       text: 'Get together with at least 3 FC members for a festive group picture and share it in the Discord.' }
      ] },
    { day: 20, kind: 'daily',  emoji: '🧙', title: 'Try Something New',       text: 'Play a job or role you rarely touch today and share how it went.' },
    { day: 21, kind: 'daily',  emoji: '💌', title: 'Thank You Note',          text: 'Thank an FC member who helped you out this year.' },
    { day: 22, kind: 'daily',  emoji: '🎯', title: 'Goal for 2027',           text: 'Share one FFXIV goal you want to reach next year.' },
    { day: 23, kind: 'event',  emoji: '🗺️', title: 'Treasure Maps',            text: 'Group treasure maps, portals, and loot!' },
    { day: 24, kind: 'finale',  emoji: '🎄', title: 'Christmas Eve Wishes',    text: 'Leave a Christmas Eve message for the FC and read everyone else’s.' }
  ]
};

/* --- Seasonal theme (site-wide) -----------------------------------------
   When `enabled` is true, every page except the Advent page wears the
   "Morbol Month" look between `from` and `to` (inclusive, YYYY-MM-DD), then
   goes back to normal by itself. Currently switched off.
-------------------------------------------------------------------------- */
const EVENTS_THEME = {
  enabled: false,   // true = the green Morbol look shows from..to
  name: 'morbol',
  from: '2026-11-01',
  to:   '2026-11-30',
  label: 'Morbol Month',
  kicker: 'Heads up: the whole FC is Morbol-ized this month. Expect vines, spores and a faint, lingering smell.',
  calendarTitle: 'The Morbol calendar'
};

/* --- Christmas theme (site-wide) -----------------------------------------
   While `enabled` is true, every page except the Advent page (which has its
   own look) dresses up for Starlight between `from` and `to` (inclusive,
   YYYY-MM-DD): pine-green and crimson colours, falling snow and blinking
   string lights. For now the window is wide so it can be tested; narrow it
   (e.g. from: '2026-12-01', to: '2026-12-31') when it should only show in
   December. The Morbol theme (above) wins if both are on.
-------------------------------------------------------------------------- */
const CHRISTMAS_THEME = {
  enabled: true,    // true = the Christmas look shows from..to
  name: 'christmas',
  from: '2026-11-01',
  to:   '2027-01-06',
  label: 'Starlight Season',
  calendarTitle: 'The Starlight calendar'
};

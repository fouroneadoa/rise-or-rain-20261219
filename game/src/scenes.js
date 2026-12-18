// The four screenshot scenes: one run, monotone numbers, every headline
// equation equal to its panel equal to its card. audit.mjs checks the strings.

export const LAYOUT = {
  W: 1280, H: 800, pad: 24,
  hero: { x: 56, y: 118, w: 716, h: 330 },          // envelope: 716/1280 = 55.9% wide
  personH: 168,                                      // Mai: 168/800 = 21% of frame height
  intent: { x: 820, y: 252, w: 436, h: 92, textPad: 18 },
  stormHand: { x: 820, y: 356, cardW: 140, cardH: 138, gap: 8 },
  deckIcon: { x: 24, y: 16, w: 210, h: 34 },        // deck/discard live in the top bar
  gallery: { x: 24, y: 196, cols: 8, rows: 6, cellW: 108, cellH: 72, gap: 6 },
  footerY: 772,                                      // 28px above the bottom edge
};

const card = (name, suit, type, value, cost, note) => ({ name, suit, type, value, cost, note });

export const COVER = {
  gate: 17, altitude: 63, altitudeMax: 100, strain: 14, strainMax: 20, thread: 2, threadMax: 3,
  deck: 18, handCount: 5, discard: 7, turn: 19,
  headline: 'PATCH 16 − STRAIN 14 = +2 SPARE',
  intent: 'MOTHER STORM TEARS THE DAWN GORE: Strain 14 → 18 if you burn. READS YOU: you burned twice, so she aims at the gore you left.',
  speech: '“Patch her, Mai — or ride the storm home.” — Bà Tu',
  tearLabel: 'STRAIN 14', arrowLabel: '+16 COVERS 14',
  lanes: [
    { name: 'DAWN GORE', law: 'patch +2 spare', you: 7, storm: 5 },
    { name: 'RIVER GORE', law: 'burn +3 Altitude', you: 6, storm: 6 },
    { name: 'MARKET GORE', law: 'vent bank +5', you: 8, storm: 4 },
  ],
  stormHand: [
    card('Gust Tear', 'Wax', 'TEAR', 4, 0, 'Strain +4'),
    card('Cold Rain', 'Canvas', 'RAIN', 3, 0, 'Altitude −3'),
    card('Crosswind', 'Rope', 'PUSH', 2, 0, 'aim: Dawn'),
  ],
  hand: [
    card('Ember Sail', 'Brass', 'BURN', 11, 1, '+11 Altitude'),
    card('Dawn Canvas', 'Canvas', 'PATCH', 16, 2, '12+4 COUNTER'),
    card('Rope Splice', 'Rope', 'PATCH', 9, 1, 'patch 9'),
    card('Brass Valve', 'Brass', 'VENT', 5, 0, 'bank +5'),
    card('Waxed Silk', 'Wax', 'PATCH', 13, 2, 'patch 13'),
  ],
  panel: [
    { key: '1', name: 'BURN', line: 'Ember Sail 11 + River 3: Altitude 63 → 77', line2: 'Strain 14 → 18 · Thread 2', usable: true },
    { key: '2', name: 'PATCH', line: 'Dawn Canvas 16: Strain 14 → 0, spare +2', line2: 'Altitude 63 → 65 · Thread 2 → 0', usable: true },
    { key: '3', name: 'VENT', line: 'Bank 63 + Market 5 = 68, leg ends safe', line2: 'Strain stays 14 · Thread 2', usable: true },
  ],
};

export const GALLERY = {
  gate: 17, altitude: 63, strain: 14, thread: 2, deck: 18, handCount: 5, discard: 7,
  equation: '48 KINDS × 20 WEATHERS = 960 CARDS',
  nextGates: [
    { name: '18 · Anchor Gate', price: 'vent bank +8', cost: 'Thread 1' },
    { name: '19 · Choir Gate', price: 'combo +5', cost: 'Burn card' },
    { name: '20 · Quilt Gate', price: 'patch +5', cost: 'Thread 2' },
  ],
};

export const BOSS = {
  gate: 24, altitude: 88, altitudeMax: 100, strain: 18, strainMax: 20, thread: 1, threadMax: 3,
  deck: 18, handCount: 5, discard: 7, turn: 31, phase: 2,
  headline: 'STRAIN 18 + 4 = 22 OVER 20: SHE RIPS',
  intent: 'MOTHER STORM, PHASE 2: she tears the Dawn Gore again. READS YOU: you patched last turn, so she aims where your needle is not.',
  speech: '“One stitch, Mai. Make it the golden one.” — Bà Tu',
  tearLabel: 'STRAIN 18', arrowLabel: '+20 COVERS 18',
  lanes: [
    { name: 'DAWN GORE', law: 'patch +2 spare', you: 11, storm: 10 },
    { name: 'RIVER GORE', law: 'burn +3 Altitude', you: 9, storm: 8 },
    { name: 'MARKET GORE', law: 'vent bank +5', you: 12, storm: 7 },
  ],
  stormHand: [
    card('Mother Tear', 'Wax', 'TEAR', 4, 0, 'Strain +4'),
    card('Hail Psalm', 'Brass', 'RAIN', 5, 0, 'Altitude −5'),
    card('Sky Hook', 'Rope', 'PUSH', 3, 0, 'aim: Dawn'),
  ],
  hand: [
    card('Tailwind Waltz', 'Canvas', 'BURN', 12, 1, '+12 Altitude'),
    card('Mothers Thimble', 'Wax', 'PATCH', 20, 1, 'patch 20'),
    card('Rope Splice', 'Rope', 'PATCH', 9, 1, 'patch 9'),
    card('Brass Valve', 'Brass', 'VENT', 5, 0, 'bank +5'),
    card('Thermal Draft', 'Canvas', 'BURN', 8, 0, '+8 Altitude'),
  ],
  panel: [
    { key: '1', name: 'BURN', line: 'Tailwind Waltz 12: Altitude 88 → 100', line2: 'but Strain 18 → 22: she rips first', usable: true },
    { key: '2', name: 'PATCH', line: 'Mothers Thimble 20: Strain 18 → 0, spare +2', line2: 'Altitude 88 → 90 · Thread 1 → 0', usable: true },
    { key: '3', name: 'VENT', line: 'Bank 88 + Market 5 = 93, leg ends safe', line2: 'Strain stays 18 · Thread 1', usable: true },
  ],
  lossInset: { title: 'ENVELOPE TORN', line: 'Strain 22 over 20: you lose 22,', line2: 'the balloon rains down.', line3: 'ENTER: retry the gate' },
};

export const TROPHY = {
  gate: 24, altitude: 100, strain: 0, thread: 1, deck: 18, handCount: 5, discard: 7,
  headline: 'THROUGH THE MOTHER GATE: 463',
  ledger: [
    ['Sky-gates', '24 × 10', 240],
    ['Altitude banked', '100', 100],
    ['Keepsakes kept', '6 × 8', 48],
    ['No-rip bonus', '75', 75],
  ],
  ledgerTotal: 463,
  equation: '240 + 100 + 48 + 75 = 463',
  stats: [
    ['Turns', '31'], ['Cards played', '47'], ['Biggest patch', '20'],
    ['Closest strain', '18 / 20'], ['Deck · Hand · Discard', '18 · 5 · 7 = 30'],
  ],
  speech: '“We rose, Bà. The rain can wait.” — Mai',
};

export const SCENES = { cover: COVER, gallery: GALLERY, boss: BOSS, trophy: TROPHY };

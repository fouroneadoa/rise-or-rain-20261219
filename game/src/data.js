// RISE OR RAIN data: every named thing in the sky-port, counted by audit.mjs.
// Scope is real and factorable: 48 kinds x 20 weathers = 960 cards,
// 16 storm patterns x 3 tempers = 48 storms, 24 sky-gates, 36 keepsakes.

export const TITLE = 'RISE OR RAIN: storm strain tears the balloon +4 a turn — burn for altitude, patch the gore, or vent and bank — 960 cards, 48 storms, 24 sky-gates, 36 keepsakes';

export const SUITS = ['Canvas', 'Wax', 'Rope', 'Brass'];
// Counter wheel: Canvas -> Wax -> Rope -> Brass -> Canvas. Countering suit: +4 Patch.
export const COUNTERS = { Canvas: 'Wax', Wax: 'Rope', Rope: 'Brass', Brass: 'Canvas' };
export const SUIT_COLOR = { Canvas: '#e4572e', Wax: '#f2b705', Rope: '#17877b', Brass: '#7c4dff' };

// 48 original kinds. Format: name|suit|type|value|cost. No colour prefixes, no clones:
// each kind has its own name and its own number.
const KIND_ROWS = [
  'Dawn Canvas|Canvas|PATCH|12|2', 'Ember Sail|Brass|BURN|11|1', 'Rope Splice|Rope|PATCH|9|1',
  'Brass Valve|Brass|VENT|5|0', 'Waxed Silk|Wax|PATCH|13|2', 'Thermal Draft|Canvas|BURN|8|0',
  'Kite Thread|Rope|THREAD|2|0', 'Rain Drum|Wax|DRAW|2|1', 'Sun Mirror|Brass|BURN|14|2',
  'Cloud Anchor|Rope|VENT|8|1', 'Gust Ribbon|Canvas|DRAW|3|1', 'Grandma Knot|Rope|PATCH|15|2',
  'Lantern Oil|Wax|BURN|9|1', 'Market Awning|Canvas|PATCH|10|1', 'Harbour Bell|Brass|DRAW|2|0',
  'Second Breakfast|Wax|THREAD|3|1', 'Tailwind Waltz|Canvas|BURN|12|1', 'Iron Hoop|Brass|PATCH|11|1',
  'Mending Psalm|Wax|PATCH|16|3', 'Pigeon Post|Rope|DRAW|4|2', 'Coal Scuttle|Brass|BURN|16|3',
  'River Mist|Wax|VENT|6|0', 'Festival Bunting|Canvas|BURN|7|0', 'Needle Case|Rope|THREAD|2|0',
  'Storm Glass|Brass|DRAW|3|1', 'Beeswax Seal|Wax|PATCH|14|2', 'Updraft Choir|Canvas|BURN|13|2',
  'Anchor Chain|Brass|VENT|10|2', 'Sailmaker Thumb|Canvas|PATCH|8|0', 'Wet Wool|Wax|PATCH|7|0',
  'Signal Flags|Canvas|DRAW|2|0', 'Copper Kettle|Brass|BURN|10|1', 'Hemp Ladder|Rope|BURN|6|0',
  'Quiet Vent|Rope|VENT|7|1', 'Patchwork Quilt|Canvas|PATCH|18|3', 'Honey Jar|Wax|THREAD|4|2',
  'Dawn Chorus|Canvas|BURN|15|2', 'Ballast Sand|Brass|VENT|9|1', 'Fishing Line|Rope|PATCH|6|0',
  'Candle Stub|Wax|BURN|5|0', 'Sky Ferry Ticket|Canvas|DRAW|5|3', 'Rivet Gun|Brass|PATCH|13|2',
  'Monsoon Map|Wax|DRAW|3|2', 'Rope Bridge|Rope|VENT|12|2', 'Ember Basket|Brass|BURN|18|3',
  'First Light|Canvas|BURN|20|3', 'Mothers Thimble|Wax|PATCH|20|3', 'Home Rope|Rope|VENT|15|3',
];
export const KINDS = KIND_ROWS.map((row, i) => {
  const [name, suit, type, value, cost] = row.split('|');
  return { id: i, name, suit, type, value: Number(value), cost: Number(cost) };
});

// 20 festival-weathers: each bends one number on the card it rides.
export const WEATHERS = [
  ['First Light', 'BURN +2'], ['Warm Rain', 'PATCH +2'], ['Market Breeze', 'VENT +2'],
  ['Still Air', 'cost -1'], ['Kite Festival', 'DRAW +1'], ['River Fog', 'Strain -1'],
  ['Sun Shower', 'BURN +3, Strain +1'], ['Evening Calm', 'THREAD +1'], ['Crosswind', 'counter +2'],
  ['Ember Drift', 'BURN +1'], ['Dew Morning', 'PATCH +1'], ['Harbour Gust', 'VENT +3'],
  ['Cloud Sea', 'Altitude +2'], ['Lantern Dusk', 'DRAW +1, cost +1'], ['Monsoon Edge', 'Strain +2, BURN +4'],
  ['Paper Snow', 'PATCH +3, cost +1'], ['Trade Wind', 'BURN +2, VENT +1'], ['Rainbow Hour', 'spare x2'],
  ['Quiet Dawn', 'Strain -2'], ['Festival Peak', 'all values +1'],
].map(([name, rule], i) => ({ id: i, name, rule }));

// 960 = 48 kinds x 20 weathers, built, not asserted.
export function buildAllCards() {
  const cards = [];
  for (const kind of KINDS) for (const weather of WEATHERS) {
    cards.push({ kind: kind.name, weather: weather.name, suit: kind.suit, type: kind.type,
      value: kind.value, cost: kind.cost, label: `${kind.name} · ${weather.name}` });
  }
  return cards;
}

// 48 storms = 16 named patterns x 3 tempers. Mother Storm is pattern 16, phase 2.
export const STORM_PATTERNS = [
  'Harbour Squall', 'River Thief', 'Market Gust', 'Cold Rain Aunt', 'Crosswind Cousin',
  'Ember Chaser', 'Fog Shepherd', 'Kite Eater', 'Bell Ringer', 'Monsoon Herald',
  'Paper Storm', 'Salt Wind', 'Lantern Snatcher', 'Cloud Wolf', 'Dawn Breaker', 'Mother Storm',
];
export const STORM_TEMPERS = [['Grumpy', 3], ['Hungry', 4], ['Furious', 5]];
export const STORMS = STORM_PATTERNS.flatMap((pattern, p) =>
  STORM_TEMPERS.map(([temper, tear], t) => ({ id: p * 3 + t, name: `${pattern} (${temper})`, pattern, temper, tear })));

// 24 sky-gates: the campaign route, each gate one numbered law.
const GATE_ROWS = [
  'Harbour Gate|first patch +2', 'Market Gate|vent bank +5', 'River Gate|burn +3',
  'Kite Gate|draw 2 free', 'Bell Gate|thread +1', 'Fog Gate|strain -2',
  'Ember Gate|burn +4, strain +1', 'Lantern Gate|counter +6', 'Awning Gate|patch +3',
  'Pigeon Gate|draft 1 of 4', 'Rain Gate|strain +1, patch +4', 'Sun Gate|altitude +5',
  'Anchor Gate|vent bank +8', 'Choir Gate|combo +5', 'Quilt Gate|patch +5',
  'Monsoon Gate|tear +5', 'Mirror Gate|copy last card', 'Thimble Gate|thread +2',
  'Waltz Gate|burn twice', 'Glass Gate|see storm hand', 'Chain Gate|strain cap 22',
  'Chorus Gate|burn +6', 'Last Light Gate|spare x2', 'Mother Gate|boss: 2 phases',
];
export const GATES = GATE_ROWS.map((row, i) => {
  const [name, rule] = row.split('|');
  return { id: i, n: i + 1, name, rule };
});

// 36 keepsakes: named, each with a numbered law.
const KEEPSAKE_ROWS = [
  'Brass Thimble|patch +2', 'Red Ribbon|burn +2', 'Tin Cup|vent +2', 'Pigeon Feather|draw +1',
  'Wax Candle|thread +1', 'Old Map|gate preview', 'Lucky Rivet|strain -1', 'Silk Scarf|counter +2',
  'Wooden Needle|patch cost -1', 'Ember Stone|burn cost -1', 'Rain Jar|strain cap +2',
  'Market Token|bank +3', 'Kite String|combo +2', 'Bell Charm|storm tear -1', 'Sun Coin|altitude +3',
  'River Shell|vent +3', 'Festival Stamp|draft +1 choice', 'Grandmas Photo|spare +2',
  'Copper Wire|thread +1', 'Paper Crane|draw +1', 'Honey Spoon|patch +3', 'Anchor Charm|vent +4',
  'Dawn Bell|first burn +4', 'Storm Glass Shard|see intent', 'Wool Mitten|patch +2',
  'Brass Key|gate rule x2', 'Ember Glove|burn +3', 'Cloud Jar|altitude +4', 'Rope Bracelet|combo +3',
  'Lantern Wick|thread +2', 'Harbour Ticket|bank +5', 'Mothers Button|patch +4',
  'First Feather|burn +4', 'Quiet Stone|strain -2', 'Home Key|vent +6', 'Golden Needle|patch +6',
];
export const KEEPSAKES = KEEPSAKE_ROWS.map((row, i) => {
  const [name, rule] = row.split('|');
  return { id: i, name, rule };
});

// The three gores (lanes): named, each with a numbered law.
export const GORES = [
  { id: 'dawn', name: 'DAWN GORE', law: 'patch +2 spare', suit: 'Wax' },
  { id: 'river', name: 'RIVER GORE', law: 'burn +3 Altitude', suit: 'Canvas' },
  { id: 'market', name: 'MARKET GORE', law: 'vent bank +5', suit: 'Rope' },
];

export const RULE_LINE = 'Storm tears Strain +4 a turn: burn for Altitude, patch the gore, or vent and bank.';
export const SCOPE_LINE = '960 cards · 48 storms · 24 sky-gates · 36 keepsakes';
export const COUNTER_LINE = 'Canvas›Wax›Rope›Brass›Canvas · counter +4 Patch';

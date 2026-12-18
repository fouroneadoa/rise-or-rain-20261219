// RISE OR RAIN engine: pure rules, no DOM. One mechanism, one law:
// the Storm tears Strain +4 onto a named gore every turn; you BURN for
// Altitude, PATCH the gore with Thread, or VENT and bank. Strain 20 rips.
import { KINDS, WEATHERS, GORES, COUNTERS, GATES, KEEPSAKES } from './data.js';

export function makeRng(seed) { // deterministic mulberry32
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function buildRunDeck(rng, size = 30) {
  const pool = [];
  for (const kind of KINDS) for (const weather of WEATHERS) pool.push({ ...kind, weather: weather.name });
  return shuffle(rng, pool).slice(0, size);
}

export function newRun(seed = 20261219) {
  const rng = makeRng(seed);
  const deck = buildRunDeck(rng);
  return {
    seed, rngState: seed, turn: 1, gate: 1, altitude: 35, strain: 0, thread: 3,
    deck: deck.slice(5), hand: deck.slice(0, 5), discard: [], banked: 0,
    lanes: GORES.map(g => ({ ...g, you: 0, storm: 0 })),
    history: [], lastAction: null, thermalArmed: false, keepsakes: [],
    stormSuit: 'Wax', aimGore: 'dawn', phase: 1, over: null, log: ['Dawn. The Mother Storm is coming.'],
    biggestPatch: 0, closestStrain: 0, cardsPlayed: 0,
  };
}

// Storm AI reads you: burn twice and she aims at the gore you left;
// patch twice and she switches suit so your counter stops working.
export function stormReadsYou(state) {
  const last = state.history.slice(-2);
  if (last.length === 2 && last.every(a => a === 'BURN')) {
    state.aimGore = state.lanes.reduce((a, b) => (a.you <= b.you ? a : b)).id;
    return `you burned twice, so she aims at the ${state.aimGore} gore you left`;
  }
  if (last.length === 2 && last.every(a => a === 'PATCH')) {
    state.stormSuit = COUNTERS[state.stormSuit];
    return `you patched twice, so she changes suit to ${state.stormSuit}`;
  }
  return 'she watches your needle hand';
}

export function patchPower(state, card) {
  const counter = COUNTERS[card.suit] === state.stormSuit ? 4 : 0;
  return { base: card.value, counter, total: card.value + counter };
}

function drawUp(state, rng) {
  while (state.hand.length < 5) {
    if (!state.deck.length) { state.deck = shuffle(rng, state.discard); state.discard = []; }
    if (!state.deck.length) break;
    state.hand.push(state.deck.pop());
  }
}

function endTurn(state, rng) {
  state.turn++;
  state.closestStrain = Math.max(state.closestStrain, state.strain);
  if (state.strain >= 20) { state.over = 'rip'; state.log.push(`Strain ${state.strain} over 20: envelope torn, you lose ${state.strain}.`); return; }
  if (state.altitude >= 100) {
    if (state.gate >= 24) { state.over = 'win'; state.log.push('Through the Mother Gate at Altitude 100.'); }
    else { state.gate++; state.altitude = 35; state.draft = draftChoices(state, rng);
      state.log.push(`Sky-Gate ${state.gate - 1} cleared. Draft 1 of 3.`); }
    return;
  }
  if (state.altitude <= 0) { state.over = 'fall'; state.log.push('Altitude 0: the balloon rains down.'); return; }
  if (state.gate === 24 && state.altitude >= 80) state.phase = 2; // Mother Storm phase 2
  drawUp(state, rng);
}

// Play one card as BURN, PATCH or VENT. The priced panel is the whole game.
export function playCard(state, handIndex, action, rng) {
  const card = state.hand[handIndex];
  if (!card || state.over) return { ok: false, why: 'no card' };
  if (action === 'PATCH' && state.thread < card.cost) return { ok: false, why: 'not enough Thread' };
  state.hand.splice(handIndex, 1); state.discard.push(card); state.cardsPlayed++;
  const lane = state.lanes.find(l => l.id === state.aimGore) || state.lanes[0];
  let note = '';
  if (action === 'BURN') {
    const river = 3, combo = state.thermalArmed ? 3 : 0; // thermal lift: patch, then burn +3
    const gain = card.value + river + combo;
    state.altitude += gain; state.strain += 4; lane.storm += 1;
    state.thermalArmed = false;
    note = `BURN ${card.name} ${card.value} + River ${river}${combo ? ' + thermal 3' : ''}: Altitude +${gain}, Strain +4`;
  } else if (action === 'PATCH') {
    const p = patchPower(state, card);
    state.thread -= card.cost;
    const spare = Math.max(0, p.total - state.strain);
    state.strain = Math.max(0, state.strain - p.total);
    state.altitude += spare + 2; // Dawn gore law: patch +2 spare
    state.biggestPatch = Math.max(state.biggestPatch, p.total);
    state.thermalArmed = true; lane.you += 1;
    note = `PATCH ${card.name} ${p.base}${p.counter ? '+4 counter' : ''}=${p.total}: Strain cleared, spare +${spare + 2}`;
  } else { // VENT: bank Altitude + Market 5, leg ends safe, next gate starts fresh
    const bank = state.altitude + 5;
    state.banked += bank; state.strain = Math.max(0, state.strain - 6);
    state.altitude = 35; state.thread = Math.min(3, state.thread + 1);
    if (state.gate < 24) state.gate++;
    note = `VENT: bank ${bank} (Altitude + Market 5), Strain eases, Gate ${state.gate}`;
  }
  state.history.push(action); state.lastAction = action;
  const read = stormReadsYou(state);
  state.log.push(`${note}. Storm: ${read}.`);
  endTurn(state, rng);
  return { ok: true, note };
}

export function draftChoices(state, rng) {
  const kinds = shuffle(rng, KINDS).slice(0, 3);
  return kinds.map(k => ({ ...k, weather: WEATHERS[Math.floor(rng() * 20)].name }));
}

export function takeDraft(state, index) {
  if (!state.draft || !state.draft[index]) return false;
  state.deck.push(state.draft[index]); state.draft = null;
  if (state.gate % 4 === 0) { // a keepsake every 4 gates, numbered law and all
    const k = KEEPSAKES[(state.gate * 7) % KEEPSAKES.length];
    state.keepsakes.push(k); state.log.push(`Keepsake kept: ${k.name} (${k.rule}).`);
  }
  state.log.push(`Drafted into the deck. Gate ${state.gate}: ${GATES[state.gate - 1].name}.`);
  return true;
}

export function serializeRun(state) {
  const { deck, hand, discard, ...rest } = state;
  return JSON.stringify({ ...rest, deck: deck.length, hand: hand.length, discard: discard.length });
}

// Bots for the audit: greedy patches danger and burns safe; reckless only burns.
export function simulateBot(seed, policy) {
  const rng = makeRng(seed * 31 + 7);
  const state = newRun(seed);
  let guard = 0;
  while (!state.over && guard++ < 400) {
    if (state.draft) { takeDraft(state, 0); continue; }
    if (!state.hand.length) { drawUp(state, rng); if (!state.hand.length) break; }
    let idx = 0, action = 'BURN';
    if (policy === 'reckless') {
      idx = state.hand.reduce((b, c, i) => (c.value > state.hand[b].value ? i : b), 0);
      action = 'BURN';
    } else if (state.strain >= 12) {
      const patches = state.hand.map((c, i) => [c, i]).filter(([c]) => c.type === 'PATCH' && state.thread >= c.cost);
      if (patches.length) { idx = patches.sort((a, b) => b[0].value - a[0].value)[0][1]; action = 'PATCH'; }
      else { idx = 0; action = 'VENT'; }
    } else {
      const burns = state.hand.map((c, i) => [c, i]).filter(([c]) => c.type === 'BURN');
      if (burns.length) { idx = burns.sort((a, b) => b[0].value - a[0].value)[0][1]; action = 'BURN'; }
      else { idx = 0; action = state.hand[0].type === 'PATCH' && state.thread >= state.hand[0].cost ? 'PATCH' : 'VENT'; }
    }
    const r = playCard(state, idx, action, rng);
    if (!r.ok) { // fall back to venting the first card so the bot never stalls
      if (!playCard(state, 0, 'VENT', rng).ok) break;
    }
    if (state.thread < 3 && state.turn % 3 === 0) state.thread++;
  }
  return { over: state.over, gate: state.gate, turn: state.turn, altitude: state.altitude, strain: state.strain };
}

// RISE OR RAIN main: title/gallery -> board -> boss -> trophy, fully playable.
// ?shot=cover|gallery|boss|trophy renders the four screenshot scenes exactly.
import { COVER, GALLERY, BOSS, TROPHY } from './scenes.js';
import { drawBoard, drawGallery, drawTrophy, drawOverlay, drawCard, handRect, panelRect } from './render.js';
import { newRun, playCard, takeDraft, patchPower, makeRng, serializeRun } from './engine.js';
import { attachInput, inside, SkyAudio } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 800;
const status = document.getElementById('status');
const audio = new SkyAudio();
const shot = new URLSearchParams(location.search).get('shot');

let state = newRun(20261219);
let rng = makeRng(987654);
let mode = 'title'; // title | board | draft | over
let selected = 1;

function liveScene() {
  const hand = state.hand.map(cd => ({
    ...cd, note: cd.type === 'PATCH' && patchPower(state, cd).counter
      ? `${cd.value}+4 COUNTER` : `${cd.type.toLowerCase()} ${cd.value}`,
  }));
  while (hand.length < 5) hand.push({ name: 'Empty Sky', suit: 'Canvas', type: 'DRAW', value: 0, cost: 0, note: 'draw next turn' });
  const patch = hand.find(cd => cd.type === 'PATCH');
  const patchTotal = patch ? patchPower(state, patch).total : 0;
  const burn = hand.find(cd => cd.type === 'BURN');
  return {
    gate: state.gate, altitude: state.altitude, strain: state.strain, thread: state.thread,
    deck: state.deck.length, handCount: state.hand.length, discard: state.discard.length,
    phase: state.phase,
    headline: patch
      ? `PATCH ${patchTotal} − STRAIN ${state.strain} = ${patchTotal >= state.strain ? '+' : ''}${patchTotal - state.strain} SPARE`
      : `STRAIN ${state.strain} + 4 = ${state.strain + 4}${state.strain + 4 > 20 ? ' OVER 20: SHE RIPS' : ''}`,
    intent: `MOTHER STORM TEARS THE ${state.aimGore.toUpperCase()} GORE: Strain ${state.strain} → ${state.strain + 4} if you burn. READS YOU: ${state.log[state.log.length - 1] || 'she watches.'}`,
    speech: '“Patch her, Mai — or ride the storm home.” — Bà Tu',
    arrowLabel: patch ? `+${patchTotal} COVERS ${state.strain}` : 'NO PATCH IN HAND',
    lanes: state.lanes,
    stormHand: COVER.stormHand,
    hand: hand.slice(0, 5),
    panel: [
      { key: '1', name: 'BURN', usable: !!burn,
        line: burn ? `${burn.name} ${burn.value} + River 3: Altitude ${state.altitude} → ${state.altitude + burn.value + 3}` : 'no burn card in hand',
        line2: `Strain ${state.strain} → ${state.strain + 4} · Thread ${state.thread}` },
      { key: '2', name: 'PATCH', usable: !!patch && state.thread >= patch.cost,
        line: patch ? `${patch.name} ${patchTotal}: Strain ${state.strain} → ${Math.max(0, state.strain - patchTotal)}` : 'no patch card in hand',
        line2: patch ? `Thread ${state.thread} → ${state.thread - patch.cost}` : `Thread ${state.thread}` },
      { key: '3', name: 'VENT', usable: true,
        line: `Bank ${state.altitude} + Market 5 = ${state.altitude + 5}, leg ends safe`,
        line2: `Strain stays ${state.strain} · Thread ${state.thread}` },
    ],
    lossInset: BOSS.lossInset,
  };
}

function draw() {
  if (shot === 'cover') return drawBoard(ctx, COVER);
  if (shot === 'gallery') return drawGallery(ctx, GALLERY);
  if (shot === 'boss') return drawBoard(ctx, BOSS, { boss: true });
  if (shot === 'trophy') return drawTrophy(ctx, TROPHY);
  if (mode === 'title') {
    drawGallery(ctx, { ...GALLERY, gate: state.gate });
    drawOverlay(ctx, 'RISE OR RAIN', [
      'The Storm tears Strain +4 every turn.',
      'Burn for Altitude, patch the gore, or vent and bank.',
      'Reach Altitude 100 through 24 sky-gates. Strain 20 rips.',
      'Click or press ENTER to rise · M for sound',
    ], '#c1272d');
    return;
  }
  drawBoard(ctx, liveScene(), { selected, boss: state.gate === 24 });
  if (mode === 'draft' && state.draft) {
    drawOverlay(ctx, `GATE ${state.gate - 1} CLEARED`, ['Draft 1 of 3 into your deck (click a card):']);
    state.draft.forEach((cd, i) => drawCard(ctx, { ...cd, note: cd.weather }, 340 + i * 220, 400, 180, 150));
  }
  if (mode === 'over') {
    if (state.over === 'win') drawTrophy(ctx, TROPHY);
    else drawOverlay(ctx, 'ENVELOPE TORN', [
      `Strain ${state.strain} over 20 at Gate ${state.gate}.`,
      'The balloon rains down over the sky-port.',
      'Press ENTER to fly again.',
    ], '#c1272d');
  }
  status.textContent = `Gate ${state.gate}, Altitude ${state.altitude}, Strain ${state.strain}, Thread ${state.thread}. ${state.log[state.log.length - 1] || ''}`;
}

function act(action) {
  if (mode !== 'board') return;
  const card = state.hand[selected];
  if (!card) return;
  const idx = action === card.type ? selected
    : state.hand.findIndex(cd => cd.type === action);
  const use = idx >= 0 ? idx : selected;
  const r = playCard(state, use, action, rng);
  if (!r.ok) { audio.play('LOSE'); return; }
  audio.play(action);
  selected = Math.min(selected, Math.max(0, state.hand.length - 1));
  try { localStorage.setItem('rise-or-rain-save', serializeRun(state)); } catch { /* private mode */ }
  if (state.over) { mode = 'over'; audio.play(state.over === 'win' ? 'WIN' : 'LOSE'); }
  else if (state.draft) mode = 'draft';
  draw();
}

function restart() {
  state = newRun(20261219 + Math.floor(rng() * 100000));
  mode = 'board'; selected = 1; draw();
}

attachInput(canvas, {
  onPoint(p) {
    audio.ensure();
    if (mode === 'title' || mode === 'over') { restart(); return; }
    if (mode === 'draft' && state.draft) {
      for (let i = 0; i < 3; i++) {
        if (inside(p, { x: 340 + i * 220, y: 400, w: 180, h: 150 })) {
          takeDraft(state, i); mode = 'board'; audio.play('PATCH'); draw(); return;
        }
      }
      return;
    }
    for (let i = 0; i < 5; i++) if (inside(p, handRect(i))) { selected = i; audio.play('SELECT'); draw(); return; }
    const actions = ['BURN', 'PATCH', 'VENT'];
    for (let i = 0; i < 3; i++) if (inside(p, panelRect(i))) { act(actions[i]); return; }
    for (let i = 0; i < 3; i++) { // click a gore lane to patch it
      if (inside(p, { x: 24 + i * 262, y: 540, w: 248, h: 32 })) { act('PATCH'); return; }
    }
  },
  onSelect(i) { if (mode === 'board') { selected = i; draw(); } },
  onAction: act,
  onConfirm() { const cd = state.hand[selected]; if (cd) act(cd.type === 'DRAW' || cd.type === 'THREAD' ? 'VENT' : cd.type); },
  onEnter() { if (mode === 'title' || mode === 'over') restart(); },
  onMute() { audio.muted = !audio.muted; },
});

draw();

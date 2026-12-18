// RISE OR RAIN render: the four frames. Padding >=16px from every edge,
// text >=12px, footer baseline 28px above the bottom, nothing clipped.
import { drawSky, drawForeground, drawBalloon, drawBasketPeople, drawStorm, rr, txt, wrap, INK } from './art.js';
import { KINDS, GATES, RULE_LINE, SCOPE_LINE, COUNTER_LINE, SUIT_COLOR } from './data.js';
import { LAYOUT } from './scenes.js';

export const HAND_Y = 582, CARD_W = 150, CARD_H = 154;
export const handRect = i => ({ x: 24 + i * (CARD_W + 10), y: HAND_Y, w: CARD_W, h: CARD_H });
export const panelRect = i => ({ x: 826, y: HAND_Y + i * 53, w: 430, h: 48 });

function fit(c, s, x, y, maxW, size, color, align = 'left', weight = 700) {
  let sz = size;
  c.font = `${weight} ${sz}px Georgia, serif`;
  while (c.measureText(s).width > maxW && sz > 12) { sz--; c.font = `${weight} ${sz}px Georgia, serif`; }
  txt(c, s, x, y, sz, color, align, weight);
  return sz;
}
function plate(c, x, y, w, h, fill = 'rgba(255,248,232,0.94)', edge = INK, lw = 3) {
  c.fillStyle = 'rgba(80,40,60,0.22)'; rr(c, x + 5, y + 6, w, h, 14); c.fill();
  c.fillStyle = fill; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = edge; c.lineWidth = lw; rr(c, x, y, w, h, 14); c.stroke();
}
function topBar(c, s) {
  plate(c, 16, 10, 1248, 44);
  txt(c, 'RISE OR RAIN', 36, 40, 22, '#c1272d', 'left', 900);
  const stats = `GATE ${s.gate}/24   ALTITUDE ${s.altitude}/100   STRAIN ${s.strain}/20   THREAD ${s.thread}/3`;
  txt(c, stats, 262, 40, 20, INK, 'left', 900);
  txt(c, `DECK ${s.deck} · HAND ${s.handCount} · DISCARD ${s.discard} = ${s.deck + s.handCount + s.discard}`,
    1244, 40, 19, '#0d5c52', 'right', 900);
}
function footer(c) {
  plate(c, 16, 748, 1248, 38, 'rgba(51,35,29,0.92)', 'rgba(51,35,29,0.92)');
  txt(c, RULE_LINE, 36, 774, 17, '#fff3d6', 'left', 700);
  txt(c, SCOPE_LINE, 1244, 774, 17, '#ffd60a', 'right', 900);
}
function headline(c, s) {
  plate(c, 220, 62, 840, 48, '#0d5c52', '#083f38');
  fit(c, s, 640, 97, 800, 34, '#fff8e8', 'center', 900);
}
function icon(c, type, x, y, col) {
  c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round';
  if (type === 'BURN' || type === 'TEAR') { // flame / tear bolt
    c.beginPath(); c.moveTo(x, y - 20); c.quadraticCurveTo(x + 15, y - 2, x + 9, y + 12);
    c.quadraticCurveTo(x, y + 22, x - 9, y + 12); c.quadraticCurveTo(x - 15, y - 2, x, y - 20); c.fill();
    c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(x, y + 8, 6, 0, 7); c.fill();
  } else if (type === 'PATCH') { // stitched patch
    rr(c, x - 17, y - 15, 34, 30, 5); c.fill();
    c.strokeStyle = '#fff8e8'; c.lineWidth = 2.5; c.setLineDash([5, 4]);
    rr(c, x - 12, y - 10, 24, 20, 4); c.stroke(); c.setLineDash([]);
  } else if (type === 'VENT') { // valve wheel
    c.beginPath(); c.arc(x, y, 15, 0, 7); c.stroke();
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15); c.stroke(); }
  } else if (type === 'RAIN') {
    c.beginPath(); c.arc(x, y - 6, 14, Math.PI, 0); c.fill(); c.fillRect(x - 14, y - 6, 28, 5);
    c.lineWidth = 3; for (const dx of [-10, 0, 10]) { c.beginPath(); c.moveTo(x + dx, y + 6); c.lineTo(x + dx - 4, y + 18); c.stroke(); }
  } else if (type === 'PUSH') {
    c.beginPath(); c.moveTo(x - 18, y); c.lineTo(x + 8, y); c.stroke();
    c.beginPath(); c.moveTo(x + 2, y - 10); c.lineTo(x + 18, y); c.lineTo(x + 2, y + 10); c.fill();
  } else { // DRAW / THREAD: spool
    rr(c, x - 13, y - 16, 26, 32, 4); c.fill();
    c.strokeStyle = '#fff8e8'; c.lineWidth = 2.5;
    for (const dy of [-7, 0, 7]) { c.beginPath(); c.moveTo(x - 13, y + dy); c.lineTo(x + 13, y + dy); c.stroke(); }
  }
}
export function drawCard(c, card, x, y, w, h, opts = {}) {
  const col = SUIT_COLOR[card.suit] || '#46536e';
  c.fillStyle = 'rgba(80,40,60,0.25)'; rr(c, x + 4, y + 6, w, h, 14); c.fill();
  c.fillStyle = opts.dark ? '#2b3448' : '#fffaf0'; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = opts.selected ? '#ffd60a' : INK; c.lineWidth = opts.selected ? 6 : 3.5;
  rr(c, x, y, w, h, 14); c.stroke();
  c.fillStyle = col; rr(c, x, y, w, 40, 14); c.fill(); c.fillRect(x, y + 24, w, 16);
  fit(c, card.name.toUpperCase(), x + w / 2, y + 27, w - 16, 16, '#fff8e8', 'center', 900);
  icon(c, card.type, x + 56, y + 76, col);
  txt(c, String(card.value), x + w - 18, y + (h > 145 ? 104 : 92), 48, opts.dark ? '#ffd60a' : '#c1272d', 'right', 900);
  txt(c, `${card.type} · ${card.suit}`, x + 14, y + h - 28, 15, opts.dark ? '#dfe6f2' : INK, 'left', 900);
  fit(c, card.note || '', x + 14, y + h - 9, w - 28, 15, opts.dark ? '#ffd60a' : '#0d5c52', 'left', 800);
  if (card.cost !== undefined) { // cost badge, top-left corner inside the card
    c.fillStyle = '#33231d'; c.beginPath(); c.arc(x + 20, y + 58, 15, 0, 7); c.fill();
    txt(c, String(card.cost), x + 20, y + 65, 18, '#ffd60a', 'center', 900);
  }
  if ((card.note || '').includes('COUNTER')) {
    c.fillStyle = '#ffd60a'; rr(c, x + w - 96, y + 44, 82, 22, 8); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2; rr(c, x + w - 96, y + 44, 82, 22, 8); c.stroke();
    txt(c, 'COUNTER', x + w - 55, y + 60, 14, INK, 'center', 900);
  }
}

export function drawBoard(c, s, opts = {}) {
  drawSky(c); drawForeground(c);
  const b = drawBalloon(c, LAYOUT.hero.x, 110, LAYOUT.hero.w, 292, s.strain, { basketY: 446 });
  drawBasketPeople(c, b.basketX, 446, 1, false);
  drawStorm(c, 820, 112, 436, 132, s.phase || 1);
  topBar(c, s); headline(c, s.headline);
  // intent: whole sentence inside its plate, 18px text padding
  plate(c, LAYOUT.intent.x, 268, LAYOUT.intent.w, 92, 'rgba(43,52,72,0.95)', '#1d2638');
  wrap(c, s.intent, LAYOUT.intent.x + 18, 294, LAYOUT.intent.w - 36, 15, 20, '#f2f5fb', 600);
  // Mother Storm's hand: 3 large cards, name + number readable full-size
  s.stormHand.forEach((card, i) => {
    const x = LAYOUT.stormHand.x + i * (LAYOUT.stormHand.cardW + LAYOUT.stormHand.gap);
    drawCard(c, card, x, 368, LAYOUT.stormHand.cardW, LAYOUT.stormHand.cardH, { dark: true });
  });
  plate(c, 826, 512, 430, 28, 'rgba(255,248,232,0.9)');
  txt(c, COUNTER_LINE, 1041, 531, 15, INK, 'center', 800);
  // speech bubble by the basket
  plate(c, 556, 420, 244, 76);
  wrap(c, s.speech, 574, 448, 208, 16, 21, INK, 700);
  c.fillStyle = '#fff8e8'; c.beginPath();
  c.moveTo(556, 458); c.lineTo(530, 472); c.lineTo(556, 480); c.fill();
  // gore lanes with big YOU vs STORM numbers
  s.lanes.forEach((lane, i) => {
    const x = 24 + i * 262;
    plate(c, x, 540, 248, 32, 'rgba(255,248,232,0.92)');
    fit(c, `${lane.name}  ${lane.you}–${lane.storm} · ${lane.law}`, x + 124, 561, 218, 16, INK, 'center', 900);
  });
  // dashed arrow: the patch card covers the tear, numbers on the arrow
  const patchIdx = s.hand.findIndex(cd => cd.type === 'PATCH');
  const pr = handRect(Math.max(0, patchIdx));
  c.strokeStyle = '#0d5c52'; c.lineWidth = 4; c.setLineDash([9, 7]);
  c.beginPath(); c.moveTo(pr.x + 26, pr.y - 4);
  c.quadraticCurveTo(252, 440, b.tearX - 70, b.tearY + 26); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#0d5c52'; c.beginPath();
  c.moveTo(b.tearX - 58, b.tearY + 18); c.lineTo(b.tearX - 86, b.tearY + 16); c.lineTo(b.tearX - 72, b.tearY + 40); c.fill();
  plate(c, 150, 364, 168, 36, '#0d5c52', '#083f38');
  txt(c, s.arrowLabel, 234, 389, 19, '#fff8e8', 'center', 900);
  // player's hand: 5 large, distinct cards
  s.hand.forEach((card, i) => {
    const r = handRect(i);
    drawCard(c, card, r.x, r.y, r.w, r.h, { selected: opts.selected === i });
    txt(c, String(i + 1), r.x + r.w - 16, r.y + r.h - 12, 15, '#8a6d4f', 'right', 900);
  });
  // priced panel: the whole game, prices equal to headline and cards
  const panelCols = { BURN: '#e4572e', PATCH: '#17877b', VENT: '#7c4dff' };
  s.panel.forEach((p, i) => {
    const r = panelRect(i);
    plate(c, r.x, r.y, r.w, r.h, p.usable ? 'rgba(255,248,232,0.96)' : 'rgba(200,195,190,0.96)');
    c.fillStyle = panelCols[p.name]; c.beginPath(); c.arc(r.x + 30, r.y + 24, 18, 0, 7); c.fill();
    txt(c, p.key, r.x + 30, r.y + 32, 21, '#fff8e8', 'center', 900);
    txt(c, p.name, r.x + 58, r.y + 21, 18, panelCols[p.name], 'left', 900);
    fit(c, p.line, r.x + 148, r.y + 21, r.w - 162, 16, INK, 'left', 800);
    fit(c, p.line2 + (p.usable ? '' : ' · DISABLED'), r.x + 58, r.y + 41, r.w - 72, 15, '#5a4636', 'left', 700);
  });
  if (opts.boss && s.lossInset) { // clean loss inset, clear of the panel
    plate(c, 24, 404, 252, 124, 'rgba(43,20,26,0.96)', '#7a1016');
    txt(c, 'IF SHE RIPS —', 42, 430, 13, '#f2b8a0', 'left', 900);
    txt(c, s.lossInset.title, 42, 456, 22, '#ff8a7a', 'left', 900);
    txt(c, s.lossInset.line, 42, 478, 14, '#f2f5fb', 'left', 600);
    txt(c, s.lossInset.line2, 42, 498, 14, '#f2f5fb', 'left', 600);
    txt(c, s.lossInset.line3, 42, 518, 14, '#ffd60a', 'left', 800);
  }
  footer(c);
}

export function drawGallery(c, s) {
  drawSky(c); drawForeground(c);
  topBar(c, s);
  // sky-port sign + small balloon with Mai and Ba Tu
  plate(c, 24, 68, 560, 104, '#0d5c52', '#083f38');
  txt(c, 'RISE OR RAIN', 304, 122, 52, '#fff8e8', 'center', 900);
  txt(c, 'the dawn sky-port card game', 304, 156, 19, '#ffd60a', 'center', 700);
  const b = drawBalloon(c, 636, 58, 268, 92, 0, { basketY: 156 });
  drawBasketPeople(c, b.basketX, 156, 0.42, false);
  plate(c, 952, 68, 304, 104, 'rgba(43,52,72,0.95)', '#1d2638');
  txt(c, '48 KINDS × 20 WEATHERS', 1104, 112, 24, '#ffd60a', 'center', 900);
  txt(c, '= 960 CARDS', 1104, 150, 34, '#fff8e8', 'center', 900);
  // gallery: 48 kinds, 8x6 large cells, names readable full-size
  const g = LAYOUT.gallery;
  KINDS.forEach((kind, i) => {
    const x = g.x + (i % g.cols) * (g.cellW + g.gap);
    const y = g.y + Math.floor(i / g.cols) * (g.cellH + g.gap);
    const col = SUIT_COLOR[kind.suit];
    c.fillStyle = 'rgba(255,250,240,0.95)'; rr(c, x, y, g.cellW, g.cellH, 9); c.fill();
    c.strokeStyle = col; c.lineWidth = 3; rr(c, x, y, g.cellW, g.cellH, 9); c.stroke();
    c.fillStyle = col; c.fillRect(x, y, g.cellW, 8);
    wrap(c, kind.name, x + 8, y + 30, g.cellW - 48, 13, 15, INK, 800);
    txt(c, String(kind.value), x + g.cellW - 9, y + 34, 24, '#c1272d', 'right', 900);
    txt(c, `${kind.type} · ${kind.suit}`, x + 8, y + g.cellH - 9, 12, '#5a4636', 'left', 800);
  });
  // route of 24 sky-gates, stamped to gate 17
  plate(c, 952, 196, 304, 204);
  txt(c, 'ROUTE · 24 SKY-GATES', 1104, 226, 18, INK, 'center', 900);
  GATES.forEach((gate, i) => {
    const x = 982 + (i % 6) * 46, y = 252 + Math.floor(i / 6) * 36;
    c.fillStyle = gate.n <= s.gate ? '#17877b' : 'rgba(255,250,240,0.9)';
    c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 16, 0, 7); c.stroke();
    txt(c, String(gate.n), x, y + 6, 15, gate.n <= s.gate ? '#fff8e8' : INK, 'center', 900);
  });
  txt(c, `stamped to Gate ${s.gate} · Mother Gate is 24`, 1104, 392, 14, '#5a4636', 'center', 700);
  // next gate: 3 priced choices
  txt(c, 'CHOOSE THE NEXT GATE', 1104, 430, 17, INK, 'center', 900);
  s.nextGates.forEach((choice, i) => {
    const y = 442 + i * 72;
    plate(c, 952, y, 304, 62);
    fit(c, choice.name, 970, y + 28, 268, 18, '#0d5c52', 'left', 900);
    txt(c, `${choice.price} · cost: ${choice.cost}`, 970, y + 54, 15, INK, 'left', 700);
  });
  txt(c, '48 storms · 36 keepsakes · draft 1 of 3 after each gate', 466, 700, 17, INK, 'center', 800);
  footer(c);
}

export function drawTrophy(c, s) {
  drawSky(c); drawForeground(c);
  topBar(c, s); headline(c, s.headline);
  // golden Mother Gate arch, balloon sailing through it
  c.strokeStyle = '#f2b705'; c.lineWidth = 26;
  c.beginPath(); c.arc(430, 470, 300, Math.PI, 0); c.stroke();
  c.strokeStyle = '#c1272d'; c.lineWidth = 4;
  c.beginPath(); c.arc(430, 470, 316, Math.PI, 0); c.stroke();
  c.beginPath(); c.arc(430, 470, 284, Math.PI, 0); c.stroke();
  for (let i = 0; i <= 10; i++) { // gate lamps
    const a = Math.PI + i * Math.PI / 10;
    c.fillStyle = '#ffd60a'; c.beginPath();
    c.arc(430 + Math.cos(a) * 300, 470 + Math.sin(a) * 300, 11, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  }
  plate(c, 292, 128, 276, 40, '#f2b705', INK);
  txt(c, 'MOTHER GATE · 24/24', 430, 156, 21, INK, 'center', 900);
  const b = drawBalloon(c, 150, 196, 560, 240, 0, { basketY: 478 });
  drawBasketPeople(c, b.basketX, 478, 1.05, true);
  plate(c, 150, 592, 560, 52);
  txt(c, s.speech, 430, 626, 21, INK, 'center', 800);
  // route stamps under the speech
  GATES.forEach((gate, i) => {
    const x = 176 + (i % 12) * 46, y = 672 + Math.floor(i / 12) * 40;
    c.fillStyle = '#17877b'; c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    txt(c, String(gate.n), x, y + 6, 14, '#fff8e8', 'center', 900);
  });
  // giant ledger, equation adds up
  plate(c, 756, 128, 500, 430);
  txt(c, 'VOYAGE LEDGER', 1006, 176, 30, '#0d5c52', 'center', 900);
  s.ledger.forEach(([label, expr, val], i) => {
    const y = 232 + i * 62;
    txt(c, label, 792, y, 22, INK, 'left', 800);
    txt(c, expr, 1030, y, 22, '#5a4636', 'right', 700);
    txt(c, String(val), 1220, y, 30, '#c1272d', 'right', 900);
    c.strokeStyle = 'rgba(51,35,29,0.35)'; c.lineWidth = 2; c.setLineDash([6, 5]);
    c.beginPath(); c.moveTo(792, y + 16); c.lineTo(1220, y + 16); c.stroke(); c.setLineDash([]);
  });
  txt(c, s.equation, 1006, 510, 36, '#0d5c52', 'center', 900);
  // stats + next voyage button (no hand, no panel, no opponent: clean win)
  plate(c, 756, 574, 500, 118, 'rgba(43,52,72,0.95)', '#1d2638');
  s.stats.forEach(([k, v], i) => {
    const x = 792 + (i % 3) * 168, y = 606 + Math.floor(i / 3) * 48;
    txt(c, k.toUpperCase(), x, y, 12, '#f2b8a0', 'left', 900);
    txt(c, v, x, y + 26, 23, '#fff8e8', 'left', 900);
  });
  plate(c, 756, 704, 500, 36, '#c1272d', '#7a1016');
  txt(c, 'ENTER: NEXT VOYAGE', 1006, 729, 20, '#fff8e8', 'center', 900);
  footer(c);
}

export function drawOverlay(c, title, lines, accent = '#0d5c52') {
  c.fillStyle = 'rgba(30,20,26,0.55)'; c.fillRect(0, 0, 1280, 800);
  plate(c, 290, 220, 700, 340);
  txt(c, title, 640, 300, 48, accent, 'center', 900);
  lines.forEach((line, i) => txt(c, line, 640, 360 + i * 38, 22, INK, 'center', 700));
}

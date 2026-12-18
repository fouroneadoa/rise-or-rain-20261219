// RISE OR RAIN art: a dawn sky-port drawn in code. One light (low sun,
// top-left), long shadows down-right, three depth layers, hand texture:
// hatch on the shaded side, paper grain, stitched dashed seams, wobbly edges.

export const INK = '#33231d';
export function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function txt(c, s, x, y, size, color = INK, align = 'left', weight = 700) {
  c.fillStyle = color; c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y);
}
export function wrap(c, s, x, y, maxW, size, lh, color = INK, weight = 600) {
  c.font = `${weight} ${size}px Georgia, serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + ' ' + w).width > maxW && line) { txt(c, line, x, yy, size, color, 'left', weight); line = w; yy += lh; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) txt(c, line, x, yy, size, color, 'left', weight);
  return yy;
}
function grain(c, seed = 7) { // paper grain, deterministic
  let a = seed;
  const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  c.fillStyle = 'rgba(90,50,20,0.05)';
  for (let i = 0; i < 900; i++) c.fillRect(rnd() * 1280, rnd() * 800, 1.6, 1.6);
  c.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 500; i++) c.fillRect(rnd() * 1280, rnd() * 800, 1.4, 1.4);
}

export function drawSky(c) {
  const g = c.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#7fc8bc'); g.addColorStop(0.35, '#f7d9a0');
  g.addColorStop(0.62, '#f9b8a0'); g.addColorStop(1, '#f28c7a');
  c.fillStyle = g; c.fillRect(0, 0, 1280, 800);
  // low sun top-left with rays: the one light source
  const sun = c.createRadialGradient(150, 90, 10, 150, 90, 260);
  sun.addColorStop(0, 'rgba(255,244,190,0.95)'); sun.addColorStop(1, 'rgba(255,244,190,0)');
  c.fillStyle = sun; c.fillRect(0, 0, 560, 420);
  c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(150, 90, 44, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,220,140,0.55)'; c.lineWidth = 5;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.4;
    c.beginPath(); c.moveTo(150 + Math.cos(a) * 56, 90 + Math.sin(a) * 56);
    c.lineTo(150 + Math.cos(a) * 84, 90 + Math.sin(a) * 84); c.stroke();
  }
  // far layer: hills, sky-port towers, rooftops, pale with air
  c.fillStyle = 'rgba(120,90,120,0.35)';
  c.beginPath(); c.moveTo(0, 470);
  for (let x = 0; x <= 1280; x += 80) c.lineTo(x, 430 + Math.sin(x * 0.01) * 26);
  c.lineTo(1280, 560); c.lineTo(0, 560); c.fill();
  const tower = (x, h, col) => {
    c.fillStyle = col; c.fillRect(x, 500 - h, 46, h);
    c.beginPath(); c.moveTo(x - 8, 500 - h); c.lineTo(x + 23, 500 - h - 42); c.lineTo(x + 54, 500 - h); c.fill();
    c.fillStyle = 'rgba(255,230,160,0.9)';
    for (let wy = 500 - h + 18; wy < 486; wy += 26) c.fillRect(x + 17, wy, 12, 14);
  };
  tower(60, 190, 'rgba(90,70,110,0.5)'); tower(1130, 220, 'rgba(90,70,110,0.45)');
  tower(980, 150, 'rgba(110,80,110,0.4)'); tower(210, 130, 'rgba(110,80,110,0.38)');
  c.fillStyle = 'rgba(70,50,90,0.45)';
  for (let i = 0; i < 16; i++) { // rooftops
    const x = i * 84 + 6, h = 34 + (i * 37) % 40;
    c.fillRect(x, 530 - h, 72, h);
    c.beginPath(); c.moveTo(x - 4, 530 - h); c.lineTo(x + 36, 530 - h - 24); c.lineTo(x + 76, 530 - h); c.fill();
  }
  // tiny far balloons
  for (const [x, y, s, col] of [[1080, 150, 26, '#e4572e'], [180, 300, 20, '#17877b'], [700, 120, 16, '#7c4dff']]) {
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, s, s * 1.15, 0, 0, 7); c.fill();
    c.fillStyle = '#6b4226'; c.fillRect(x - s * 0.32, y + s * 1.35, s * 0.64, s * 0.5);
  }
  grain(c);
}

export function drawForeground(c) { // ropes + festival flags, both top corners
  const flagCols = ['#e4572e', '#f2b705', '#17877b', '#fff3d6', '#d64570'];
  for (const [x0, x1, sag] of [[18, 410, 66], [870, 1262, 60]]) {
    c.strokeStyle = 'rgba(51,35,29,0.8)'; c.lineWidth = 3; c.beginPath();
    c.moveTo(x0, 6); c.quadraticCurveTo((x0 + x1) / 2, sag, x1, 6); c.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9, x = x0 + (x1 - x0) * t;
      const y = 6 + sag * 2 * t * (1 - t) * 0.92;
      c.fillStyle = flagCols[i % 5]; c.beginPath();
      c.moveTo(x - 15, y); c.lineTo(x + 15, y); c.lineTo(x, y + 34); c.fill();
    }
  }
}

export function drawBalloon(c, x, y, w, h, tearStrain, opts = {}) {
  const cx = x + w / 2, cy = y + h / 2;
  // long shadow down-right, away from the sun
  c.fillStyle = 'rgba(80,40,60,0.18)';
  c.beginPath(); c.ellipse(cx + 70, y + h + 118, w * 0.42, 26, 0, 0, 7); c.fill();
  // envelope: coral / cream / teal gores, tapered to the mouth like a real balloon
  const mouth = Math.max(46, w * 0.10);
  const path = () => {
    c.beginPath();
    c.moveTo(cx - mouth, y + h);
    c.bezierCurveTo(x + w * 0.02, y + h * 0.78, x, y + h * 0.40, x + w * 0.10, y + h * 0.20);
    c.bezierCurveTo(x + w * 0.24, y - h * 0.02, x + w * 0.76, y - h * 0.02, x + w * 0.90, y + h * 0.20);
    c.bezierCurveTo(x + w, y + h * 0.40, x + w * 0.98, y + h * 0.78, cx + mouth, y + h);
    c.closePath();
  };
  c.save(); path(); c.clip();
  const cols = ['#e4572e', '#fff3d6', '#17877b', '#fff3d6', '#e4572e', '#f2b705', '#17877b', '#fff3d6'];
  const gw = w / cols.length;
  cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x + i * gw, y - 4, gw + 1, h + 8); });
  // gore shading: each stripe rounds away from the light
  for (let i = 0; i < cols.length; i++) {
    const gg = c.createLinearGradient(x + i * gw, 0, x + (i + 1) * gw, 0);
    gg.addColorStop(0, 'rgba(255,255,255,0.20)'); gg.addColorStop(1, 'rgba(60,20,40,0.28)');
    c.fillStyle = gg; c.fillRect(x + i * gw, y - 4, gw + 1, h + 8);
  }
  // hatch on the shaded right side: hand texture
  c.strokeStyle = 'rgba(70,30,50,0.20)'; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const hx = cx + w * 0.16 + i * 9;
    c.beginPath(); c.moveTo(hx, y + 30 + (i % 5) * 12); c.lineTo(hx - 26, y + h - 40); c.stroke();
  }
  // dawn highlight
  const hl = c.createRadialGradient(cx - w * 0.26, cy - h * 0.3, 8, cx - w * 0.26, cy - h * 0.3, w * 0.34);
  hl.addColorStop(0, 'rgba(255,250,220,0.55)'); hl.addColorStop(1, 'rgba(255,250,220,0)');
  c.fillStyle = hl; c.fillRect(x, y, w, h);
  c.restore();
  // outline + stitched gore seams (dashed)
  c.strokeStyle = INK; c.lineWidth = 4;
  path(); c.stroke();
  c.strokeStyle = 'rgba(51,35,29,0.65)'; c.lineWidth = 2; c.setLineDash([7, 6]);
  for (let i = 1; i < cols.length; i++) {
    const sx = x + i * gw, bow = (i - cols.length / 2) * 7;
    c.beginPath(); c.moveTo(sx, y + 14);
    c.quadraticCurveTo(sx + bow, cy, cx + (sx - cx) * 0.16, y + h - 4); c.stroke();
  }
  c.setLineDash([]);
  // mouth + rigging ropes to the basket
  const bx = cx, by = y + h;
  c.fillStyle = '#8a5a33'; rr(c, bx - 52, by - 8, 104, 26, 8); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2.5; rr(c, bx - 52, by - 8, 104, 26, 8); c.stroke();
  const basketY = opts.basketY || by + 66;
  c.strokeStyle = 'rgba(51,35,29,0.9)'; c.lineWidth = 3;
  for (const dx of [-86, -30, 30, 86]) {
    c.beginPath(); c.moveTo(bx + dx * 0.55, by + 14); c.lineTo(bx + dx, basketY); c.stroke();
  }
  if (tearStrain > 0) drawTear(c, cx + w * 0.27, cy - h * 0.16, tearStrain);
  return { cx, cy, basketX: bx, basketY, tearX: cx + w * 0.27, tearY: cy - h * 0.16 };
}

export function drawTear(c, x, y, strain) {
  // jagged red rip with the Strain number stamped on the envelope itself
  c.fillStyle = '#c1272d'; c.strokeStyle = '#7a1016'; c.lineWidth = 3;
  c.beginPath();
  const pts = [[-58, -8], [-30, -26], [-8, -6], [16, -30], [34, -4], [62, -18], [44, 8], [64, 22], [28, 18], [8, 38], [-14, 14], [-40, 30], [-34, 4]];
  pts.forEach(([dx, dy], i) => i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy));
  c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#fff3d6'; c.lineWidth = 2; c.setLineDash([5, 4]);
  c.beginPath(); c.moveTo(x - 66, y - 34); c.lineTo(x + 70, y + 34); c.stroke(); c.setLineDash([]);
  // label plate
  c.fillStyle = '#fff8e8'; rr(c, x - 64, y + 44, 128, 34, 8); c.fill();
  c.strokeStyle = '#c1272d'; c.lineWidth = 3; rr(c, x - 64, y + 44, 128, 34, 8); c.stroke();
  txt(c, `STRAIN ${strain}`, x, y + 69, 21, '#c1272d', 'center', 900);
}

export function drawBasketPeople(c, bx, by, scale = 1, hug = false) {
  // woven basket
  const bw = 196 * scale, bh = 84 * scale;
  c.fillStyle = 'rgba(80,40,60,0.20)';
  c.beginPath(); c.ellipse(bx + 34, by + bh + 16, bw * 0.52, 15, 0, 0, 7); c.fill();
  // people first (behind the basket rim): Mai in red, Ba Tu with silver bun
  const maiX = bx - 44 * scale, baX = bx + 48 * scale, headY = by - 96 * scale;
  const person = (px, skin, hair, dress, bun) => {
    c.fillStyle = dress; // torso
    c.beginPath(); c.moveTo(px - 34 * scale, by + 6);
    c.quadraticCurveTo(px - 30 * scale, headY + 44 * scale, px, headY + 40 * scale);
    c.quadraticCurveTo(px + 30 * scale, headY + 44 * scale, px + 34 * scale, by + 6); c.fill();
    c.fillStyle = skin; c.beginPath(); c.arc(px, headY, 30 * scale, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(px, headY, 30 * scale, 0, 7); c.stroke();
    c.fillStyle = hair; c.beginPath(); c.arc(px, headY - 8 * scale, 30 * scale, Math.PI * 1.02, Math.PI * 1.98); c.fill();
    if (bun) { c.beginPath(); c.arc(px + 24 * scale, headY - 30 * scale, 13 * scale, 0, 7); c.fill(); }
    c.fillStyle = INK; // eyes + smile
    c.beginPath(); c.arc(px - 10 * scale, headY + 2, 3 * scale, 0, 7); c.fill();
    c.beginPath(); c.arc(px + 10 * scale, headY + 2, 3 * scale, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2.5;
    c.beginPath(); c.arc(px, headY + 8 * scale, 11 * scale, 0.25, Math.PI - 0.25); c.stroke();
    c.fillStyle = 'rgba(230,90,90,0.55)';
    c.beginPath(); c.arc(px - 19 * scale, headY + 12 * scale, 6 * scale, 0, 7); c.fill();
    c.beginPath(); c.arc(px + 19 * scale, headY + 12 * scale, 6 * scale, 0, 7); c.fill();
  };
  person(baX, '#f2c49b', '#e8e4da', '#17877b', true);
  person(maiX, '#f7cfa5', '#33231d', '#d62828', false);
  // Mai's raised arm + giant needle toward the tear (or hugging Ba Tu)
  c.strokeStyle = '#f7cfa5'; c.lineWidth = 13 * scale; c.lineCap = 'round';
  c.beginPath(); c.moveTo(maiX + 24 * scale, headY + 52 * scale);
  if (hug) c.lineTo(baX - 6 * scale, headY + 58 * scale);
  else c.lineTo(maiX + 86 * scale, headY - 66 * scale);
  c.stroke();
  if (!hug) {
    const nx = maiX + 86 * scale, ny = headY - 66 * scale;
    c.strokeStyle = '#cfd8dc'; c.lineWidth = 6 * scale;
    c.beginPath(); c.moveTo(nx - 16 * scale, ny + 26 * scale); c.lineTo(nx + 44 * scale, ny - 52 * scale); c.stroke();
    c.strokeStyle = '#fff3d6'; c.lineWidth = 3; c.setLineDash([6, 5]);
    c.beginPath(); c.moveTo(nx + 40 * scale, ny - 48 * scale);
    c.quadraticCurveTo(nx + 96 * scale, ny - 10 * scale, nx + 70 * scale, ny + 56 * scale); c.stroke();
    c.setLineDash([]);
  }
  // basket body over torsos, woven bands
  c.fillStyle = '#a9713d'; rr(c, bx - bw / 2, by, bw, bh, 14); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3.5; rr(c, bx - bw / 2, by, bw, bh, 14); c.stroke();
  c.strokeStyle = 'rgba(80,45,20,0.55)'; c.lineWidth = 3;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(bx - bw / 2 + 6, by + i * bh / 4); c.lineTo(bx + bw / 2 - 6, by + i * bh / 4); c.stroke(); }
  for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(bx - bw / 2 + i * bw / 7, by + 5); c.lineTo(bx - bw / 2 + i * bw / 7, by + bh - 5); c.stroke(); }
  c.fillStyle = '#d62828'; rr(c, bx - 62 * scale, by + 26 * scale, 124 * scale, 34 * scale, 8); c.fill();
  txt(c, 'RISE OR RAIN', bx, by + 50 * scale, 19 * scale, '#fff8e8', 'center', 900);
  return { maiX, baX, headY };
}

export function drawStorm(c, x, y, w, h, phase = 1) {
  const cx = x + w / 2, cy = y + h / 2;
  // rain streaks behind her
  c.strokeStyle = 'rgba(70,90,140,0.45)'; c.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const rx = x + 14 + i * (w - 28) / 15;
    c.beginPath(); c.moveTo(rx, y + h - 6); c.lineTo(rx - 14, y + h + 34); c.stroke();
  }
  // cloud body: overlapping puffs, shaded underside, hand hatch
  const puffs = [[-0.30, 0.08, 0.30], [-0.11, -0.20, 0.36], [0.14, -0.24, 0.38], [0.32, 0.02, 0.30], [0, 0.14, 0.42]];
  for (const [dx, dy, r] of puffs) {
    const g = c.createRadialGradient(cx + dx * w - 18, cy + dy * h - 18, 8, cx + dx * w, cy + dy * h, r * w);
    g.addColorStop(0, '#8d9bb5'); g.addColorStop(1, '#46536e');
    c.fillStyle = g; c.beginPath(); c.arc(cx + dx * w, cy + dy * h, r * w * 0.50, 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(30,38,58,0.35)'; c.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    c.beginPath(); c.moveTo(x + 30 + i * 30, y + h - 34); c.lineTo(x + 14 + i * 30, y + h - 8); c.stroke();
  }
  // face: storm mother, brows down, mouth open on phase 2
  const fy = cy - 6;
  c.strokeStyle = '#1d2638'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx - 62, fy - 34); c.lineTo(cx - 18, fy - 18); c.stroke();
  c.beginPath(); c.moveTo(cx + 62, fy - 34); c.lineTo(cx + 18, fy - 18); c.stroke();
  c.fillStyle = '#fff8e8';
  c.beginPath(); c.ellipse(cx - 38, fy - 4, 17, 13, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(cx + 38, fy - 4, 17, 13, 0, 0, 7); c.fill();
  c.fillStyle = '#1d2638';
  c.beginPath(); c.arc(cx - 44, fy - 2, 6, 0, 7); c.fill();
  c.beginPath(); c.arc(cx + 32, fy - 2, 6, 0, 7); c.fill();
  if (phase === 2) {
    c.fillStyle = '#5b1a24'; c.beginPath(); c.ellipse(cx, fy + 36, 26, 18, 0, 0, 7); c.fill();
    c.fillStyle = '#fff8e8';
    for (const dx of [-16, 0, 16]) { c.beginPath(); c.moveTo(cx + dx - 6, fy + 22); c.lineTo(cx + dx + 6, fy + 22); c.lineTo(cx + dx, fy + 36); c.fill(); }
  } else {
    c.strokeStyle = '#1d2638'; c.lineWidth = 5;
    c.beginPath(); c.arc(cx, fy + 44, 24, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  }
  // lightning hairpin + name plate
  c.fillStyle = '#ffd60a'; c.strokeStyle = INK; c.lineWidth = 2;
  c.beginPath(); const lx = cx + w * 0.30, ly = y + 6;
  c.moveTo(lx, ly); c.lineTo(lx - 16, ly + 40); c.lineTo(lx - 2, ly + 40);
  c.lineTo(lx - 18, ly + 78); c.lineTo(lx + 14, ly + 32); c.lineTo(lx + 1, ly + 32); c.closePath();
  c.fill(); c.stroke();
  c.fillStyle = '#1d2638'; rr(c, cx - 118, y + h - 16, 236, 32, 9); c.fill();
  txt(c, phase === 2 ? 'MOTHER STORM · PHASE 2' : 'MOTHER STORM', cx, y + h + 7, 18, '#ffd60a', 'center', 900);
}

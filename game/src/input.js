// RISE OR RAIN input + sound: mouse (click card, then panel or gore),
// keys 1-5 select, Q burn / W patch / E vent, Space confirm, Enter next,
// M mute. Sound is WebAudio synthesized in code; no network, no assets.

export class SkyAudio {
  constructor() { this.ctx = null; this.muted = false; }
  ensure() {
    if (!this.ctx && typeof AudioContext !== 'undefined') this.ctx = new AudioContext();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(freq, dur = 0.16, type = 'sine', gain = 0.08, delay = 0) {
    if (this.muted) return;
    this.ensure(); if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  play(action) {
    if (action === 'BURN') { this.tone(220, 0.25, 'sawtooth', 0.05); this.tone(440, 0.3, 'sine', 0.07, 0.08); }
    else if (action === 'PATCH') { this.tone(660, 0.14, 'triangle'); this.tone(880, 0.18, 'triangle', 0.07, 0.1); }
    else if (action === 'VENT') { this.tone(520, 0.35, 'sine', 0.06); this.tone(340, 0.4, 'sine', 0.05, 0.12); }
    else if (action === 'WIN') [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.09, i * 0.14));
    else if (action === 'LOSE') [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.35, 'sawtooth', 0.04, i * 0.16));
    else this.tone(740, 0.08, 'sine', 0.05);
  }
}

export function canvasPoint(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - r.left) * 1280 / r.width,
    y: (event.clientY - r.top) * 800 / r.height,
  };
}
export const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointerdown', e => handlers.onPoint(canvasPoint(canvas, e)));
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '5') handlers.onSelect(Number(k) - 1);
    else if (k === 'q') handlers.onAction('BURN');
    else if (k === 'w') handlers.onAction('PATCH');
    else if (k === 'e') handlers.onAction('VENT');
    else if (k === ' ') { e.preventDefault(); handlers.onConfirm(); }
    else if (k === 'enter') handlers.onEnter();
    else if (k === 'm') handlers.onMute();
  });
}

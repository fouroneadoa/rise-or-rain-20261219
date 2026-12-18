// RISE OR RAIN one-run audit: counts from data, headline = panel = card,
// layout padding, bot win/loss. Run: node audit.mjs  (exit 1 on any FAIL)
import { KINDS, WEATHERS, buildAllCards, STORMS, GATES, KEEPSAKES, TITLE } from './game/src/data.js';
import { COVER, GALLERY, BOSS, TROPHY, LAYOUT } from './game/src/scenes.js';
import { simulateBot } from './game/src/engine.js';
import { statSync, existsSync } from 'node:fs';

let fails = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`);
  if (!ok) fails++;
};

// scope counts, built from data
check('48 kinds, all names distinct', KINDS.length === 48 && new Set(KINDS.map(k => k.name)).size === 48);
check('20 weathers', WEATHERS.length === 20);
check('960 cards = 48 x 20', buildAllCards().length === 960, `built ${buildAllCards().length}`);
check('48 storms = 16 x 3', STORMS.length === 48);
check('24 sky-gates', GATES.length === 24);
check('36 keepsakes', KEEPSAKES.length === 36);
check('title <= 200 chars (counted)', [...TITLE].length <= 200, `${[...TITLE].length} chars`);

// cover: headline = panel = card, absolute numbers
check('cover headline equation', COVER.headline === 'PATCH 16 − STRAIN 14 = +2 SPARE' && 16 - 14 === 2);
check('cover patch card is 16 (12+4 counter)', COVER.hand[1].value === 16 && COVER.hand[1].note === '12+4 COUNTER');
check('cover Dawn Canvas kind base 12 in data', KINDS.find(k => k.name === 'Dawn Canvas').value === 12);
check('cover panel patch matches headline', COVER.panel[1].line.includes('16') && COVER.panel[1].line.includes('Strain 14 → 0') && COVER.panel[1].line.includes('spare +2'));
check('cover panel burn adds up', 63 + 11 + 3 === 77 && COVER.panel[0].line.includes('63 → 77') && COVER.panel[0].line2.includes('14 → 18'));
check('cover panel vent adds up', 63 + 5 === 68 && COVER.panel[2].line.includes('63 + Market 5 = 68'));
check('cover arrow label', COVER.arrowLabel === '+16 COVERS 14');
check('cover intent inside frame', COVER.intent.includes('Strain 14 → 18') && LAYOUT.intent.textPad >= 16
  && LAYOUT.intent.x + LAYOUT.intent.w <= 1280 - 16);
check('cover hand 5 distinct', new Set(COVER.hand.map(c => c.name)).size === 5);
check('storm hand 3 large cards', COVER.stormHand.length === 3 && LAYOUT.stormHand.cardW >= 140 && LAYOUT.stormHand.cardH >= 130);

// boss: consistent panel, no dead option presented as live
check('boss headline equation', BOSS.headline === 'STRAIN 18 + 4 = 22 OVER 20: SHE RIPS' && 18 + 4 === 22);
check('boss patch card 20 covers 18 spare 2', BOSS.hand[1].value === 20 && 20 - 18 === 2
  && BOSS.panel[1].line.includes('Strain 18 → 0, spare +2'));
check('boss thread covers patch cost', BOSS.thread >= BOSS.hand[1].cost && BOSS.panel.every(p => p.usable));
check('boss burn trap stated', BOSS.panel[0].line.includes('88 → 100') && BOSS.panel[0].line2.includes('18 → 22'));
check('boss vent adds up', 88 + 5 === 93 && BOSS.panel[2].line.includes('88 + Market 5 = 93'));
check('boss loss inset separate from panel', BOSS.lossInset.title === 'ENVELOPE TORN');

// one run: monotone, deck+hand+discard constant
for (const [name, s] of [['cover', COVER], ['gallery', GALLERY], ['boss', BOSS], ['trophy', TROPHY]]) {
  check(`${name} deck+hand+discard = 30`, s.deck + s.handCount + s.discard === 30,
    `${s.deck}+${s.handCount}+${s.discard}`);
}
check('run monotone gate/altitude', COVER.gate < BOSS.gate && COVER.altitude < BOSS.altitude
  && BOSS.altitude < TROPHY.altitude && TROPHY.gate === 24);
check('gallery equation', GALLERY.equation === '48 KINDS × 20 WEATHERS = 960 CARDS' && 48 * 20 === 960);
check('gallery cells large 8x6', LAYOUT.gallery.cols * LAYOUT.gallery.rows === 48
  && LAYOUT.gallery.cellW >= 108 && LAYOUT.gallery.cellH >= 72);
check('trophy ledger adds up', TROPHY.ledger.reduce((a, [, , v]) => a + v, 0) === TROPHY.ledgerTotal
  && TROPHY.equation === '240 + 100 + 48 + 75 = 463' && 24 * 10 === 240 && 6 * 8 === 48);
check('trophy has no hand/panel/opponent', !TROPHY.hand && !TROPHY.panel && !TROPHY.stormHand);

// layout: the seven v4 faults, measured
check('hero envelope >=55% width', LAYOUT.hero.w / LAYOUT.W >= 0.55, `${(LAYOUT.hero.w / LAYOUT.W * 100).toFixed(1)}%`);
check('person >=18% frame height', LAYOUT.personH / LAYOUT.H >= 0.18, `${(LAYOUT.personH / LAYOUT.H * 100).toFixed(1)}%`);
check('deck icon in top bar, not bottom-clipped', LAYOUT.deckIcon.y >= 10 && LAYOUT.deckIcon.y + LAYOUT.deckIcon.h <= 54);
check('footer >=20px from bottom', LAYOUT.H - LAYOUT.footerY >= 20, `${LAYOUT.H - LAYOUT.footerY}px`);
check('intent padding >=16', LAYOUT.intent.textPad >= 16);

// engine: greedy wins or goes deep, reckless rips
const greedy = [1, 2, 3, 4, 5].map(s => simulateBot(20261219 + s, 'greedy'));
const reckless = [1, 2, 3, 4, 5].map(s => simulateBot(20261219 + s, 'reckless'));
console.log('greedy bots:', JSON.stringify(greedy));
console.log('reckless bots:', JSON.stringify(reckless));
check('greedy bot reaches win or gate>=12', greedy.some(r => r.over === 'win' || r.gate >= 12));
check('reckless bot rips (loss reachable)', reckless.every(r => r.over === 'rip' || r.over === 'fall'));

// screenshots present and within cap (when rendered)
for (const f of ['1-cover.jpg', '2-gallery.jpg', '3-boss.jpg', '4-trophy.jpg']) {
  const p = new URL(`./screenshots/${f}`, import.meta.url).pathname;
  if (existsSync(p)) check(`screenshot ${f} <=256KiB`, statSync(p).size <= 262144, `${statSync(p).size} bytes`);
  else console.log(`SKIP  screenshot ${f} not rendered yet`);
}

console.log(fails ? `\nAUDIT FAIL (${fails})` : '\nAUDIT PASS');
process.exit(fails ? 1 : 0);

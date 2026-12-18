# RISE OR RAIN

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/fouroneadoa/rise-or-rain-20261219/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/fouroneadoa/rise-or-rain-20261219/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

**RISE OR RAIN: storm strain tears the balloon +4 a turn — burn for altitude, patch the gore, or vent and bank — 960 cards, 48 storms, 24 sky-gates, 36 keepsakes**

A dawn sky-port card game. Mai and Bà Tu ride a festival balloon through
24 sky-gates while the Mother Storm tears Strain +4 onto a named gore every
turn. The whole game is one priced panel: **BURN** a card for Altitude
(Strain still +4), **PATCH** the gore with Thread (spare patch becomes
Altitude), or **VENT** and bank your Altitude to end the leg safe.
Strain 20 rips the envelope; Altitude 100 through the Mother Gate wins.

- 960 cards = 48 original named kinds × 20 festival-weathers
- 48 storms = 16 named storm patterns × 3 tempers; the Storm AI reads you
  (burn twice and she aims at the gore you left)
- 24 sky-gates, each with one numbered law; draft 1 of 3 after each gate
- 36 keepsakes, counter suits (Canvas›Wax›Rope›Brass›Canvas, counter +4),
  thermal-lift combo, Mother Storm boss in 2 phases, seeded runs, save state

## Play

Open `game/index.html` in a desktop browser (static files, no network), or
serve locally with `node serve.ts`. Click a card, then the panel or a gore
lane; keys 1–5 select, Q burns, W patches, E vents, Space confirms,
Enter starts/restarts, M mutes the synthesized WebAudio sound.

## Verify

`node audit.mjs` checks the scope counts from data, headline = panel = card
numbers on every frame, layout padding, and that a greedy bot wins while a
reckless bot rips. Screenshots are real renders of the game code
(`?shot=cover|gallery|boss|trophy`, see `shots.json`).

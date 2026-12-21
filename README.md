# TIDE VAULT — every lock you open raises the water one mark

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/banggipalok-coder/escape-room-tide-vault/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/banggipalok-coder/escape-room-tide-vault/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A point-and-click escape room with one visible law: **every lock you open raises the
water one mark** on the vault wall. Open the 33 required locks and you walk out dry.
Open the 3 optional treasure locks too and you swim out. Your marks decide your ending.

- 6 painted rooms: Floodgate Antechamber, Pump Room, Chart Loft, Drowned Library, Engine Bilge, The Vault Door
- 36 locks: keypads with clues in plain sight, symbol dials, item locks, a ballast scale, a mirror light-beam
- 96 labelled hotspots, 29 tools carried between rooms, 3-tier hints on every lock
- Captain the parrot remembers how you treat him: feed him and he repeats the codes you need; poke him and he withholds the vault code until you earn forgiveness
- 3 endings (Dry Keeper / Wet Escape / Drowned-but-Out), timer, score, keyboard (Tab + Enter) and mouse, fully offline

## Play

Open `game/index.html` in a browser, or serve the folder: `node serve.ts` is not needed —
any static file server works. Demo states for screenshots: `?demo=1&scene=1..4`.

## Verify

- `node solver-test.mjs` — proves the 36-lock chain is completable in dependency order
- `MAKEFUN_OUTPUT_DIR=out node main.ts` — builds the make.fun dossier (Node 22, stdlib only)
- `node shots.ts` — recaptures the four 1280×800 screenshots

## Structure

`game/puzzles.js` (lock chain data) · `game/rooms.js` (rooms + hotspots) ·
`game/state.js` (water, inventory, parrot memory, endings) ·
`game/render.js` (painted canvas scenes) · `game/app.js` (interaction + puzzle panels)

MIT licensed. Built for the make.fun Best Escape Room Game bounty.

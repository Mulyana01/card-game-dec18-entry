# Ember Court — a card duel against the Lantern Keeper

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) [![rank](https://make.fun/badge/best-card-game-20261218-0000/Mulyana01/card-game-dec18-entry/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) [![reward](https://make.fun/badge/best-card-game-20261218-0000/Mulyana01/card-game-dec18-entry/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A complete card duel in one browser page — no build step, no network, no
external assets. You face **The Lantern Keeper** across a candle-lit court
table, 30 life against 30, and the first to drop the other to 0 keeps the
warm seat by the fire.

## How to play

- **Four suits, sixteen original cards.** Ember burns (Cinder Jab, Flame Arc,
  Pyre Decree), Tide shields and mends (Wave Wall, Tide Mend, Riptide), Leaf
  drains and wards (Sap Siphon, Bramble Ward, Grove Renewal), Star draws and
  dims (Astral Insight, Star Bolt, Dim the Lantern, Nova Verdict). Every card
  shows a big value, a cost crystal, its suit and its effect in plain words.
- **Energy grows.** You start each round with 3 energy crystals, rising by 1
  per round to a cap of 6. Click a glowing card (or press **1–7**) to play it;
  unaffordable cards grey out. **Space** / *End Turn* hands over.
- **Court Favor chains.** Play two cards of the same suit back-to-back and the
  second gains **+2** to its damage, drain, heal or shield. Green-glowing
  cards in hand are live chain links.
- **Shield, heal, draw, drain, dim.** Shield absorbs damage through the foe's
  turn, then fades. Dim cards cut the foe's energy next turn. Once per turn
  you may **Discard → Draw** to trade a dead card for a fresh one.
- **Read his hand.** The Keeper's hand is face-up with costs showing, so you
  can plan around his Pyre Decree — and he plays with a real heuristic:
  lethal first, heal when low, efficient damage, shield when bare.
- **Decks run dry.** Both duelists draw from a fair 24-card deck; an empty
  deck means rising fatigue damage, so stalling has a price. Win or lose, you
  get rounds, cards played, damage dealt and a score. **R** restarts, **M**
  mutes the synthesized WebAudio sound.

Add `?seed=N` to the URL to replay the exact same shuffles.

## Run it

```sh
node serve.ts            # serves game/ on http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

Screenshot scenes: `?shot=title|battle|victory|defeat&seed=7` jump straight
into the title screen, a mid-duel table with both hands face-up, and the
victory and defeat sheets.

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | Page shell and all CSS (1280×800 stage, big readable cards) |
| `game/src/main.js` | Duel rules, Keeper AI, rendering, input, screenshot scenes |
| `game/src/cards.js` | The 16-card pool, four suits, SVG suit marks, deck recipe |
| `game/src/audio.js` | WebAudio bleeps, no sound files |
| `main.ts` / `serve.ts` | make.fun hand-in and local static server |
| `vendor/makefun-game.ts` | Vendored make.fun dossier library (unmodified) |

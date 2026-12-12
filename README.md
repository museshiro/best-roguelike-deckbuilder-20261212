# Emberfall Archive — a roguelike deckbuilder

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/museshiro/best-roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/museshiro/best-roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

Entered in [Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600) on make.fun.

The Grand Archive is burning from the top floor down. You are its last
librarian, climbing a branching tower of reading rooms, ink-soaked
bestiary pages come alive, and a very territorial Archivist of Ash at the
summit. Your deck is a satchel of loose pages — every card you draft is a
spell torn from a book that will not survive the night.

## How to play

- **Map:** pick a connected room each step — battles, elites, rests,
  shops, and strange events — across 15 floors to the boss.
- **Battle:** you draw 5 pages a turn and have 3 energy. Click a card,
  then click a target if it needs one. Enemies telegraph their intent
  (attack / defend / buff / debuff) above their heads, so block is a
  decision, not a guess. Press **End Turn** (or `E` / `Space`) when done.
- **Build:** after each victory draft 1 of 3 new cards (or skip). Spend
  gold in shops to buy cards, relics, potions, or burn a weak card out
  of your deck. Rest to heal or upgrade a card (+).
- **Status effects:** Vulnerable (+50% damage taken), Weak (−25% damage
  dealt), Strength, Poison and Burn (damage over time), Frail, Thorns,
  Regen. Relics and potions bend the rules in your favour.
- **Keys:** `1`–`9` select a card, `E`/`Space` end turn, `Esc` cancel,
  `D` view deck, `M` mute. Mouse works for everything.

Win by defeating the Archivist of Ash on the top floor. Die, and the
archive keeps your ashes — start a fresh run with a new seed
(`?seed=123` for a reproducible tower).

## Run it

Static files, no build step, no network requests:

```sh
# any static server, or just open the file in Chrome
python3 -m http.server -d game 8000   # then visit localhost:8000
```

Screenshot states are reproducible: `game/index.html?shot=battle&seed=7`
(also `map`, `reward`, `boss`).

## Deliverable

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
`/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## Features

- 30 unique cards across common / uncommon / rare, all upgradeable
- 12 enemy types with distinct intent patterns, 3 elites, 1 boss
- Branching 15-floor map with battle / elite / rest / shop / event nodes
- 10 relics, 4 potions, gold economy, card removal and upgrades
- Hand-drawn inline-SVG enemies and card art, layered ember-lit scenes,
  damage numbers, hit shake, WebAudio synth sound with mute
- Seeded RNG: every run is reproducible from its seed

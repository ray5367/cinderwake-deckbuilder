# CINDERWAKE — 72 cards · 36 foes · 12 bosses · 15 floors · 48 relics · 24 events · 48 medals · 6 modes · 3 heroes

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ray5367/cinderwake-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ray5367/cinderwake-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder that runs offline in a desktop browser
from static files. No build step, no library, no network request.

**ONE RULE: EVERY CARD YOU BURN MAKES THE NEXT ONE HIT HARDER.**

Burned cards feed **Ember** stacks. Every attack you play hits for +1
per Ember, so the deck you destroy is the weapon you swing. The ledger
remembers every card you burned — and pays score for each one.

Score formula, printed in game: `×96 = EMBER 8 × BURNED 4 × FLOOR 3`.

## How to play

- Pick 1 of 3 heroes (Wren the Ash Pilgrim, Marl the Tide Warden,
  Sable the Void Thief) and 1 of 6 modes (Standard, Emberstorm, Iron
  Ledger, Draft, Daily Seed, Ascension).
- Climb a branching map of 15 floors across 3 acts. Rooms: battles,
  elites, shops, rest sites, events, treasure — and a boss on floor 15
  that ends the run, one way or the other.
- Combat: 5-card hand, 3 energy orbs, draw/discard/burn piles, block,
  poison, vulnerable, weak, powers, potions, and enemies whose next
  intent is always shown (attack, multi-hit, block, buff, debuff,
  poison) with a total incoming-damage warning.
- After each battle, draft 1 of 3 cards (or skip to stay lean).
  Elites and treasure rooms grant relics; shops sell cards, relics and
  potions and will remove a card from your deck; rests heal or upgrade.
- Win or die, the results ledger breaks your score down by source,
  grades it S–D, counts medals, and names exactly why you died.
  `R` is an instant restart.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Play cards, pick rooms, target foes, buy, choose |
| `1`–`9` | Play the card in that hand slot |
| `Enter` | Begin run / end turn |
| `C` / `D` | Codex / deck view |
| `M` | Mute |
| `R` | Instant restart on the results screen |
| `Esc` | Close overlay |

## Content (counted from the data tables, printed on every screen)

- **72 cards** — 24 verbs × 3 tiers across Ember, Tide, Thorn and Void
  suits: attacks, skills and powers, burn effects, Ember scaling,
  executes, card draw, energy, healing, gold theft.
- **36 foes** — 12 archetypes returning Drowned and Crowned in acts
  II–III, each with a telegraphed intent pattern and a tactic line.
- **12 bosses** — 4 named bosses × 3 strengths; one waits on floor 15.
- **48 relics** — 16 families × 3 rarities, all wired into the engine
  (starting Ember, burn-draw, thorns, death-save, shop discounts…).
- **24 events**, **6 potions**, **48 medals**, **6 modes**, **3 heroes**
  with distinct starting decks.
- Synthesised WebAudio SFX and an ember-pad music director. Zero audio
  files, zero image files: the look is ink-black, ember gold and suit
  glyphs.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `dossier.json` with the vendored
make.fun library in `vendor/makefun-game.ts` (copied from the kit
unchanged). Outside the grader:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged deterministically with `?shot=1..4`
(combat, map, codex, results ledger) via `game/src/shots/stageShot.js`;
each is a real engine state rendered by the game's own code.

## Layout

```
main.ts                  hand-in program (Node 22)
serve.ts                 local static server
game/index.html          shell
game/style.css           ink-and-ember look
game/src/main.js         boot, input, actions
game/src/sim/engine.js   map gen, combat, rewards, score ledger
game/src/content/        cards.js · foes.js · relics.js (scope tables)
game/src/ui/render.js    every screen, scope bar, intents, codex
game/src/audio/synth.js  WebAudio SFX + music director
game/src/shots/          deterministic screenshot staging
screenshots/             4 staged renders, 1024×640
vendor/makefun-game.ts   kit library, unchanged
```

MIT licensed. Original idea, names, art direction and sounds.

# Turkey Run Game

[![rank](https://make.fun/badge/turkey-run-game-01/chiidaichii1-boop/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/chiidaichii1-boop/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)
[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)

**The Great Thanksgiving Escape** — a complete, original 2D turkey escape
game that plays offline in a desktop browser from its own static files.
No network requests, no libraries, no build step: just open `game/index.html`.

Thanksgiving is coming — and you are the dinner. You are a plump brown
turkey sprinting away from the farm, chased every step by the farmer with
his pitchfork. Jump the fences, slide under the swinging carving knives,
time the breathing ovens in the kitchen, snatch corn for points, and dive
into a haystack to lose the farmer's trail. Survive 1000 metres of
farmyard, barn and kitchen to reach the forest and escape.

## How to play

- **SPACE / W / ↑ / click** — jump
- **S / ↓ (hold)** — slide low under blades; hold it beside a haystack to hide
- **P** — pause, **M** — mute, **R** — restart after the run ends

Three stumbles and the farmer grabs you — **CAUGHT!** Reach 1000 m and
you are free — **ESCAPED!** Corn is worth 50 points, each new stage pays
a 250-point bonus, and your best score is remembered between runs.

## What is in the game

- A title screen, a live run with a HUD (score, distance, stage, hearts,
  and the farmer's closeness), and end screens for caught and escaped,
  each with a restart.
- A farmer who chases, lunges closer on every stumble, and shouts when
  he is nearly on you — plus a hide-in-the-hay escape valve.
- Three stages that grow harder: the Farmyard, the Barn, and the Kitchen,
  with their own palettes, scenery, and hazards (fences, swinging carving
  knives, fire-breathing ovens).
- Synthesized WebAudio sound (jump chirps, corn plucks, gobbles, a sad
  trombone for capture, a fanfare for escape) — no audio files.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` — the page; `game/src/` is the game, one file per job:
  `config.js` (tuning and stages), `random.js` (seeded RNG), `audio.js`
  (synthesized sounds), `input.js` (keyboard and mouse), `turkey.js`
  (the player), `farmer.js` (the chaser), `hazards.js` (fences, knives,
  ovens, corn, haystacks), `world.js` (scrolling, spawning, collisions),
  `render.js` (backgrounds, HUD, screens), `main.js` (state machine and loop).
- `screenshots/` — real renders of the game's own code: the run, the title
  screen, the kitchen stage, and the caught end screen.

## Run it

Serve `game/` with any static server and open it in desktop Chrome, e.g.
`python3 -m http.server` inside `game/`, then play at
http://localhost:8000. Screenshot scenes render one fixed frame each:
`?scene=title`, `?scene=play`, `?scene=barn`, `?scene=kitchen`,
`?scene=caught`, `?scene=escaped`.

To hand the entry in locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.

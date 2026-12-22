# Twin Windows — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lyl20250610/twin-windows-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lyl20250610/twin-windows-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two windows, one street — and a handful of quiet lies.

**Twin Windows** is a spot-the-difference game with six hand-drawn
storybook scenes. Every scene is painted twice by the same code: once
plain, once with a set of small betrayals switched on. A bakery sign
changes its word, a buoy vanishes, the station clock jumps an hour,
one lantern in the string turns blue. Click each spot where the twins
disagree before the clock runs out.

## The scenes

1. **Dawn on Baker's Row** — big, friendly differences to learn on.
2. **Harbor at Dusk** — boats, a lighthouse and one missing buoy.
3. **The Glasshouse** — warm air, green leaves, quiet tricks.
4. **The Night Market** — lantern light hides as much as it shows.
5. **Snowy Station** — the evening train, and ten small lies.
6. **Rooftop Garden** — last light over the city. Look closely.

## How it plays

- Click either panel; a gold ring with a check badge marks each find
  on both sides, and the big counter counts down what remains.
- Finds score 100 plus 25 per combo link. A miss costs 30 points and
  5 seconds and breaks the combo.
- Three hints per scene pulse a dashed ring around a hiding spot.
- Rest the mouse (or hold Shift) for a magnifier lens with a ghost
  ring on the twin panel. Arrow keys / WASD + Tab + Enter play fully
  from the keyboard.
- Finish fast and clean for three stars; progress and best scores
  persist between visits. All sound is synthesized with WebAudio —
  no audio files, no images, no network requests.

## Run it

Serve the `game/` folder with any static file server and open it in a
desktop browser:

```sh
python3 -m http.server --directory game 8931
# then open http://localhost:8931/
```

Rules tests (pure logic, no browser):

```sh
node --test tests/state.test.mjs
```

## Layout

- `game/index.html` — page, HUD and styling.
- `game/src/scenes.js` — the six scenes; each `paint(ctx, variants)`
  draws both panels, variant ids are the differences.
- `game/src/paint.js` — storybook drawing primitives (cats, lamps,
  lanterns, awnings…).
- `game/src/state.js` — pure rules: clicks, hints, scoring, stars.
- `game/src/main.js` — rendering, input, magnifier, overlays.
- `game/src/audio.js` — synthesized sound effects.
- `main.ts` — hands the game in: copies `game/` and `screenshots/`
  to the output and writes `dossier.json` via `vendor/makefun-game.ts`.

MIT licensed. Built for the make.fun "best spot the difference game"
bounty.

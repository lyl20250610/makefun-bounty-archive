# Lantern Tide 🏮

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/lyl20250610/lantern-tide-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/lyl20250610/lantern-tide-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

One harbour, twelve fish, and a night market that pays in coin. Lantern Tide is a
complete fishing game that runs offline in a desktop browser from static files —
no build step, no network requests, no libraries. Every fish, lantern and ripple
is drawn in code; every sound is synthesised with WebAudio.

Entered in make.fun's [best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).

## How to play

Serve the `game/` folder with any static server, or run `node serve.ts` and open
http://localhost:8080.

- **Aim** with the mouse over the water; farther marks hold bigger fish.
- **Cast**: hold mouse or SPACE to charge, release in the gold zone for a perfect cast.
- **Watch**: fish circle the bait underwater. Small dips are nibbles — wait.
- **Hook**: when ❗ bursts over the bobber, click or tap SPACE fast.
- **Fight**: hold to reel, release to ease off, keep the tension needle in the
  green. A running fish means let go; a thrashing fish means lean with A / D;
  a tired fish is your chance to reel hard. Too long in the red snaps the line,
  a slack line during a run shakes the hook.
- **Spots**: keys 1 / 2 / 3 — Reed Shallows, Lantern Pier, and the Deep Channel
  (rent the mooring once, then chase heavy fish in cold black water).
- **The day**: 12 casts from 17:00 to 23:00. Dusk and night bring different
  species. Beat the coin goal, spend earnings at the night-market stall (**B**)
  on rod, reel, line, lantern and bait upgrades, and fill the harbour log (**L**)
  with all twelve species. **H** help, **M** mute. Progress saves locally.

## Layout

- `game/` — the playable game (`index.html` + ES modules under `game/src/`,
  one job per file: species data, fish art, scenery, interface, gameplay, audio)
- `screenshots/` — four real renders of the game (`?shot=cover|bite|catch|shop`
  poses the live game for each frame)
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the kit's vendored `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server for play-testing

## License

MIT — see `LICENSE`.

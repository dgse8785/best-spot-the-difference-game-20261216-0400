# Lantern Twins

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dgse8785/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dgse8785/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A spot-the-difference hunt across four hand-painted (in code) picture-postcard
places: a harbor at dawn, a forest camp, a night market and an observatory.
Each level shows two near-identical pictures side by side; click either one
where they differ before the lanterns dim. Six levels, 5–8 differences each,
hints, streak scoring, wrong-click time penalties and synthesised sound.

## Play

Serve the `game/` folder with any static HTTP server, or:

```sh
node serve.ts
# open http://localhost:8080
```

Mouse: click a difference on either picture. Keyboard: arrow keys move the
ring, Enter marks, Tab swaps picture, H for a hint, R to restart, M for sound.

## Layout

- `game/index.html`, `game/style.css` — page frame and HUD
- `game/src/paint.js` — every brush stroke: houses, boats, lanterns, cats…
- `game/src/scenes.js` — the four scenes and six levels of differences
- `game/src/main.js` — game flow, timer, scoring, markers, input
- `game/src/audio.js` — WebAudio-synthesised chimes (no audio files)
- `main.ts` — make.fun hand-in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`

Entered in the make.fun bounty
[best-spot-the-difference-game-20261216-0400](https://make.fun/c/best-spot-the-difference-game-20261216-0400).

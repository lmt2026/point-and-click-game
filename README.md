# The Last Light of Gull Rock

[![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point and click adventure that plays offline in a desktop
browser from static files. Built for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The story

Evening on Gull Rock. The lighthouse lamp has gone dark, and the supply ship is
due before midnight. You are Wren, the keeper's apprentice. Relight the lamp —
wick, oil, then a spark — before the ship reaches the rocks.

## How to play

- **Click a glowing spot** to walk over and look at it, take it, talk to it, or use it.
- **Click an item in your satchel**, then click something in the world to use it there.
- **Keys 1–4** pick satchel items, **H** asks for a hint, **Esc** puts an item away.
- Old Finn remembers what you have done — his advice changes as you progress.

Three scenes, one puzzle chain: find the spare key, open the cottage, search the
workshop for a wick and a flint, oil the stuck hatch, climb to the lamp room and
light the great lens. The ending scores your time and clicks.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: every picture is painted in code on a canvas, every
sound is synthesized with WebAudio.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `game/index.html` — the page
- `game/src/config.js` — shared constants and palette
- `game/src/art.js` — every picture, painted in code (scenes, characters, icons)
- `game/src/data.js` — items, scenes, hotspots, dialogue and the puzzle chain
- `game/src/state.js` — the game state
- `game/src/engine.js` — walking, clicking, using items, scenes, winning
- `game/src/dialogue.js` — the dialogue box with typewriter reveal
- `game/src/render.js` — one frame: scene, hotspots, HUD, inventory, dialogue
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized sound effects and sea ambience
- `game/src/shots.js` — screenshot staging through the real game
- `game/src/main.js` — bootstrap and frame loop
- `screenshots/` — four real renders of the game

## License

MIT — see [LICENSE](LICENSE).

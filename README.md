# twin-lanterns

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/juliocafefs/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/juliocafefs/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** is a spot-the-difference game under a string of festival
lanterns. Two near-identical pictures sit side by side; click either one
wherever they differ and the spot is ringed on both, with a counter that
always says how many remain.

- Five original hand-drawn canvas scenes — Harbor Dawn, Night Market,
  Forest Cottage, Snow Village and Underwater Garden — each with 8–9
  differences (a blushing sun, a white cat, a flipped carrot, a gem rising
  from a treasure chest…)
- Every scene is genuinely re-drawn for the right-hand picture, so changed
  colours, missing owls and extra flags keep clean edges and shading
- Timer with a shrinking bar, wrong guesses cost 5 seconds, streak bonuses,
  glowing-lantern hints that cost points, and time + accuracy bonuses
- Stars, campaign score with a saved best, and scenes that unlock as you go
- Mouse, touch, or a mirrored keyboard crosshair (arrows + Enter);
  H hint, P pause, R restart, M mute
- WebAudio synth chimes, no assets, no network requests, plain static files

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

## License

MIT — see [LICENSE](LICENSE).

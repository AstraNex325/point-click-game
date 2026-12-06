# The Last Light

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/AstraNex325/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/AstraNex325/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure that plays offline in a desktop
browser from static files. No libraries, no network requests, no downloaded
assets: every scene is painted procedurally on canvas, and every sound is a
WebAudio oscillator beep made in code.

## The story

Mara keeps the lighthouse on Gull Rock. A storm is coming, the great lamp is
dark, and a ship is out in the black water heading for the rocks. Relight the
beacon before midnight.

## How to play

Explore the keeper's room with the mouse. Click things that glint — the desk
drawer, the locked cabinet, the great lamp, the matchbox on the mantel, the
storm window, Mara herself. Objects you pick up land in the inventory strip
at the bottom; click one to take it in hand, then click where to use it.

The chain, in short: the **brass key** in the desk drawer opens the cabinet;
the **oil can** inside oils the lamp; the **matches** on the mantel light it.
About two minutes, start to beacon.

## Controls

- **Mouse:** click a hotspot to examine or use it; click an inventory object
  to take it in hand (click again to put it away).
- **1–6:** choose an inventory object.
- **Tab / Shift+Tab:** move between hotspots (the gold ring shows the focus).
- **Space / Enter:** use the focused hotspot; start the game from the title.
- **Esc:** put the item in hand away.
- **R:** play again from the ending screen.

## Screenshots

The three screenshots under `screenshots/` are real renders of this game's own
code, staged deterministically with `?shot=start|play|end&seed=1` — the same
seed paints the same frame on every load.

## Play it locally

```sh
node serve.ts
# open http://localhost:8080
```

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/game, out/screenshots and out/dossier.json
```

## License

MIT — see [LICENSE](LICENSE).

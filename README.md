# Hisor Rally 16

[Play in the browser](https://madhamovv.github.io/Hisor-Rally/)

![Hisor Rally garage](assets/preview.jpg)

A Three.js racing game with 13 courses, six vehicles, solo time trials, personal best ghosts, and races against three bots. Choose Uzbek, English, or Russian in the garage.

## Controls

| Input | Action |
| --- | --- |
| W / ↑ | Accelerate |
| A, D / ←, → | Steer |
| S / ↓ | Brake, then hold to reverse |
| Shift | Nitro |
| Space | Drift |
| C | Switch camera |
| B | Request a pit stop on circuits |
| F | Recover with a three-second penalty |
| P / Esc | Pause or resume |
| R | Return to the garage |

Drag the vehicle in the garage to rotate it. Scroll to zoom and double-click to reset the view. Touch controls are available on mobile. Select ECO for slower devices. Records are stored in the current browser.

## Development

Run `python3 -m http.server 8000` in the project directory and open http://localhost:8000/. No build step or package installation is required. GitHub Pages serves the root of the main branch.

- `index.html` contains the interface.
- `css/style.css` controls the garage, race HUD, and responsive layout.
- `js/game.js` contains rendering, audio, physics, tracks, and opponents.
- `js/wheels.js` contains wheel geometry.
- `js/translations.js` contains the main translation dictionary.

## Third-party credits

[Three.js r160](js/vendor/LICENSE.txt) is distributed under the MIT license. [Barlow Condensed](assets/fonts/OFL.txt) is distributed under the SIL Open Font License 1.1. Both are bundled locally.

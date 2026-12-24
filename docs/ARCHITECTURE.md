# Architecture

- `index.html`: page shell, instructions, HUD, dial, mirror and action controls.
- `styles.css`: premium amber visual system and responsive layout.
- `game.js`: game state, level definitions, simulation, hazards and Canvas drawing.
- `.github/workflows/pages.yml`: static deployment to GitHub Pages.

The game uses a single requestAnimationFrame loop with capped delta time. Essential inputs are regular HTML controls outside the canvas.

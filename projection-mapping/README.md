# Projection Mapper

A browser-based projection mapping toolkit built with p5.js.

## What it does

Maps animated visual scenes onto any physical surface using a perspective-correct
homography warp. You define the four corners of your surface in **Calibration mode**
by dragging them to match the edges of your projected area.

## Quick start

```bash
# Any static file server works — e.g. Python
python3 -m http.server 8080

# Or Node
npx serve .
```

Then open `http://localhost:8080` in a browser connected to your projector output.

## Controls

| Key / Button | Action |
|---|---|
| `C` | Toggle calibration mode |
| `R` | Reset surface corners |
| `F` | Toggle fullscreen |
| `1` | Scene: Waves |
| `2` | Scene: Particles |
| `3` | Scene: Grid Pulse |
| `4` | Scene: Fire |

## Calibration workflow

1. Aim your projector at a surface.
2. Open the app fullscreen on the projector output.
3. Press **C** to enter calibration mode.
4. Drag the four yellow corner handles to align with the corners of your surface.
5. Press **C** again to exit — your calibration is auto-saved to `localStorage`.

## Project structure

```
projection-mapping/
├── index.html          Entry point
├── src/
│   ├── homography.js   Perspective transform math
│   ├── surface.js      Surface / control-point / warp renderer
│   └── main.js         p5 sketch, UI, scene switcher
└── scenes/
    ├── waves.js         Flowing sine wave bands
    ├── particles.js     Rising luminous particles
    ├── grid.js          Pulsing geometric grid
    └── fire.js          Cellular automata fire
```

## Adding your own scene

A scene is just a function:

```js
function myScene(g, t) {
  // g  — p5.Graphics off-screen buffer (800×600)
  // t  — elapsed time in seconds (float)
  g.background(0);
  g.fill(255);
  g.circle(g.width / 2 + Math.sin(t) * 100, g.height / 2, 80);
}

// Optional: reset any stateful arrays when the scene is switched to
myScene.reset = function () { /* ... */ };
```

Then register it in `src/main.js`:

```js
const SCENES = {
  // ... existing scenes ...
  myScene: myScene,
};
```

And add an `<option>` to the `#scene-select` in `index.html`.

## Next steps

- **Multiple surfaces** — extend `main.js` to manage an array of `Surface` objects
- **OSC / MIDI control** — drive `t` speed or scene parameters from external hardware
- **Video input** — replace the drawn scenes with `<video>` element textures
- **ofxPiMapper / MadMapper** — graduate to professional tools once you understand the fundamentals

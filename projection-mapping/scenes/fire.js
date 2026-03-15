/**
 * Scene: Fire
 * Cellular-automata fire simulation — maps onto any surface for a dramatic effect.
 * Classic demoscene technique adapted for projection mapping.
 */

let _fireBuffer = null;
let _fireCols, _fireRows;
const FIRE_SCALE = 4; // pixels per fire cell

// Fire colour palette (black → red → orange → yellow → white)
const FIRE_PALETTE = (() => {
  const pal = [];
  for (let i = 0; i < 256; i++) {
    let r, g, b;
    if (i < 64) {
      r = 0; g = 0; b = 0;
    } else if (i < 128) {
      const f = (i - 64) / 64;
      r = Math.round(f * 160); g = 0; b = 0;
    } else if (i < 192) {
      const f = (i - 128) / 64;
      r = Math.round(160 + f * 95); g = Math.round(f * 120); b = 0;
    } else {
      const f = (i - 192) / 64;
      r = 255; g = Math.round(120 + f * 135); b = Math.round(f * 255);
    }
    pal.push([r, g, b]);
  }
  return pal;
})();

function fireScene(g, t) {
  const W = g.width;
  const H = g.height;
  const cols = Math.floor(W / FIRE_SCALE);
  const rows = Math.floor(H / FIRE_SCALE);

  // (Re)initialise buffer on first call or size change
  if (!_fireBuffer || _fireCols !== cols || _fireRows !== rows) {
    _fireCols = cols;
    _fireRows = rows;
    _fireBuffer = new Uint8Array(cols * rows).fill(0);
    // Ignite the bottom row
    for (let x = 0; x < cols; x++) {
      _fireBuffer[(rows - 1) * cols + x] = 255;
    }
  }

  // Spread fire upward
  for (let y = 0; y < rows - 1; y++) {
    for (let x = 0; x < cols; x++) {
      const below = _fireBuffer[(y + 1) * cols + x];
      const decay  = Math.floor(Math.random() * 3);
      const offset = Math.floor(Math.random() * 3) - 1; // -1, 0, +1
      const tx = (x + offset + cols) % cols;
      _fireBuffer[y * cols + tx] = Math.max(0, below - decay);
    }
  }

  // Vary bottom row intensity for flicker
  for (let x = 0; x < cols; x++) {
    const flicker = Math.random() > 0.05 ? 255 : 200 + Math.floor(Math.random() * 55);
    _fireBuffer[(rows - 1) * cols + x] = flicker;
  }

  // Render to p5 graphics
  g.loadPixels();
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const val = _fireBuffer[y * cols + x];
      const [r, gr, b] = FIRE_PALETTE[val];

      // Fill the FIRE_SCALE × FIRE_SCALE block
      for (let dy = 0; dy < FIRE_SCALE; dy++) {
        for (let dx = 0; dx < FIRE_SCALE; dx++) {
          const px = (x * FIRE_SCALE + dx);
          const py = (y * FIRE_SCALE + dy);
          if (px >= W || py >= H) continue;
          const idx = 4 * (py * W + px);
          g.pixels[idx]     = r;
          g.pixels[idx + 1] = gr;
          g.pixels[idx + 2] = b;
          g.pixels[idx + 3] = 255;
        }
      }
    }
  }
  g.updatePixels();
}

fireScene.reset = function () {
  _fireBuffer = null;
};

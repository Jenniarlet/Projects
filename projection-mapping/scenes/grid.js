/**
 * Scene: Grid Pulse
 * A pulsing geometric grid — ideal for mapping onto flat architectural surfaces,
 * boxes, and building facades (think corporate/tech aesthetic).
 */

function gridScene(g, t) {
  const W = g.width;
  const H = g.height;
  const COLS = 16;
  const ROWS = 12;
  const cw = W / COLS;
  const ch = H / ROWS;

  g.background(0);
  g.colorMode(g.HSB, 360, 100, 100, 100);

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = col * cw;
      const y = row * ch;

      // Distance from centre (normalised)
      const dx = (col + 0.5) / COLS - 0.5;
      const dy = (row + 0.5) / ROWS - 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Ripple outward from centre
      const wave = Math.sin(dist * 12 - t * 3) * 0.5 + 0.5;

      // Diagonal sweep
      const sweep = Math.sin((col + row) * 0.4 - t * 2) * 0.5 + 0.5;

      const brightness = wave * 0.7 + sweep * 0.3;
      const hue = ((col / COLS) * 120 + (row / ROWS) * 60 + t * 20) % 360;
      const sat = 70 + brightness * 30;
      const bri = brightness * 80;
      const alpha = 60 + brightness * 40;

      // Cell fill
      g.fill(hue, sat, bri, alpha);
      g.noStroke();
      const pad = 2;
      g.rect(x + pad, y + pad, cw - pad * 2, ch - pad * 2, 3);

      // Bright cell border when pulsing high
      if (brightness > 0.7) {
        g.noFill();
        g.stroke(hue, 30, 100, alpha * 1.5);
        g.strokeWeight(1);
        g.rect(x + pad, y + pad, cw - pad * 2, ch - pad * 2, 3);
      }
    }
  }

  // Horizontal scan line
  const scanY = ((t * 60) % (H + 20)) - 10;
  g.noFill();
  g.stroke(180, 100, 100, 80);
  g.strokeWeight(2);
  g.line(0, scanY, W, scanY);

  // Vertical scan line (slower)
  const scanX = ((t * 30) % (W + 20)) - 10;
  g.stroke(60, 100, 100, 50);
  g.strokeWeight(1);
  g.line(scanX, 0, scanX, H);

  g.colorMode(g.RGB);
}

/**
 * Scene: Waves
 * Flowing sine wave bands — a classic projection mapping starter scene.
 * Works beautifully on curved or architectural surfaces.
 */

function waveScene(g, t) {
  const W = g.width;
  const H = g.height;

  g.background(0, 0, 20);
  g.noStroke();

  const BANDS = 12;
  const SPEED = 0.8;

  for (let band = 0; band < BANDS; band++) {
    const phase = (band / BANDS) * g.TWO_PI;
    const hue   = (band / BANDS) * 360;

    g.colorMode(g.HSB, 360, 100, 100, 100);
    g.fill(hue, 80, 90, 70);

    g.beginShape();
    g.vertex(0, H);
    for (let x = 0; x <= W; x += 4) {
      const u = x / W;
      const wave1 = g.sin(u * g.TWO_PI * 2 + t * SPEED + phase) * 40;
      const wave2 = g.sin(u * g.TWO_PI * 3 - t * SPEED * 0.7 + phase) * 20;
      const base  = H * (0.3 + (band / BANDS) * 0.5);
      g.vertex(x, base + wave1 + wave2);
    }
    g.vertex(W, H);
    g.endShape(g.CLOSE);
  }

  // Scan lines for depth
  g.colorMode(g.RGB);
  for (let y = 0; y < H; y += 4) {
    const alpha = 15 + 10 * g.sin(y * 0.05 - t * 2);
    g.stroke(0, 0, 0, alpha);
    g.strokeWeight(1);
    g.line(0, y, W, y);
  }
  g.noStroke();

  // Bright crest highlights
  g.colorMode(g.HSB, 360, 100, 100, 100);
  for (let band = 0; band < BANDS; band++) {
    const phase = (band / BANDS) * g.TWO_PI;
    const hue   = (band / BANDS) * 360;
    g.stroke((hue + 60) % 360, 40, 100, 60);
    g.strokeWeight(1.5);
    g.noFill();
    g.beginShape();
    for (let x = 0; x <= W; x += 4) {
      const u     = x / W;
      const wave1 = g.sin(u * g.TWO_PI * 2 + t * 0.8 + phase) * 40;
      const wave2 = g.sin(u * g.TWO_PI * 3 - t * 0.56 + phase) * 20;
      const base  = H * (0.3 + (band / BANDS) * 0.5);
      g.vertex(x, base + wave1 + wave2);
    }
    g.endShape();
  }

  g.colorMode(g.RGB);
}

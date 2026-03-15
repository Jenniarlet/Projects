/**
 * Scene: Particles
 * Rising luminous particles — looks great on vertical surfaces and columns.
 */

const _particles = [];
const PARTICLE_COUNT = 200;
let _particlesInit = false;

function particleScene(g, t) {
  if (!_particlesInit) {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      _particles.push(_makeParticle(g, true));
    }
    _particlesInit = true;
  }

  // Fade trail
  g.colorMode(g.RGB);
  g.background(0, 0, 0, 25);
  // Semi-transparent overlay for trail effect
  g.fill(0, 0, 0, 18);
  g.noStroke();
  g.rect(0, 0, g.width, g.height);

  // Update and draw each particle
  for (let i = 0; i < _particles.length; i++) {
    const p = _particles[i];

    // Drift
    p.x += p.vx + g.sin(t * p.freq + p.phase) * 0.8;
    p.y -= p.vy;
    p.life -= 0.4;

    // Respawn when off screen or dead
    if (p.y < -p.r * 2 || p.life <= 0) {
      _particles[i] = _makeParticle(g, false);
      continue;
    }

    const alpha = g.map(p.life, 0, p.maxLife, 0, 200);
    const size  = g.map(p.life, 0, p.maxLife, 0, p.r * 2);

    g.colorMode(g.HSB, 360, 100, 100, 255);
    g.noStroke();

    // Glow: outer soft circle
    g.fill(p.hue, 60, 90, alpha * 0.4);
    g.circle(p.x, p.y, size * 3);

    // Core
    g.fill(p.hue, 40, 100, alpha);
    g.circle(p.x, p.y, size);
  }

  g.colorMode(g.RGB);
}

function _makeParticle(g, randomY) {
  const hue = Math.random() * 60 + 180; // cool cyan-blue-purple
  return {
    x:       Math.random() * g.width,
    y:       randomY ? Math.random() * g.height : g.height + 10,
    vx:      (Math.random() - 0.5) * 0.4,
    vy:      Math.random() * 1.2 + 0.4,
    r:       Math.random() * 6 + 2,
    hue,
    phase:   Math.random() * Math.PI * 2,
    freq:    Math.random() * 2 + 0.5,
    life:    Math.random() * 180 + 60,
    maxLife: 240,
  };
}

particleScene.reset = function () {
  _particles.length = 0;
  _particlesInit = false;
};

/**
 * main.js — p5.js sketch entry point for the projection mapper.
 *
 * Manages:
 *   - The main canvas (WebGL mode for textured mesh rendering)
 *   - One or more Surface objects
 *   - Scene switching
 *   - Calibration mode toggle
 *   - Local storage persistence for corner positions
 */

// ─── Scene registry ───────────────────────────────────────────────────────────

const SCENES = {
  waves:     waveScene,
  particles: particleScene,
  grid:      gridScene,
  fire:      fireScene,
};

// ─── App state ────────────────────────────────────────────────────────────────

let surface;
let calibrating = false;
let currentScene = 'waves';
let appTime = 0;

const SCENE_W = 800;
const SCENE_H = 600;
const STORAGE_KEY = 'projmap_corners';

// ─── p5 sketch ────────────────────────────────────────────────────────────────

new p5(function (p) {

  p.setup = function () {
    const cnv = p.createCanvas(p.windowWidth, p.windowHeight, p.WEBGL);
    cnv.parent(document.body);
    p.pixelDensity(1);
    p.frameRate(60);

    surface = new Surface(p, SCENE_W, SCENE_H);

    // Restore saved calibration
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { surface.fromJSON(JSON.parse(saved)); } catch (_) {}
    }

    _bindUI();
    _updateHelp();
  };

  p.draw = function () {
    // WebGL uses a centred coordinate system; translate to top-left origin.
    p.translate(-p.width / 2, -p.height / 2);

    p.clear();
    p.background(0);

    appTime += 0.016; // ~60fps delta

    // Render scene into the off-screen buffer
    surface.renderScene(SCENES[currentScene], appTime);

    // Draw the warped surface onto the main canvas
    surface.draw();

    // Overlay calibration UI on top
    if (calibrating) {
      p.push();
      p.resetShader();
      surface.drawCalibration();
      p.pop();
    }
  };

  // ─── Mouse ─────────────────────────────────────────────────────────────────

  p.mousePressed = function () {
    if (!calibrating) return;
    const mx = p.mouseX - p.width / 2 + p.width / 2;  // already screen coords
    const my = p.mouseY - p.height / 2 + p.height / 2;
    surface.mousePressed(p.mouseX, p.mouseY);
  };

  p.mouseDragged = function () {
    if (!calibrating) return;
    surface.mouseDragged(p.mouseX, p.mouseY);
  };

  p.mouseReleased = function () {
    surface.mouseReleased();
    if (calibrating) _saveCorners();
  };

  // ─── Keyboard ──────────────────────────────────────────────────────────────

  p.keyPressed = function () {
    if (p.key === 'c' || p.key === 'C') _toggleCalibration();
    if (p.key === 'r' || p.key === 'R') _resetSurface();
    if (p.key === 'f' || p.key === 'F') _toggleFullscreen();
    if (p.key === '1') _setScene('waves');
    if (p.key === '2') _setScene('particles');
    if (p.key === '3') _setScene('grid');
    if (p.key === '4') _setScene('fire');
  };

  p.windowResized = function () {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
  };

  // ─── Helpers ───────────────────────────────────────────────────────────────

  function _toggleCalibration() {
    calibrating = !calibrating;
    document.getElementById('btn-calibrate').classList.toggle('active', calibrating);
    _updateHelp();
  }

  function _resetSurface() {
    localStorage.removeItem(STORAGE_KEY);
    surface = new Surface(p, SCENE_W, SCENE_H);
  }

  function _setScene(name) {
    currentScene = name;
    document.getElementById('scene-select').value = name;
    // Reset scene-specific state if needed
    if (SCENES[name].reset) SCENES[name].reset();
  }

  function _toggleFullscreen() {
    const fs = p.fullscreen();
    p.fullscreen(!fs);
  }

  function _saveCorners() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(surface.toJSON()));
  }

  function _updateHelp() {
    const el = document.getElementById('help-text');
    if (calibrating) {
      el.textContent = 'CALIBRATION  •  drag corners to align  •  [C] exit  •  [R] reset';
    } else {
      el.textContent = '[C] calibrate  •  [1-4] scenes  •  [F] fullscreen';
    }
  }

  function _bindUI() {
    document.getElementById('btn-calibrate').addEventListener('click', _toggleCalibration);
    document.getElementById('btn-reset').addEventListener('click', _resetSurface);
    document.getElementById('btn-fullscreen').addEventListener('click', _toggleFullscreen);
    document.getElementById('scene-select').addEventListener('change', e => {
      _setScene(e.target.value);
    });
  }
});

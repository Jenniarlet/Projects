/**
 * Surface — a single projection surface defined by 4 corner control points.
 *
 * In calibration mode the corners are draggable. At runtime the scene is
 * rendered into an off-screen buffer and then warped onto the quad using the
 * homography computed from its corners.
 */

class Surface {
  /**
   * @param {p5}    p       - p5 instance
   * @param {number} w      - scene buffer width  (virtual canvas)
   * @param {number} h      - scene buffer height (virtual canvas)
   * @param {Array}  corners - [{x,y}] initial corner positions on screen
   */
  constructor(p, w, h, corners) {
    this.p = p;
    this.sceneW = w;
    this.sceneH = h;

    // Default corners: centred quad at 60% of screen
    const cw = p.width  * 0.6;
    const ch = p.height * 0.6;
    const ox = (p.width  - cw) / 2;
    const oy = (p.height - ch) / 2;

    this.corners = corners || [
      p.createVector(ox,      oy),       // top-left
      p.createVector(ox + cw, oy),       // top-right
      p.createVector(ox + cw, oy + ch),  // bottom-right
      p.createVector(ox,      oy + ch),  // bottom-left
    ];

    this.homography = new Homography();
    this._updateHomography();

    // Off-screen graphics buffer for the scene
    this.buffer = p.createGraphics(w, h);

    // Calibration state
    this.dragging = null;
    this.HANDLE_R = 10;
    this.MESH_RES = 30; // grid subdivisions for warp mesh
  }

  // ─── Public API ──────────────────────────────────────────────────────────────

  /** Draw the scene buffer warped onto this surface. */
  draw() {
    this._drawWarped();
  }

  /** Draw calibration handles and guides. */
  drawCalibration() {
    const p = this.p;

    // Draw warp grid overlay
    p.stroke(0, 255, 255, 60);
    p.strokeWeight(1);
    p.noFill();

    const N = this.MESH_RES;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      // Horizontal lines
      const rowPts = [];
      for (let j = 0; j <= N; j++) {
        rowPts.push(this.homography.map(j / N, u));
      }
      p.beginShape();
      rowPts.forEach(pt => p.vertex(pt.x, pt.y));
      p.endShape();

      // Vertical lines
      const colPts = [];
      for (let j = 0; j <= N; j++) {
        colPts.push(this.homography.map(u, j / N));
      }
      p.beginShape();
      colPts.forEach(pt => p.vertex(pt.x, pt.y));
      p.endShape();
    }

    // Draw corner outline
    p.stroke(0, 255, 255, 180);
    p.strokeWeight(1.5);
    p.noFill();
    p.beginShape();
    this.corners.forEach(c => p.vertex(c.x, c.y));
    p.endShape(p.CLOSE);

    // Draw corner handles
    this.corners.forEach((c, i) => {
      const isActive = this.dragging === i;
      p.fill(isActive ? p.color(0, 255, 255) : p.color(255, 255, 0));
      p.stroke(0);
      p.strokeWeight(1.5);
      p.circle(c.x, c.y, this.HANDLE_R * 2);

      // Label
      p.noStroke();
      p.fill(0);
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(10);
      p.text(i + 1, c.x, c.y);
    });
  }

  /** Render the scene function into the off-screen buffer. */
  renderScene(sceneFn, time) {
    const g = this.buffer;
    g.clear();
    sceneFn(g, time);
  }

  // ─── Mouse interaction ────────────────────────────────────────────────────────

  mousePressed(mx, my) {
    for (let i = 0; i < this.corners.length; i++) {
      const c = this.corners[i];
      if (this.p.dist(mx, my, c.x, c.y) < this.HANDLE_R + 4) {
        this.dragging = i;
        return true;
      }
    }
    return false;
  }

  mouseDragged(mx, my) {
    if (this.dragging !== null) {
      this.corners[this.dragging].set(mx, my);
      this._updateHomography();
      return true;
    }
    return false;
  }

  mouseReleased() {
    this.dragging = null;
  }

  // ─── Serialise / restore ─────────────────────────────────────────────────────

  toJSON() {
    return this.corners.map(c => ({ x: c.x, y: c.y }));
  }

  fromJSON(data) {
    data.forEach((pt, i) => this.corners[i].set(pt.x, pt.y));
    this._updateHomography();
  }

  // ─── Private ─────────────────────────────────────────────────────────────────

  _updateHomography() {
    this.homography.computeFromQuad(this.corners.map(c => ({ x: c.x, y: c.y })));
  }

  /**
   * Warp the scene buffer onto the quad by sampling a dense mesh.
   * We subdivide the quad into triangles and texture each one with the
   * corresponding region of the off-screen buffer — p5's built-in texture()
   * does the rest.
   */
  _drawWarped() {
    const p = this.p;
    const N = this.MESH_RES;
    const buf = this.buffer;

    p.noStroke();
    p.texture(buf);
    p.textureMode(p.NORMAL); // UV in [0,1]

    for (let row = 0; row < N; row++) {
      const v0 = row / N;
      const v1 = (row + 1) / N;

      p.beginShape(p.TRIANGLE_STRIP);
      for (let col = 0; col <= N; col++) {
        const u = col / N;

        const pt0 = this.homography.map(u, v0);
        p.vertex(pt0.x, pt0.y, 0, u, v0);

        const pt1 = this.homography.map(u, v1);
        p.vertex(pt1.x, pt1.y, 0, u, v1);
      }
      p.endShape();
    }
  }
}

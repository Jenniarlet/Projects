/**
 * Homography — maps a unit square [0,1]x[0,1] to an arbitrary quad.
 *
 * Given four destination corner points (the surface you're projecting onto),
 * this computes the 3x3 perspective transform matrix so every pixel from your
 * scene is placed at the right warped position.
 *
 * Reference: "Projective Mappings for Image Warping" — Paul Heckbert 1999
 */

class Homography {
  constructor() {
    this.matrix = null;
  }

  /**
   * Compute H from unit-square corners to destination quad corners.
   * dst: [topLeft, topRight, bottomRight, bottomLeft] each {x, y}
   */
  computeFromQuad(dst) {
    // Source is a unit square
    const src = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ];
    this.matrix = this._compute(src, dst);
    return this;
  }

  /**
   * Map a normalized point (u,v in [0,1]) to screen (x,y).
   */
  map(u, v) {
    if (!this.matrix) return { x: u, y: v };
    const h = this.matrix;
    const w = h[6] * u + h[7] * v + h[8];
    return {
      x: (h[0] * u + h[1] * v + h[2]) / w,
      y: (h[3] * u + h[4] * v + h[5]) / w,
    };
  }

  // ─── Internal ────────────────────────────────────────────────────────────────

  _compute(src, dst) {
    // Build the 8x8 linear system Ah = b to solve for the 8 homography params.
    const A = [];
    const b = [];

    for (let i = 0; i < 4; i++) {
      const { x: sx, y: sy } = src[i];
      const { x: dx, y: dy } = dst[i];

      A.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy]);
      b.push(dx);

      A.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy]);
      b.push(dy);
    }

    const h = this._gaussianElim(A, b);
    // Append implicit h[8] = 1
    h.push(1);
    return h;
  }

  _gaussianElim(A, b) {
    const n = b.length;
    // Augmented matrix
    const M = A.map((row, i) => [...row, b[i]]);

    for (let col = 0; col < n; col++) {
      // Partial pivoting
      let maxRow = col;
      for (let row = col + 1; row < n; row++) {
        if (Math.abs(M[row][col]) > Math.abs(M[maxRow][col])) maxRow = row;
      }
      [M[col], M[maxRow]] = [M[maxRow], M[col]];

      const pivot = M[col][col];
      if (Math.abs(pivot) < 1e-10) continue;

      for (let row = 0; row < n; row++) {
        if (row === col) continue;
        const factor = M[row][col] / pivot;
        for (let k = col; k <= n; k++) {
          M[row][k] -= factor * M[col][k];
        }
      }
    }

    return M.map((row, i) => row[n] / row[i]);
  }
}

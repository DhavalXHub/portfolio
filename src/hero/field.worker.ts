/** Works out how far each point of the name is from its nearest edge, away from the main thread so the page stays quick. */
export interface Field {
  id: number;
  grid: Float32Array;
  w: number;
  h: number;
}

/** One line of a distance transform (Felzenszwalb and Huttenlocher) that also remembers which point was nearest. */
function pass(cost: Float32Array, near: Int32Array, v: Int32Array, z: Float32Array, n: number) {
  let k = -1;
  for (let q = 0; q < n; q++) {
    if (cost[q] >= 1e12) continue;
    let s = -1e20;
    while (k >= 0) {
      const r = v[k];
      s = (cost[q] - cost[r] + q * q - r * r) / (2 * (q - r));
      if (s > z[k]) break;
      k--;
    }
    if (k < 0) s = -1e20;
    v[++k] = q;
    z[k] = s;
  }
  if (k < 0) return false;
  for (let q = 0, i = 0; q < n; q++) {
    while (i < k && z[i + 1] < q) i++;
    near[q] = v[i];
  }
  return true;
}

function smooth(from: Float32Array, to: Float32Array, step: number, n: number) {
  for (let i = step; i < n - step; i++) to[i] = (from[i - step] + 2 * from[i] + from[i + step]) / 4;
}

function measure(px: Uint8ClampedArray, w: number, h: number, fs: number) {
  const ink = new Float32Array(w * h);
  const spare = new Float32Array(w * h);
  for (let i = 0; i < ink.length; i++) ink[i] = px[i * 4 + 3] / 255;
  // Soften the outline by about a pixel first: that is what lets the edge be placed between pixels.
  for (let i = 0; i < 3; i++) {
    smooth(ink, spare, 1, w * h);
    smooth(spare, ink, w, w * h);
  }
  const grid = new Float32Array(w * h);
  // Points beside the outline: which way it faces there, and how far away it is.
  const nx = new Float32Array(w * h);
  const ny = new Float32Array(w * h);
  const off = new Float32Array(w * h);
  const edge = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (Math.abs(ink[i] - 0.5) > 0.3) continue;
      const gx = (ink[i + 1] - ink[i - 1]) / 2;
      const gy = (ink[i + w] - ink[i - w]) / 2;
      const len = Math.hypot(gx, gy);
      if (len < 0.08) continue;
      edge[i] = 1;
      nx[i] = gx / len;
      ny[i] = gy / len;
      off[i] = Math.max(-1.5, Math.min(1.5, (ink[i] - 0.5) / len));
    }
  const n = Math.max(w, h);
  const cost = new Float32Array(n);
  const near = new Int32Array(n);
  const v = new Int32Array(n);
  const z = new Float32Array(n);
  const nearY = new Int32Array(w * h).fill(-1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) cost[y] = edge[y * w + x] ? 0 : 1e12;
    if (pass(cost, near, v, z, h)) for (let y = 0; y < h; y++) nearY[y * w + x] = near[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const e = nearY[y * w + x];
      cost[x] = e < 0 ? 1e12 : (y - e) ** 2;
    }
    if (!pass(cost, near, v, z, w)) continue;
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (ink[i] < 0.2) continue;
      const ex = near[x];
      const q = nearY[y * w + ex] * w + ex;
      const dx = x - ex;
      const dy = y - nearY[y * w + ex];
      const straight = Math.hypot(dx, dy);
      // Measure to the edge line itself, except round a corner, where the corner point is nearest.
      const flat = dx * nx[q] + dy * ny[q];
      const t = flat < 0 || straight < 2 ? 1 : Math.min(1, Math.max(0, (flat / straight - 0.94) / 0.04));
      grid[i] = Math.max(0, flat * t + straight * (1 - t) + off[q]) / fs;
    }
  }
  smooth(grid, spare, 1, w * h);
  smooth(spare, grid, w, w * h);
  return grid;
}

self.onmessage = ({ data: { id, px, w, h, fs } }: MessageEvent<{ id: number; px: Uint8ClampedArray; w: number; h: number; fs: number }>) => {
  const grid = measure(px, w, h, fs);
  postMessage({ id, grid, w, h } satisfies Field, { transfer: [grid.buffer] });
};

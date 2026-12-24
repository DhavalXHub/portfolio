import type { WorldId } from '../site/work';

export interface SceneState {
  /** seconds */
  t: number;
  /** 0 = letter, 1 = open window */
  a: number;
  /** pointer inside the tile, or null */
  p: { x: number; y: number } | null;
  seed: number;
}
type Ctx = CanvasRenderingContext2D;
type Scene = (c: Ctx, w: number, h: number, s: SceneState) => void;

const FONT = "'Schibsted Grotesk Variable', sans-serif";
const rand = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

let grit: HTMLCanvasElement | null = null;
function asphalt(c: Ctx) {
  if (!grit) {
    grit = document.createElement('canvas');
    grit.width = grit.height = 160;
    const g = grit.getContext('2d')!;
    g.fillStyle = '#202327';
    g.fillRect(0, 0, 160, 160);
    for (let i = 0; i < 2600; i++) {
      const v = rand(i + 9);
      g.fillStyle = v > 0.5 ? `rgba(255,255,255,${(v - 0.5) * 0.24})` : `rgba(0,0,0,${(0.5 - v) * 0.6})`;
      const r = 0.6 + rand(i * 3) * 1.4;
      g.fillRect(rand(i * 5) * 160, rand(i * 7) * 160, r, r);
    }
  }
  return c.createPattern(grit, 'repeat')!;
}

export function blob(c: Ctx, x: number, y: number, r: number, seed: number, squash = 0.7) {
  c.beginPath();
  for (let i = 0; i <= 22; i++) {
    const k = i % 22;
    const angle = (k / 22) * Math.PI * 2;
    const rr = r * (0.8 + rand(seed * 13 + k) * 0.34);
    c.lineTo(x + Math.cos(angle) * rr, y + Math.sin(angle) * rr * squash);
  }
  c.closePath();
}

export function brackets(c: Ctx, x: number, y: number, w: number, h: number, label: string, alpha: number) {
  if (alpha <= 0.01) return;
  const grow = (1 - alpha) * 26;
  x -= grow;
  y -= grow;
  w += grow * 2;
  h += grow * 2;
  const k = Math.min(18, w / 3, h / 3);
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = '#d6a85a';
  c.lineWidth = 3;
  c.beginPath();
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + h, -1, -1], [x, y + h, 1, -1]]) {
    c.moveTo(cx + dx * k, cy);
    c.lineTo(cx, cy);
    c.lineTo(cx, cy + dy * k);
  }
  c.stroke();
  c.font = `650 13px ${FONT}`;
  const tw = c.measureText(label).width + 14;
  c.fillStyle = '#d6a85a';
  c.fillRect(x - 1.5, y - 25, tw, 21);
  c.fillStyle = '#16181b';
  c.textBaseline = 'middle';
  c.fillText(label, x + 5.5, y - 14);
  c.restore();
}

export function drawRoad(c: Ctx, w: number, h: number, scroll: number) {
  c.fillStyle = asphalt(c);
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#d6a85a';
  const lane = Math.max(7, w * 0.05);
  const dash = 64;
  for (let y = (scroll % (dash * 1.6)) - dash * 1.6; y < h; y += dash * 1.6) {
    c.fillRect(w * 0.15 - lane / 2, y, lane, dash);
  }
}

const road: Scene = (c, w, h, { t, a, p, seed }) => {
  drawRoad(c, w, h, a > 0.02 ? t * 26 * a : seed * 31);
  const crackX = w * 0.42;
  const crackTop = h * 0.12;
  c.strokeStyle = '#111214';
  c.lineWidth = 3.4;
  c.lineJoin = 'round';
  c.beginPath();
  for (let i = 0; i <= 12; i++) {
    c.lineTo(crackX + (rand(seed * 7 + i) - 0.5) * 30 + i * w * 0.012, crackTop + (i / 12) * h * 0.36);
  }
  c.stroke();
  const r = Math.min(w * 0.2, h * 0.17);
  const hx = w * 0.7;
  const hy = h * 0.7;
  c.fillStyle = '#6a6358';
  blob(c, hx, hy, r * 1.14, seed);
  c.fill();
  c.fillStyle = '#141311';
  blob(c, hx, hy + 3, r * 0.92, seed);
  c.fill();
  const near = (x: number, y: number) => (p ? Math.max(0.55, 1 - Math.hypot(p.x - x, p.y - y) / (w * 0.6)) : 1);
  const lock = Math.max(0, a * 1.5 - 0.5);
  brackets(c, hx - r * 1.25, hy - r * 0.95, r * 2.5, r * 1.9, 'Pothole', lock * near(hx, hy));
  brackets(c, crackX - 26, crackTop - 6, w * 0.144 + 50, h * 0.36 + 12, 'Crack', lock * near(crackX, h * 0.3));
};

const PAGE =
  'Language models do not read raw characters or whole sentences directly. Text is first split into units from a fixed vocabulary, and each unit is mapped to an integer ID. '.split(' ');

const page: Scene = (c, w, h, { t, a, p, seed }) => {
  c.fillStyle = '#2b1a2c';
  c.fillRect(0, 0, w, h);
  c.textBaseline = 'alphabetic';
  c.font = `560 17px ${FONT}`;
  const line = 27;
  const active = p ? Math.floor(p.y / line) : Math.floor((t * 3 + seed * 3) % Math.max(1, h / line));
  let word = seed * 5;
  for (let y = 0; y * line < h + line; y++) {
    if (y === active || (a < 0.05 && y % 7 === seed % 7)) {
      c.fillStyle = '#6d4168';
      c.fillRect(0, y * line + 3, w, line - 3);
    }
    c.fillStyle = 'rgba(243,234,242,.78)';
    let x = -6 - rand(y + seed) * 24;
    while (x < w) {
      const token = PAGE[word++ % PAGE.length];
      c.fillText(token, x, y * line + 21);
      x += c.measureText(`${token} `).width;
    }
  }
  if (a > 0.3 && w > 160) {
    const show = (a - 0.3) / 0.7;
    const cw = Math.min(w - 32, 300);
    const ch = 176;
    const x = (w - cw) / 2;
    const y = Math.max(14, h * 0.4 - ch / 2) + (1 - show) * 40;
    c.save();
    c.globalAlpha = Math.min(1, show * 1.4);
    c.fillStyle = '#fff';
    c.beginPath();
    c.roundRect(x, y, cw, ch, 10);
    c.fill();
    c.fillStyle = '#16181b';
    c.font = `720 19px ${FONT}`;
    c.fillText('What is a token?', x + 16, y + 32);
    c.font = `520 14px ${FONT}`;
    ['A unit of text', 'A secret password', 'A single neuron'].forEach((option, i) => {
      const oy = y + 48 + i * 39;
      const hot = p ? p.y > oy && p.y < oy + 33 : i === 0 && t % 3 > 1.2;
      c.fillStyle = hot ? '#dfc3db' : '#e3d6e2';
      c.beginPath();
      c.roundRect(x + 12, oy, cw - 24, 33, 7);
      c.fill();
      c.fillStyle = '#16181b';
      c.fillText(option, x + 24, oy + 22);
    });
    c.restore();
  }
};

const register: Scene = (c, w, h, { t, a, p, seed }) => {
  c.fillStyle = '#15223b';
  c.fillRect(0, 0, w, h);
  const cell = 30;
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  let here = 0;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const v = rand(x * 3.1 + y * 17.7 + seed);
      const wave = a > 0.05 ? Math.sin(t * 1.6 - y * 0.42 + x * 0.2) * 0.18 * a : 0;
      const close = p ? Math.hypot(p.x - (x + 0.5) * cell, p.y - (y + 0.5) * cell) < 78 : false;
      const present = close || v + wave > 0.45;
      if (present) here++;
      c.fillStyle = present ? '#8fa9d6' : 'rgba(143,169,214,.16)';
      c.beginPath();
      c.roundRect(x * cell + 4, y * cell + 4, cell - 8, cell - 8, 6);
      c.fill();
    }
  }
  if (a > 0.3 && w > 160) {
    c.save();
    c.globalAlpha = Math.min(1, (a - 0.3) * 2);
    c.fillStyle = '#0b1326';
    c.beginPath();
    c.roundRect(16, 16, Math.min(w - 32, 212), 96, 10);
    c.fill();
    c.fillStyle = '#fff';
    c.textBaseline = 'alphabetic';
    c.font = `800 44px ${FONT}`;
    c.fillText(`${Math.round((here / (rows * cols)) * 100)}%`, 32, 66);
    c.font = `520 14px ${FONT}`;
    c.fillText('marked present', 32, 92);
    c.restore();
  }
};

export function seat(c: Ctx, x: number, y: number, size: number) {
  c.beginPath();
  c.roundRect(x, y, size, size * 0.86, [size * 0.42, size * 0.42, size * 0.14, size * 0.14]);
  c.fill();
}

const cinema: Scene = (c, w, h, { t, a, p, seed }) => {
  c.fillStyle = '#2c0e14';
  c.fillRect(0, 0, w, h);
  const size = 25;
  const gap = 8;
  const rows = Math.ceil(h / (size + gap));
  const lit = a > 0.05 ? (t * 0.55) % 1.6 : 0;
  for (let y = 0; y < rows; y++) {
    for (let x = -1; x < w / (size + gap); x++) {
      const sx = x * (size + gap) + (y % 2 ? (size + gap) / 2 : 0) + 4;
      const sy = y * (size + gap) + 5;
      const v = rand(x * 5.3 + y * 11.9 + seed);
      const near = p ? Math.hypot(p.x - sx, p.y - sy) < 84 : false;
      const on = near || (a > 0.05 ? v < 0.62 && y / rows < lit : v < 0.2);
      c.fillStyle = on ? '#e0b98a' : '#5f1d2a';
      seat(c, sx, sy, size);
    }
  }
  if (a > 0.1) {
    const tx = p ? p.x : w * (0.5 + Math.sin(t * 0.8) * 0.25);
    const beam = c.createLinearGradient(0, 0, 0, h);
    beam.addColorStop(0, `rgba(255,236,200,${0.42 * a})`);
    beam.addColorStop(1, 'rgba(255,236,200,0)');
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(w / 2 - 8, 0);
    c.lineTo(w / 2 + 8, 0);
    c.lineTo(tx + w * 0.36, h);
    c.lineTo(tx - w * 0.36, h);
    c.fill();
  }
};

/** Plates slide onto a bar as the row opens. */
const barbell: Scene = (c, w, h, { t, a, seed }) => {
  c.fillStyle = '#1c2a22';
  c.fillRect(0, 0, w, h);
  const step = 96;
  const lanes = Math.ceil(h / step) + 1;
  for (let i = 0; i < lanes; i++) {
    const lift = a * Math.sin(t * 2.4 + i * 0.9) * 13;
    const y = i * step + (h % step) / 2 + lift - 4;
    const mid = w / 2 + (rand(i + seed) - 0.5) * w * 0.12;
    c.fillStyle = '#8fa893';
    c.fillRect(mid - w, y - 4, w * 2, 8);
    const plates = 2 + Math.round(rand(i * 3 + seed) + a * 2);
    for (let k = 0; k < plates; k++) {
      const ph = 74 - k * 12;
      const off = Math.min(w * 0.16, 70) + k * 17;
      c.fillStyle = k % 2 ? '#d29a6a' : '#8fa893';
      for (const s of [-1, 1]) {
        c.beginPath();
        c.roundRect(mid + s * off - 6.5, y - ph / 2, 13, ph, 4);
        c.fill();
      }
    }
  }
};

export const SCENES: Record<WorldId, Scene> = { fitline: barbell, paventra: road, genquiz: page, academix: register, movie: cinema };

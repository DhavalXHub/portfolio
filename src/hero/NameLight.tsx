import { useEffect, useRef, useState } from 'react';
import type { Field } from './field.worker';
import { prefersReducedMotion } from '../utils/scroll';

const LINES = ['DHAVAL', 'THAKOR'];
const FACE = "'Ysabeau Variable'";
const WEIGHT = 700;

const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

// The letters are a height map: every point knows how far it is from the edge, which gives chiselled facets.
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D field;
uniform vec2 size;
uniform float scale, slope, power, reach, seed;
uniform vec3 lamp;
out vec4 color;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float dist(vec2 p){ return texture(field, p / size).r; }
float rise(vec2 p){ return dist(p) * slope; }
void main(){
  vec2 p = gl_FragCoord.xy / scale; p.y = size.y - p.y;
  float d = dist(p), h = d * slope;
  float letter = smoothstep(.15, 1.3, d);
  float e = 1.2;
  vec2 g = vec2(rise(p+vec2(e,0)) - rise(p-vec2(e,0)), rise(p+vec2(0,e)) - rise(p-vec2(0,e))) / (2.*e);
  // Fine tooling marks on the wall, a smoother finish on the letters.
  float a = noise(p*vec2(.9,.16)) + .5*noise(p*vec2(2.1,.5)), b = noise(p*.012+3.);
  vec2 rough = (vec2(noise(p*.75+9.), noise(p*.75+31.)) - .5) * mix(.17, .05, letter);
  vec3 n = normalize(vec3(-g + rough, 1.));
  vec3 to = lamp - vec3(p, h);
  float far = length(to); vec3 l = to / far;
  float fall = 1. / (1. + pow(far / reach, 2.) * 2.6);
  // Walk towards the lamp and see whether a letter stands in the way.
  float flat_ = max(length(to.xy), 1.), climb = to.z / flat_, block = 0., jit = hash(gl_FragCoord.xy + seed);
  vec2 dir = to.xy / flat_; float span = min(flat_, reach * .62);
  for (int i = 0; i < 18; i++){
    float k = (float(i) + .35 + jit) / 18.; float s = k * k * span + 1.5;
    block = max(block, (rise(p + dir*s) - h - climb*s) / (2.4 + s*.11));
  }
  float open = 1. - clamp(block, 0., 1.);
  float lit = max(dot(n, l), 0.);
  vec3 half_ = normalize(l + vec3(0,0,1));
  float shine = pow(max(dot(n, half_), 0.), mix(18., 46., letter)) * mix(.035, .85, letter);
  vec3 wall = vec3(.050,.053,.060) * (.72 + .22*a + .34*b);
  vec3 metal = vec3(.60,.59,.58) * (.9 + .1*a);
  vec3 base = mix(wall, metal, letter);
  vec3 key = vec3(1., .80, .58);
  vec3 c = (base * lit * 3.4 + shine * 1.5) * key * fall * open * power;
  // Cool light from the other side keeps the name readable everywhere.
  float rim = max(dot(n, normalize(vec3(.55,.62,.42))), 0.);
  c += base * (rim * vec3(.085,.115,.17) + vec3(.030,.034,.042)) * mix(.5, 1.25, letter) * mix(.25, 1., power);
  c = 1. - exp(-c * 1.25);
  c = pow(c, vec3(1./2.2));
  vec3 page = vec3(12.,13.,15.)/255.;
  vec2 u = p / size;
  float edge = smoothstep(0., .16, u.y) * smoothstep(1., .80, u.y) * smoothstep(0., .07, u.x) * smoothstep(1., .93, u.x);
  c = mix(page, max(c, page*.55), edge);
  color = vec4(c + (jit - .5) / 200., 1.);
}`;

/** Draws the name flat. The worker turns it into a height map. */
function drawName(W: number, H: number) {
  const fs = Math.min(1.5, Math.sqrt(460_000 / (W * H)));
  const w = Math.round(W * fs);
  const h = Math.round(H * fs);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  const wide = W > 700;
  c.font = `${WEIGHT} 100px ${FACE}`;
  const track = wide ? 5 : 3;
  const widths = LINES.map((line) => [...line].reduce((n, ch) => n + c.measureText(ch).width + track, -track));
  const cap = c.measureText('H').actualBoundingBoxAscent;
  const gap = 24;
  const size = Math.min((w * (wide ? 0.86 : 0.9)) / Math.max(...widths), (h * 0.7) / (cap * 2 + gap));
  const boxW = Math.max(...widths) * size;
  c.font = `${WEIGHT} ${100 * size}px ${FACE}`;
  c.fillStyle = '#fff';
  const top = (h - (cap * 2 + gap) * size) / 2;
  LINES.forEach((line, row) => {
    const stretch = (boxW - widths[row] * size) / (line.length - 1);
    let x = (w - boxW) / 2;
    const y = top + cap * size + row * (cap + gap) * size;
    for (const ch of line) {
      c.fillText(ch, x, y);
      x += (c.measureText(ch).width) + track * size + stretch;
    }
  });
  const px = c.getImageData(0, 0, w, h).data;
  return { px, w, h, fs, letter: (100 * size) / fs };
}

export function NameLight() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) {
      setFlat(true);
      return;
    }
    const still = prefersReducedMotion();
    const make = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      setFlat(true);
      return;
    }
    gl.useProgram(prog);
    const at = (name: string) => gl.getUniformLocation(prog, name);
    const u = { size: at('size'), scale: at('scale'), slope: at('slope'), power: at('power'), reach: at('reach'), seed: at('seed'), lamp: at('lamp') };
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, val] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, val);

    let W = 0;
    let H = 0;
    let quality = Math.min(1.5, window.devicePixelRatio || 1);
    let letter = 200;
    let ready = false;
    let dead = false;
    let visible = true;
    let raf = 0;
    let last = 0;
    let time = 0;
    let lastMove = -99;
    let slow = 0;
    let frames = 0;
    let parked = false;
    let shown = false;
    let job = 0;
    let pending = 0;
    const worker = new Worker(new URL('./field.worker.ts', import.meta.url), { type: 'module' });
    const pointer = { x: 0, y: 0 };
    const lamp = { x: 0, y: 0 };

    const setCanvas = () => {
      canvas.width = Math.max(1, Math.round(W * quality));
      canvas.height = Math.max(1, Math.round(H * quality));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const build = () => {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height || (Math.abs(box.width - W) < 1 && Math.abs(box.height - H) < 1)) return;
      W = box.width;
      H = box.height;
      const { px, w, h, fs, letter: size } = drawName(W, H);
      pending = size;
      worker.postMessage({ id: ++job, px, w, h, fs }, [px.buffer]);
    };
    worker.onmessage = ({ data }: MessageEvent<Field>) => {
      if (data.id !== job) return;
      letter = pending;
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, data.w, data.h, 0, gl.RED, gl.FLOAT, data.grid);
      setCanvas();
      if (!time) Object.assign(lamp, { x: W * 0.04, y: H * 0.3 });
      parked = false;
      shown = true;
      wake();
    };

    const draw = () => {
      // The lamp comes up slowly, like the first shot of a film.
      const up = still ? 1 : Math.min(1, time / 1.6);
      gl.uniform2f(u.size, W, H);
      gl.uniform1f(u.scale, canvas.width / W);
      gl.uniform1f(u.slope, 1.05);
      gl.uniform1f(u.power, up * up * (3 - 2 * up));
      gl.uniform1f(u.reach, Math.max(W * 0.42, letter * 1.7, 230));
      gl.uniform1f(u.seed, still ? 0 : (frames % 61) * 1.7);
      gl.uniform3f(u.lamp, lamp.x, lamp.y, letter * 0.62);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const frame = (now: number) => {
      raf = 0;
      const raw = last ? (now - last) / 1000 : 1 / 60;
      const dt = Math.min(0.05, raw);
      last = now;
      time += Math.min(0.4, raw);
      frames++;
      if (still) Object.assign(lamp, { x: W * 0.34, y: H / 2 - letter * 0.95 });
      else {
        const led = time - lastMove < 3.5;
        const s = time * 0.5 - 1.1;
        const goal = led ? pointer : { x: W * (0.5 + 0.38 * Math.sin(s)), y: H / 2 + letter * (0.75 * Math.sin(s * 0.73 + 0.4) - 0.45) };
        const k = 1 - Math.exp(-dt * (led ? 5.5 : 2.4));
        lamp.x += (goal.x - lamp.x) * k;
        lamp.y += (goal.y - lamp.y) * k;
      }
      draw();
      // Slower graphics chips get fewer pixels, and very slow ones get a still picture.
      if (frames > 3 && raw < 0.6) {
        slow = slow * 0.88 + raw * 0.12;
        if (frames % 14 === 0 && slow > 0.026) {
          if (quality > 0.55) {
            quality = Math.max(0.5, quality * 0.72);
            setCanvas();
            slow = 0;
          } else if (slow > 0.05 && time > 1.6) parked = true;
        }
      }
      if (visible && !still && !parked) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const wake = () => {
      if (!raf && visible && shown) raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      if (e.clientY > b.bottom) return;
      pointer.x = e.clientX - b.left;
      pointer.y = e.clientY - b.top;
      lastMove = time;
      wake();
    };

    const sizes = new ResizeObserver(() => ready && build());
    sizes.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    seen.observe(canvas);
    if (!still) window.addEventListener('pointermove', onMove, { passive: true });
    const lost = (e: Event) => {
      e.preventDefault();
      setFlat(true);
    };
    canvas.addEventListener('webglcontextlost', lost);
    void document.fonts.load(`${WEIGHT} 100px ${FACE}`, LINES.join('')).then(() => {
      if (dead) return;
      ready = true;
      build();
    });
    return () => {
      dead = true;
      worker.terminate();
      cancelAnimationFrame(raf);
      sizes.disconnect();
      seen.disconnect();
      window.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('webglcontextlost', lost);
      gl.deleteTexture(tex);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <div className="carved" data-flat={flat} data-built="WebGL height map with one moving lamp and real shadows">
      <canvas ref={ref} aria-hidden="true" />
      <h1 id="hero-title">
        Dhaval <span>Thakor</span>
      </h1>
    </div>
  );
}

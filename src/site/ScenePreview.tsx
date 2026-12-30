import { useEffect, useRef } from 'react';
import { SCENES } from '../hero/scenes';
import { prefersReducedMotion } from '../utils/scroll';
import { worldById, type WorldId } from './work';

/** Used until a project has a picture of its own: its first letter, in its own colours. */
const initial =
  (name: string, css: CSSStyleDeclaration): (typeof SCENES)[string] =>
  (c, w, h, { t, a }) => {
    c.fillStyle = css.getPropertyValue('--bg');
    c.fillRect(0, 0, w, h);
    c.fillStyle = css.getPropertyValue('--fg');
    c.font = `500 ${h * 0.8}px 'Ysabeau Variable', sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const gap = h * 0.85;
    for (let i = -3; i <= 3; i++) {
      c.globalAlpha = i ? 0.28 * a : 1;
      c.fillText(name[0], w / 2 + i * gap, h * 0.54 + Math.sin(t * 2.2 + i) * h * 0.08 * a);
    }
    c.globalAlpha = 1;
  };

/** The project's own picture. It moves while its row is hovered, focused, or in view on a touch screen. */
export function ScenePreview({ id, seed }: { id: WorldId; seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const row = canvas.closest('a');
    if (!row) return;
    const c = canvas.getContext('2d')!;
    const scene = SCENES[id] ?? initial(worldById(id).name, getComputedStyle(row));
    const still = prefersReducedMotion();
    const touch = window.matchMedia('(hover: none)').matches;
    let on = false;
    let amount = 0;
    let time = 0;
    let last = 0;
    let raf = 0;
    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.round(w * dpr);
      const ch = Math.round(h * dpr);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene(c, w, h, { t: time, a: amount, p: null, seed });
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      time += dt;
      const goal = on ? 1 : 0;
      amount += still ? goal - amount : (goal - amount) * (1 - Math.exp(-dt * 7));
      if (Math.abs(goal - amount) < 0.004) amount = goal;
      draw();
      if (!still && (on || amount !== goal)) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const set = (next: boolean) => {
      on = next;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const enter = () => set(true);
    const leave = () => set(false);
    const sizes = new ResizeObserver(draw);
    sizes.observe(canvas);
    const seen = new IntersectionObserver(([e]) => set(e.isIntersecting), { threshold: 0.9 });
    if (touch) seen.observe(canvas);
    else {
      row.addEventListener('pointerenter', enter);
      row.addEventListener('pointerleave', leave);
      row.addEventListener('focus', enter);
      row.addEventListener('blur', leave);
    }
    void document.fonts?.ready.then(draw);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      seen.disconnect();
      row.removeEventListener('pointerenter', enter);
      row.removeEventListener('pointerleave', leave);
      row.removeEventListener('focus', enter);
      row.removeEventListener('blur', leave);
    };
  }, [id, seed]);
  return (
    <span className="row-view" aria-hidden="true">
      <canvas ref={ref} />
    </span>
  );
}

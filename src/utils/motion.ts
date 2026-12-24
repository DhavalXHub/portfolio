import Lenis from 'lenis';
import { prefersReducedMotion } from './scroll';

let active: Lenis | null = null;
export const getActiveLenis = () => active;

/** Smooth wheel scrolling. Off for reduced motion; touch keeps its native feel. */
export function mountSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => undefined;
  const lenis = new Lenis({ autoRaf: true, lerp: 0.14 });
  active = lenis;
  return () => {
    lenis.destroy();
    if (active === lenis) active = null;
  };
}

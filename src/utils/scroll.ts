import { getActiveLenis } from './motion';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollToSection(sectionId: string): boolean {
  if (typeof document === 'undefined') {
    return false;
  }

  if (sectionId === 'home') {
    scrollToTop();
    return true;
  }

  const target = document.getElementById(sectionId);
  if (!target) {
    return false;
  }

  const reduced = prefersReducedMotion();
  const lenis = getActiveLenis();

  if (lenis && !reduced) {
    lenis.scrollTo(target, {
      offset: 0,
      duration: 1.05,
    });
    return true;
  }

  target.scrollIntoView({
    behavior: reduced ? 'auto' : 'smooth',
    block: 'start',
  });

  return true;
}

export function scrollToTop(): void {
  if (typeof window === 'undefined') {
    return;
  }

  const reduced = prefersReducedMotion();
  const lenis = getActiveLenis();

  if (lenis && !reduced) {
    lenis.scrollTo(0, { duration: 1.0 });
    return;
  }

  window.scrollTo({
    top: 0,
    behavior: reduced ? 'auto' : 'smooth',
  });
}

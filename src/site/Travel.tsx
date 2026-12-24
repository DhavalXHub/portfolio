import { createContext, useCallback, useContext, useRef, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { prefersReducedMotion } from '../utils/scroll';
import { worldById, worldPath, worldStyle, type WorldId } from './work';

type Box = { x: number; y: number; w: number; h: number };
type Travel = (to: WorldId, from?: Box) => void;
const TravelContext = createContext<Travel>(() => undefined);
export const useWorldTravel = () => useContext(TravelContext);

/** Grows the clicked tile until it fills the screen, then shows the project behind it. */
export function TravelProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const sheet = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  const travel = useCallback<Travel>(
    async (to, from) => {
      const path = worldPath(worldById(to));
      const el = sheet.current;
      if (!el || prefersReducedMotion() || busy.current) {
        navigate(path);
        return;
      }
      busy.current = true;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const b = from ?? { x: 0, y: vh, w: vw, h: 0 };
      const start = `inset(${b.y}px ${vw - b.x - b.w}px ${vh - b.y - b.h}px ${b.x}px)`;
      el.dataset.world = to;
      const { bg } = worldById(to).colors ?? {};
      if (bg) el.style.setProperty('--bg', bg);
      else el.style.removeProperty('--bg');
      el.style.visibility = 'visible';
      try {
        await el.animate([{ clipPath: start }, { clipPath: 'inset(0px 0px 0px 0px)' }], {
          duration: 560,
          easing: 'cubic-bezier(.7,0,.15,1)',
          fill: 'forwards',
        }).finished;
        navigate(path);
        await new Promise((r) => setTimeout(r, 90));
        await el.animate([{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: 'inset(0px 0px 100% 0px)' }], {
          duration: 520,
          easing: 'cubic-bezier(.7,0,.15,1)',
          fill: 'forwards',
        }).finished;
      } finally {
        el.style.visibility = 'hidden';
        el.getAnimations().forEach((a) => a.cancel());
        busy.current = false;
      }
    },
    [navigate]
  );

  return (
    <TravelContext.Provider value={travel}>
      {children}
      <div ref={sheet} className="travel-sheet world" aria-hidden="true" />
    </TravelContext.Provider>
  );
}

interface WorldLinkProps {
  to: WorldId;
  className?: string;
  children: ReactNode;
  onPreview?: (id: WorldId | null) => void;
  built?: string;
}
export function WorldLink({ to, className, children, onPreview, built }: WorldLinkProps) {
  const travel = useWorldTravel();
  return (
    <Link
      to={worldPath(worldById(to))}
      className={className}
      data-world={to}
      style={worldStyle(worldById(to))}
      data-built={built}
      onPointerEnter={(e) => e.pointerType !== 'touch' && onPreview?.(to)}
      onPointerLeave={() => onPreview?.(null)}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && onPreview?.(to)}
      onBlur={() => onPreview?.(null)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        const r = e.currentTarget.getBoundingClientRect();
        travel(to, { x: r.left, y: r.top, w: r.width, h: r.height });
      }}
    >
      {children}
    </Link>
  );
}

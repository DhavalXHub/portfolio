import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { setSound, soundOn } from './sound';
import { ME } from './work';

const TargetCursor = lazy(() => import('../vendor/TargetCursor'));

/** Shows how each part of the page was made. */
function useInspect(on: boolean) {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!on) return;
    const parts = document.querySelectorAll<HTMLElement>('[data-built]');
    parts.forEach((el) => el.setAttribute('data-cursor-label', el.dataset.built ?? ''));
    document.documentElement.dataset.inspect = 'on';
    return () => {
      delete document.documentElement.dataset.inspect;
    };
  }, [on, pathname]);
}

export function Shell({ children }: { children: ReactNode }) {
  const [inspect, setInspect] = useState(false);
  const [sound, setSoundState] = useState(soundOn());
  useInspect(inspect);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof Element && Boolean(e.target.closest('input, textarea, select'));
      if (e.key === 'Escape') setInspect(false);
      else if (e.key.toLowerCase() === 'i' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) setInspect((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="top">
        <Link to="/" className="top-name">
          Dhaval Thakor
        </Link>
        <nav aria-label="Main">
          <Link to="/#work">Work</Link>
          <Link to="/#about">About</Link>
          <Link to="/recruiter">
            <span className="long">For recruiters</span>
            <span className="short">Hiring?</span>
          </Link>
          <Link to="/resume" className="wide-only">Resume</Link>
          <Link to="/#contact">Contact</Link>
          <button type="button" className="top-inspect" aria-pressed={inspect} onClick={() => setInspect(!inspect)}>
            {inspect ? 'Stop inspecting' : 'Inspect'}
          </button>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer className="foot">
        <p>Built by Dhaval Thakor with React and WebGL.</p>
        <div className="foot-tools">
          <button type="button" aria-pressed={inspect} onClick={() => setInspect(!inspect)}>
            {inspect ? 'Stop inspecting' : 'Inspect how this is built'}
          </button>
          <button
            type="button"
            aria-pressed={sound}
            onClick={() => {
              setSound(!sound);
              setSoundState(!sound);
            }}
          >
            Sound {sound ? 'on' : 'off'}
          </button>
          <Link to="/resume">Resume</Link>
          <a href={ME.github}>GitHub</a>
          <a href={ME.linkedin}>LinkedIn</a>
        </div>
      </footer>
      {inspect ? (
        <Suspense fallback={null}>
          <TargetCursor
            targetSelector="[data-built]"
            cursorColor="#e8c79a"
            blendMode="normal"
            thickness={2}
            hideDefaultCursor={false}
            spinDuration={0}
            size={30}
            cornerSize={26}
            padding={0}
            dotSize={0}
          />
        </Suspense>
      ) : null}
    </>
  );
}

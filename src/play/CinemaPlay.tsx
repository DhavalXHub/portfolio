import { useEffect, useMemo, useRef, useState } from 'react';
import { loadForest, type Film, type Forest } from '../engine/forest';
import { tick } from '../site/sound';

const FILMS: Film[] = [
  { genre: 'Horror', budget: 8e6, runtime: 94, year: 2024, cast: 22, director: 58, studio: 62 },
  { genre: 'Science Fiction', budget: 160e6, runtime: 141, year: 2025, cast: 71, director: 34, studio: 30 },
  { genre: 'Romance', budget: 24e6, runtime: 108, year: 2023, cast: 40, director: 41, studio: 55 },
  { genre: 'Western', budget: 70e6, runtime: 132, year: 2024, cast: 52, director: 24, studio: 20 },
  { genre: 'Animation', budget: 95e6, runtime: 98, year: 2025, cast: 45, director: 63, studio: 70 },
];
const LEVERS: { key: 'budget' | 'director' | 'studio'; name: string; min: number; max: number; step: number }[] = [
  { key: 'budget', name: 'Budget', min: 1e6, max: 250e6, step: 1e6 },
  { key: 'director', name: 'Director score', min: 0, max: 100, step: 1 },
  { key: 'studio', name: 'Studio score', min: 0, max: 100, step: 1 },
];
const show = (key: string, v: number) => (key === 'budget' ? `$${Math.round(v / 1e6)}M` : String(v));

export function CinemaPlay() {
  const [forest, setForest] = useState<Forest | null>(null);
  const [failed, setFailed] = useState(false);
  const [n, setN] = useState(0);
  const [film, setFilm] = useState(FILMS[0]);
  const [call, setCall] = useState<'hit' | 'flop' | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const load = () => {
    setFailed(false);
    loadForest().then(setForest, () => setFailed(true));
  };
  useEffect(() => {
    // The model is about 900 KB, so fetch it only when the cinema is close.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          near.disconnect();
          load();
        }
      },
      { rootMargin: '500px' }
    );
    near.observe(root.current!);
    return () => near.disconnect();
  }, []);

  const verdict = useMemo(() => forest?.judge(film) ?? null, [forest, film]);
  const open = call !== null && verdict !== null;
  const says = verdict && verdict.hit >= 0.5 ? 'hit' : 'flop';
  const votes = verdict ? verdict.votes.filter((v) => v >= 0.5).length : 0;

  return (
    <div className="play play-cinema" ref={root}>
      <div className="film">
        <p className="film-pitch">
          A <b>{show('budget', film.budget)}</b> <b>{film.genre.toLowerCase()}</b> film, <b>{film.runtime} minutes</b> long, out in {film.year}.
        </p>
        {LEVERS.map((lever) => (
          <label key={lever.key} className="slider">
            <span>
              {lever.name} <b>{show(lever.key, film[lever.key])}</b>
            </span>
            <input
              type="range"
              min={lever.min}
              max={lever.max}
              step={lever.step}
              value={film[lever.key]}
              aria-valuetext={show(lever.key, film[lever.key])}
              onChange={(e) => setFilm({ ...film, [lever.key]: Number(e.target.value) })}
            />
          </label>
        ))}
        {call === null ? (
          <div className="film-call">
            <button type="button" className="button" disabled={!forest} onClick={() => { setCall('hit'); tick(9); }}>
              It’s a hit
            </button>
            <button type="button" className="button" disabled={!forest} onClick={() => { setCall('flop'); tick(1); }}>
              It’ll flop
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="button"
            onClick={() => {
              const next = (n + 1) % FILMS.length;
              setN(next);
              setFilm(FILMS[next]);
              setCall(null);
            }}
          >
            Pitch me another
          </button>
        )}
      </div>
      <div className="house" data-built="A 200-tree random forest running in your browser">
        <div className="seats" data-open={open} role="img" aria-label={open ? `${votes} of 200 trees vote hit` : '200 empty seats'}>
          {Array.from({ length: 200 }, (_, i) => (
            <i key={i} data-on={open && verdict.votes[i] >= 0.5} style={{ transitionDelay: open ? `${(i % 20) * 9 + Math.floor(i / 20) * 34}ms` : '0ms' }} />
          ))}
        </div>
        <p className="house-result" aria-live="polite">
          {failed ? (
            <>
              The model didn’t load.{' '}
              <button type="button" className="text-button" onClick={load}>
                Try again
              </button>
            </>
          ) : !forest ? (
            'Loading the model…'
          ) : open ? (
            <>
              <b>{votes} of 200 trees say hit.</b> {call === says ? 'You and the model agree.' : `The model disagrees: it calls a ${says}.`} Move a slider and watch seats change.
            </>
          ) : (
            'The house lights are down. Make your call.'
          )}
        </p>
      </div>
      <p className="play-note">Cast and director scores are stand-ins from a class project, so play it as a game, not a forecast.</p>
    </div>
  );
}

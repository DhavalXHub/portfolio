import { useState } from 'react';
import { tick } from '../site/sound';

const CLASS = [
  { name: 'Asha', past: 21 },
  { name: 'Rohan', past: 17 },
  { name: 'Meera', past: 23 },
  { name: 'Kabir', past: 18 },
  { name: 'Isha', past: 20 },
];
const HELD = 24;
const ME = 1;

export function RegisterPlay() {
  const [here, setHere] = useState([true, false, true, true, false]);
  const rate = CLASS.map((s, i) => ((s.past + (here[i] ? 1 : 0)) / (HELD + 1)) * 100);
  const average = rate.reduce((a, b) => a + b, 0) / rate.length;
  const count = here.filter(Boolean).length;
  const low = rate.filter((r) => r < 75).length;

  return (
    <div className="play play-erp">
      <section className="erp erp-teacher" aria-label="Faculty screen" data-built="React state shared by three role views">
        <h3>Faculty</h3>
        <p>Mark today’s class. Tap a name.</p>
        <ul>
          {CLASS.map((s, i) => (
            <li key={s.name}>
              <button
                type="button"
                aria-pressed={here[i]}
                onClick={() => {
                  setHere(here.map((v, k) => (k === i ? !v : v)));
                  tick(here[i] ? 1 : 8);
                }}
              >
                <span>{s.name}</span>
                <b>{here[i] ? 'Present' : 'Absent'}</b>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="erp" aria-label="Student screen">
        <h3>Student</h3>
        <p>What Rohan sees after class.</p>
        <strong className="erp-big" key={`s${here[ME]}`}>
          {Math.round(rate[ME])}%
        </strong>
        <div className="erp-days" aria-hidden="true">
          {Array.from({ length: HELD + 1 }, (_, i) => (
            <i key={i} data-on={i === HELD ? here[ME] : (i * 17) % HELD < CLASS[ME].past} data-today={i === HELD} />
          ))}
        </div>
        <p>{here[ME] ? 'Marked present today.' : 'Marked absent today.'}</p>
      </section>
      <section className="erp" aria-label="Admin screen">
        <h3>Admin</h3>
        <p>The office sees the whole class.</p>
        <strong className="erp-big" key={`a${count}`}>
          {average.toFixed(1)}%
        </strong>
        <div className="erp-bars">
          {CLASS.map((s, i) => (
            <div key={s.name}>
              <span>{s.name}</span>
              <i style={{ transform: `scaleX(${rate[i] / 100})` }} data-low={rate[i] < 75} />
            </div>
          ))}
        </div>
        <p>
          {count} of {CLASS.length} here today. {low} below 75%.
        </p>
      </section>
      <p className="play-note">A small copy of the idea with made-up names. The live app does this over Socket.IO.</p>
    </div>
  );
}

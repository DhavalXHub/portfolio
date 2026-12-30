import { useEffect, useMemo, useRef, useState } from 'react';
import { RULES, levelOf, scoreRoad, type RoadCase } from '../engine/fuzzy';
import { blob, brackets, drawRoad } from '../hero/scenes';
import { tick } from '../site/sound';

const CASES: { name: string; value: RoadCase }[] = [
  { name: 'Pothole by a school', value: { severity: 8, traffic: 1, days: 10, safety: 9 } },
  { name: 'Old crack on a highway', value: { severity: 1, traffic: 9, days: 210, safety: 1 } },
  { name: 'Crater on a busy road', value: { severity: 9.5, traffic: 8, days: 20, safety: 9 } },
];
const INPUTS: { key: keyof RoadCase; name: string; low: string; high: string; max: number; step: number }[] = [
  { key: 'severity', name: 'Damage', low: 'Hairline', high: 'Crater', max: 10, step: 0.5 },
  { key: 'traffic', name: 'Traffic', low: 'Quiet lane', high: 'Highway', max: 10, step: 0.5 },
  { key: 'days', name: 'Days waiting', low: 'Today', high: 'A year', max: 365, step: 5 },
  { key: 'safety', name: 'Danger to people', low: 'Low', high: 'Severe', max: 10, step: 0.5 },
];
const say = (rule: (typeof RULES)[number]) =>
  rule.when
    .map((term) => {
      const [input, set] = term.split('.');
      return `${set} ${{ severity: 'damage', traffic: 'traffic', days: 'wait', safety: 'danger' }[input]}`;
    })
    .join(' and ');

function RoadView({ value }: { value: RoadCase }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const c = canvas.getContext('2d')!;
    const draw = () => {
      const { width: w, height: h } = canvas.getBoundingClientRect();
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawRoad(c, w, h, value.days);
      const r = 10 + (value.severity / 10) * Math.min(w * 0.24, h * 0.36);
      const x = w * 0.6;
      const y = h * 0.54;
      c.strokeStyle = '#121315';
      c.lineWidth = 1 + value.severity * 0.35;
      for (let k = 0; k < 5; k++) {
        const angle = k * 1.3 + 0.5;
        c.beginPath();
        c.moveTo(x, y);
        for (let i = 1; i < 6; i++) {
          const d = r * (0.6 + i * 0.22);
          const bend = angle + Math.sin(k * 9 + i * 2.4) * 0.16;
          c.lineTo(x + Math.cos(bend) * d, y + Math.sin(bend) * d * 0.7);
        }
        c.stroke();
      }
      if (value.severity > 2) {
        c.fillStyle = '#6a6358';
        blob(c, x, y, r, 4);
        c.fill();
        c.fillStyle = '#141311';
        blob(c, x, y + 3, r * 0.8, 4);
        c.fill();
      }
      const label = value.severity > 2 ? 'Pothole' : 'Crack';
      brackets(c, x - r * 1.3, y - r * 0.95, r * 2.6, r * 1.9, label, 1);
    };
    const sizes = new ResizeObserver(draw);
    sizes.observe(canvas);
    void document.fonts?.ready.then(draw);
    return () => sizes.disconnect();
  }, [value]);
  return <canvas ref={ref} className="road-view" role="img" aria-label="Drawing of the road damage you set" />;
}

export function PriorityPlay() {
  const [value, setValue] = useState<RoadCase>(CASES[0].value);
  const result = useMemo(() => scoreRoad(value), [value]);
  const active = RULES.map((rule, i) => ({ rule, i, on: result.strength[i] }))
    .filter((r) => r.on > 0)
    .sort((a, b) => b.on - a.on);
  const gap = Math.round(result.score) - Math.round(result.simple);

  return (
    <div className="play play-road">
      <div className="road-stage" data-built="Canvas road, redrawn from the sliders">
        <RoadView value={value} />
        <output className="road-score" aria-live="polite">
          <b>{Math.round(result.score)}</b>
          <span>{levelOf(result.score)} priority</span>
        </output>
      </div>
      <div className="road-controls">
        <div className="chips" role="group" aria-label="Example repairs">
          {CASES.map((k) => (
            <button key={k.name} type="button" aria-pressed={k.value === value} onClick={() => setValue(k.value)}>
              {k.name}
            </button>
          ))}
        </div>
        {INPUTS.map((input) => (
          <label key={input.key} className="slider">
            <span>
              {input.name} <b>{value[input.key]}</b>
            </span>
            <input
              type="range"
              min={0}
              max={input.max}
              step={input.step}
              value={value[input.key]}
              onChange={(e) => {
                setValue({ ...value, [input.key]: Number(e.target.value) });
                tick(Math.round((Number(e.target.value) / input.max) * 11));
              }}
            />
            <small aria-hidden="true">
              <i>{input.low}</i>
              <i>{input.high}</i>
            </small>
          </label>
        ))}
        <p className="road-compare">
          A simple weighted formula gives <b>{Math.round(result.simple)}</b>.{' '}
          {gap > 4 ? `The rules push this up by ${gap}.` : gap < -4 ? `The rules bring this down by ${-gap}.` : 'Here, both agree.'}
        </p>
      </div>
      <div className="rules" data-built="My Mamdani fuzzy engine, ported from Python and tested against it">
        <div className="rule-lights" aria-hidden="true">
          {RULES.map((_, i) => (
            <i key={i} style={{ opacity: 0.16 + result.strength[i] * 0.84 }} data-on={result.strength[i] > 0} />
          ))}
        </div>
        <p>
          {active.length === 0
            ? 'No rule covers this case, so the simple formula decides.'
            : `${active.length} of ${RULES.length} rules apply. Strongest: ${say(active[0].rule)} means ${active[0].rule.then} priority.`}
        </p>
      </div>
    </div>
  );
}

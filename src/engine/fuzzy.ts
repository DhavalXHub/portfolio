/**
 * Browser port of Paventra's priority engine
 * (backend/app/services/prioritization/fuzzy_engine.py).
 * Checked against the Python version by scripts/check-engines.ts.
 */
export interface RoadCase {
  severity: number;
  traffic: number;
  days: number;
  safety: number;
}
type Tri = [number, number, number];
type Term = `${keyof RoadCase}.${string}`;

const SETS: Record<keyof RoadCase, Record<string, Tri>> = {
  severity: { low: [0, 0, 4], moderate: [2, 5, 8], high: [6, 8, 10], critical: [8.5, 10, 10] },
  traffic: { low: [0, 0, 4], medium: [2, 5, 8], high: [6, 10, 10] },
  days: { short: [0, 0, 30], medium: [14, 60, 120], long: [60, 120, 200], 'very long': [150, 365, 365] },
  safety: { low: [0, 0, 4], medium: [2, 5, 8], high: [6, 10, 10] },
};
const OUT = {
  low: [0, 0, 30],
  medium: [20, 37, 55],
  'medium high': [45, 60, 75],
  high: [65, 78, 90],
  critical: [85, 100, 100],
} satisfies Record<string, Tri>;
type Level = keyof typeof OUT;

export const RULES: { when: Term[]; then: Level }[] = [
  { when: ['severity.critical', 'safety.high'], then: 'critical' },
  { when: ['severity.critical', 'safety.medium'], then: 'critical' },
  { when: ['severity.critical', 'safety.low'], then: 'high' },
  { when: ['severity.high', 'safety.high'], then: 'critical' },
  { when: ['severity.high', 'traffic.high'], then: 'high' },
  { when: ['severity.high', 'traffic.medium'], then: 'high' },
  { when: ['severity.high', 'traffic.low'], then: 'medium high' },
  { when: ['severity.moderate', 'safety.high'], then: 'high' },
  { when: ['severity.moderate', 'days.very long'], then: 'high' },
  { when: ['severity.moderate', 'days.long', 'traffic.high'], then: 'high' },
  { when: ['traffic.high', 'severity.moderate'], then: 'medium high' },
  { when: ['severity.moderate', 'safety.medium'], then: 'medium high' },
  { when: ['severity.low', 'safety.high'], then: 'medium high' },
  { when: ['severity.moderate', 'traffic.medium'], then: 'medium' },
  { when: ['severity.moderate', 'traffic.low'], then: 'medium' },
  { when: ['severity.low', 'days.very long'], then: 'medium' },
  { when: ['severity.low', 'traffic.high', 'days.long'], then: 'medium' },
  { when: ['severity.low', 'safety.low'], then: 'low' },
  { when: ['severity.low', 'days.short'], then: 'low' },
  { when: ['severity.low', 'traffic.medium'], then: 'low' },
  { when: ['severity.low', 'traffic.low'], then: 'low' },
  { when: ['safety.high', 'traffic.high'], then: 'high' },
  { when: ['days.very long', 'traffic.high'], then: 'high' },
];

function tri(x: number, [a, b, c]: Tri): number {
  if (a === b && x <= a) return 1;
  if (b === c && x >= c) return 1;
  if (x <= a || x >= c) return 0;
  return x <= b ? (x - a) / (b - a) : (c - x) / (c - b);
}

/** The simple weighted formula the rules are compared with. */
export function simpleScore(c: RoadCase): number {
  const time = Math.min(c.days / 180, 1) * 10;
  const raw = 0.35 * c.severity + 0.2 * c.traffic + 0.2 * time + 0.25 * c.safety;
  return Math.min(100, Math.max(0, raw * 10));
}

export function scoreRoad(c: RoadCase) {
  const strength = RULES.map((rule) =>
    Math.min(
      ...rule.when.map((term) => {
        const [input, set] = term.split('.') as [keyof RoadCase, string];
        return tri(c[input], SETS[input][set]);
      })
    )
  );
  const cut = {} as Record<Level, number>;
  RULES.forEach((rule, i) => {
    cut[rule.then] = Math.max(cut[rule.then] ?? 0, strength[i]);
  });

  let area = 0;
  let moment = 0;
  const steps = 2000;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * 100;
    let y = 0;
    for (const level in cut) {
      y = Math.max(y, Math.min(cut[level as Level], tri(x, OUT[level as Level])));
    }
    const weight = i === 0 || i === steps ? 0.5 : 1;
    area += y * weight;
    moment += x * y * weight;
  }

  const simple = simpleScore(c);
  // Same fallback as the Python engine when no rule applies.
  const score = area > 0 ? moment / area : simple;
  return { score, simple, strength, usedRules: area > 0 };
}

export function levelOf(score: number): string {
  if (score >= 85) return 'Critical';
  if (score >= 70) return 'High';
  if (score >= 50) return 'Medium high';
  if (score >= 25) return 'Medium';
  return 'Low';
}

// Compares the browser engines with answers saved from the original Python code.
// Run: npm run check:engines
import { readFileSync } from 'node:fs';
import { scoreRoad } from '../src/engine/fuzzy.ts';
import { Forest } from '../src/engine/forest.ts';

const at = (p: string) => new URL(p, import.meta.url);
const json = (p: string) => JSON.parse(readFileSync(at(p), 'utf8'));
let worst = 0;
let worstSimple = 0;
const rows = json('./reference/fuzzy_ref.json');
for (const [severity, traffic, days, safety, score, simple] of rows) {
  const r = scoreRoad({ severity, traffic, days, safety });
  worst = Math.max(worst, Math.abs(r.score - score));
  worstSimple = Math.max(worstSimple, Math.abs(r.simple - simple));
}
const raw = readFileSync(at('../public/models/forest.bin'));
const forest = new Forest(json('../public/models/forest.json'), new Uint8Array(raw).buffer);
const ref = json('./reference/forest_ref.json');
let worstForest = 0;
ref.X.forEach((x: number[], i: number) => {
  worstForest = Math.max(worstForest, Math.abs(forest.run(x).hit - ref.P[i]));
});
console.log(`Paventra: ${rows.length} cases, largest gap ${worst.toFixed(3)} points (simple formula ${worstSimple.toFixed(3)})`);
console.log(`Movie model: ${ref.X.length} cases, largest gap ${worstForest.toExponential(1)}`);
let top = 0;
for (let s = 0; s <= 10; s += 0.5) for (let t = 0; t <= 10; t += 1) for (let d = 0; d <= 365; d += 36.5) for (let u = 0; u <= 10; u += 1)
  top = Math.max(top, scoreRoad({ severity: s, traffic: t, days: d, safety: u }).score);
console.log(`Highest Paventra score found on a coarse sweep: ${top.toFixed(1)}`);
if (worst > 0.1 || worstSimple > 0.02 || worstForest > 1e-5) process.exit(1);

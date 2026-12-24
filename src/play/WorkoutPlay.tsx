import { useState } from 'react';
import { tick } from '../site/sound';

// Names, sets and matching rules come from FitLine's own workouts.ts.
type Level = 'beginner' | 'intermediate' | 'advanced';
type Goal = 'weight_loss' | 'muscle_gain' | 'endurance' | 'general';
type Length = 'quickie' | 'classic' | 'power' | 'beast';
interface Workout {
  name: string;
  time: string;
  levels: Level[];
  goals: Goal[];
  moves: [name: string, sets: number, reps: string][];
}
const ALL: Level[] = ['beginner', 'intermediate', 'advanced'];
const WORKOUTS: Record<Length, Workout[]> = {
  quickie: [
    { name: 'Morning Energizer', time: '5-10 min', levels: ALL, goals: ['weight_loss', 'endurance', 'general'], moves: [['Jumping Jacks', 1, '30 seconds'], ['Push-ups', 2, '10-15 reps'], ['Mountain Climbers', 1, '30 seconds'], ['Squats', 2, '15-20 reps'], ['Plank', 1, '30 seconds']] },
    { name: 'Power Burst', time: '8-12 min', levels: ['intermediate', 'advanced'], goals: ['weight_loss', 'endurance'], moves: [['Burpees', 3, '10 reps'], ['High Knees', 3, '30 seconds'], ['Push-up to Side Plank', 2, '8 reps each side'], ['Jump Squats', 3, '12 reps']] },
  ],
  classic: [
    { name: 'Full Body Power', time: '20-30 min', levels: ALL, goals: ['weight_loss', 'muscle_gain', 'endurance', 'general'], moves: [['Warm-up', 1, '5 minutes'], ['Push-ups', 3, '12-15 reps'], ['Squats', 3, '15-20 reps'], ['Dumbbell Rows', 3, '12 reps each arm'], ['Lunges', 3, '10 reps each leg'], ['Plank', 3, '30-45 seconds'], ['Cool-down', 1, '5 minutes']] },
    { name: 'Strength Foundation', time: '25-35 min', levels: ['beginner', 'intermediate'], goals: ['muscle_gain', 'general'], moves: [['Warm-up', 1, '5 minutes'], ['Goblet Squats', 4, '12-15 reps'], ['Incline Push-ups', 4, '12-15 reps'], ['Romanian Deadlifts', 3, '12 reps'], ['Bent-over Rows', 3, '12 reps'], ['Core Circuit', 3, '30 seconds each']] },
  ],
  power: [
    { name: 'Athletic Performance', time: '45-60 min', levels: ['advanced'], goals: ['muscle_gain', 'endurance'], moves: [['Dynamic Warm-up', 1, '10 minutes'], ['Power Cleans', 4, '6-8 reps'], ['Box Jumps', 4, '8-10 reps'], ['Pull-ups', 4, '8-12 reps'], ['Sprint Intervals', 6, '30 seconds'], ['Core Complex', 3, '45 seconds each'], ['Cool-down', 1, '10 minutes']] },
    { name: 'Hypertrophy Focus', time: '50-65 min', levels: ['intermediate', 'advanced'], goals: ['muscle_gain'], moves: [['Warm-up', 1, '8 minutes'], ['Bench Press', 4, '8-12 reps'], ['Squats', 4, '10-12 reps'], ['Bent-over Rows', 4, '10-12 reps'], ['Overhead Press', 3, '8-12 reps'], ['Accessory Work', 3, '12-15 reps each']] },
  ],
  beast: [
    { name: 'Ultimate Challenge', time: '90-120 min', levels: ['advanced'], goals: ['muscle_gain', 'endurance'], moves: [['Extended Warm-up', 1, '15 minutes'], ['Deadlifts', 5, '5-8 reps'], ['Weighted Pull-ups', 4, '6-10 reps'], ['Military Press', 4, '6-8 reps'], ['Squats', 4, '8-10 reps'], ['Endurance Circuit', 4, '5 minutes each'], ['Skill Work', 3, '10 minutes each'], ['Recovery Protocol', 1, '15 minutes']] },
  ],
};
/** FitLine's default length for each experience level. */
const START: Record<Level, Length> = { beginner: 'quickie', intermediate: 'classic', advanced: 'power' };

/** Same steps as FitLine: filter by level, then goal, fall back to everything, then rotate by weekday. */
function pick(level: Level, goal: Goal, length: Length, day: number) {
  const pool = WORKOUTS[length];
  const fit = pool.filter((w) => w.levels.includes(level) && w.goals.includes(goal));
  const from = fit.length ? fit : pool;
  return { workout: from[day % from.length], matched: fit.length > 0 };
}

function Choice<T extends string>({ legend, name, options, value, onChange }: { legend: string; name: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset className="chips">
      <legend>{legend}</legend>
      {options.map(([id, text]) => (
        <label key={id}>
          <input type="radio" name={name} checked={value === id} onChange={() => onChange(id)} />
          <span>{text}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function WorkoutPlay() {
  const [level, setLevel] = useState<Level>('intermediate');
  const [goal, setGoal] = useState<Goal>('muscle_gain');
  const [length, setLength] = useState<Length>('classic');
  const [done, setDone] = useState<Record<string, number>>({});
  const { workout, matched } = pick(level, goal, length, new Date().getDay());
  const total = workout.moves.reduce((n, m) => n + m[1], 0);
  const count = workout.moves.reduce((n, m) => n + (done[`${workout.name}/${m[0]}`] ?? 0), 0);

  return (
    <div className="play play-fit">
      <div className="fit-panel" data-built="FitLine's workout rules, running in React">
        <Choice legend="Experience" name="fit-level" value={level} onChange={(v) => { setLevel(v); setLength(START[v]); }} options={[['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced']]} />
        <Choice legend="Goal" name="fit-goal" value={goal} onChange={setGoal} options={[['muscle_gain', 'Build muscle'], ['weight_loss', 'Lose weight'], ['endurance', 'Endurance'], ['general', 'Stay fit']]} />
        <Choice legend="Length" name="fit-length" value={length} onChange={setLength} options={[['quickie', 'Quickie'], ['classic', 'Classic'], ['power', 'Power'], ['beast', 'Beast Mode']]} />
      </div>
      <div className="fit-panel fit-day">
        <div className="fit-head">
          <h3>{workout.name}</h3>
          <p>{workout.time}</p>
        </div>
        <ul>
          {workout.moves.map(([name, sets, reps]) => {
            const key = `${workout.name}/${name}`;
            const n = done[key] ?? 0;
            return (
              <li key={key}>
                <button
                  type="button"
                  aria-label={`${name}, ${reps}. ${n} of ${sets} sets done. Add a set.`}
                  onClick={() => {
                    tick(n);
                    setDone((d) => ({ ...d, [key]: n >= sets ? 0 : n + 1 }));
                  }}
                >
                  <b>{name}</b>
                  <span>{reps}</span>
                  <i aria-hidden="true">
                    {Array.from({ length: sets }, (_, i) => (
                      <em key={i} data-on={i < n} />
                    ))}
                  </i>
                </button>
              </li>
            );
          })}
        </ul>
        <p role="status">{count === total ? 'Workout done.' : `${count} of ${total} sets done. Tap a move to add a set.`}</p>
      </div>
      <p className="play-note">
        {matched ? 'This is FitLine’s own workout list and matching rule. It changes with the day of the week.' : 'Nothing at this length matches that mix, so FitLine falls back to the full list.'}
      </p>
    </div>
  );
}

import { CinemaPlay } from '../play/CinemaPlay';
import { PriorityPlay } from '../play/PriorityPlay';
import { QuizPlay } from '../play/QuizPlay';
import { RegisterPlay } from '../play/RegisterPlay';
import { WorkoutPlay } from '../play/WorkoutPlay';
import type { WorldId } from './work';

const PLAYS: Record<WorldId, () => React.JSX.Element> = { fitline: WorkoutPlay, paventra: PriorityPlay, genquiz: QuizPlay, academix: RegisterPlay, movie: CinemaPlay };
export function Play({ id }: { id: WorldId }) {
  const Part = PLAYS[id];
  return Part ? <Part /> : null;
}
export const hasPlay = (id: WorldId) => id in PLAYS;

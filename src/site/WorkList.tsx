import { useState } from 'react';
import { ScenePreview } from './ScenePreview';
import { WorldLink } from './Travel';
import { WORLDS } from './work';

const FIRST = 8;
export function WorkList() {
  const [all, setAll] = useState(false);
  const shown = all ? WORLDS : WORLDS.slice(0, FIRST);
  return (
    <>
      <ul className="rows">
        {shown.map((w, i) => (
          <li key={w.id}>
            <WorldLink to={w.id} className="row world" built="List row with a live canvas preview">
              <strong>{w.name}</strong>
              <span>{w.verb}</span>
              <ScenePreview id={w.id} seed={i + 2} />
            </WorldLink>
          </li>
        ))}
      </ul>
      {WORLDS.length > FIRST && !all ? (
        <button type="button" className="button rows-more" onClick={() => setAll(true)}>
          Show all {WORLDS.length} projects
        </button>
      ) : null}
    </>
  );
}

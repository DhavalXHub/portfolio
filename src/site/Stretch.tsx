import type { CSSProperties } from 'react';

interface Props {
  as: 'h1' | 'h2';
  text: string;
  id?: string;
  /** Light up once on load instead of with scrolling. */
  onLoad?: boolean;
}

/** Heading that light passes over, like the name on the front page. Lines are fixed so nothing below moves. */
export function Stretch({ as: Tag, text, id, onLoad }: Props) {
  const lines = text.split('\n');
  const longest = Math.max(...lines.map((l) => l.length));
  return (
    <Tag
      id={id}
      className="stretch"
      data-load={onLoad}
      data-built="Light that crosses the words as you scroll, in CSS"
      style={{ '--len': longest } as CSSProperties}
    >
      {lines.map((line, i) => (
        <span key={line}>
          {line}
          {i < lines.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}

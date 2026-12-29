import { Fragment, type CSSProperties } from 'react';

/** A statement whose words light up as it is scrolled past. */
export default function Say({ text, style }: { text: string; style?: CSSProperties }) {
  return (
    <p className="say" style={style}>
      {text.split(' ').map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span>{word}</span>
        </Fragment>
      ))}
    </p>
  );
}

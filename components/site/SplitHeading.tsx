import { Fragment, type CSSProperties } from 'react';

interface Props {
  text: string;
  as?: 'h1' | 'h2';
  /** Words set in the italic serif accent, separated by spaces. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

/** A heading whose words rise into place one after another. */
export default function SplitHeading({ text, as: Tag = 'h2', accent = '', className, style }: Props) {
  const accents = accent.split(' ');

  return (
    <Tag className={className ?? Tag} style={style} data-split="" aria-label={text}>
      {text.split(/\s+/).map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className="w" aria-hidden="true">
            <span
              className={accents.includes(word.replace(/[.,?]/g, '')) ? 'ser' : undefined}
              style={{ transitionDelay: `${i * 32}ms`, animationDelay: `${i * 32}ms` }}
            >
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}

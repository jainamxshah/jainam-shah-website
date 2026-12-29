'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { vars } from '@/components/site/vars';
import type { NoteCard } from '@/lib/site/notes';
import Cover from './Cover';

/** Category filter and the note cards, newest first with the newest featured. */
export default function NotesGrid({ notes }: { notes: NoteCard[] }) {
  const [filter, setFilter] = useState('All');
  const segment = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLElement>(null);
  const categories = ['All', ...new Set(notes.map((n) => n.category))];

  useEffect(() => {
    const slide = () => {
      const button = segment.current?.querySelector<HTMLElement>('button[aria-pressed=true]');
      if (!button || !pill.current) return;
      pill.current.style.cssText = `width:${button.offsetWidth}px;translate:${button.offsetLeft}px 0`;
    };
    slide();
    document.fonts.ready.then(slide);
    window.addEventListener('resize', slide);
    return () => window.removeEventListener('resize', slide);
  }, [filter]);

  return (
    <>
      <div>
        <div className="seg" data-r="" ref={segment}>
          <i className="seg-bg" ref={pill} />
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === filter}
              onClick={() => setFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="ngrid">
        {notes.map((note, i) => (
          <Link
            key={note.slug}
            className={note.featured ? 'card ncard feat' : 'card ncard'}
            data-r=""
            href={`/insights/${note.slug}`}
            hidden={filter !== 'All' && note.category !== filter}
            style={vars({ '--d': `${(i % 2) * 0.08}s` })}
          >
            <Cover category={note.category} />
            <div className="nt">
              <span className="label">
                {note.category}, {note.featured ? 'featured' : note.date}
              </span>
              <h3>{note.title}</h3>
              <p>{note.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

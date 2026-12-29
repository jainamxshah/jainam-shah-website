import Link from 'next/link';
import SplitHeading from '@/components/site/SplitHeading';
import type { NoteCard } from '@/lib/site/notes';

export default function LatestNotes({ notes }: { notes: NoteCard[] }) {
  return (
    <section className="sec wrap">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'end',
          gap: 20,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <SplitHeading className="h2" text="What I learned while shipping." />
        </div>
        <Link className="btn ghost sm" data-r="" href="/insights">
          All notes
        </Link>
      </div>
      <div className="rows">
        {notes.map((note) => (
          <Link key={note.slug} className="row" data-r="" href={`/insights/${note.slug}`}>
            <time className="mono">{note.featured ? 'Featured' : note.date}</time>
            <b>{note.title}</b>
            <small className="mono">
              {note.category}
              {!note.featured && `, ${note.readTime}`}
            </small>
            <span className="go">→</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

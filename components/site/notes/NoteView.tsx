import { Fragment } from 'react';
import Link from 'next/link';
import SplitHeading from '@/components/site/SplitHeading';
import { vars } from '@/components/site/vars';
import { parseArticle, segments, type Block } from '@/lib/site/article';
import { getNotes } from '@/lib/site/notes';
import Contents from './Contents';
import Cover from './Cover';

const inline = (text: string) =>
  segments(text).map((part, i) =>
    part.bold ? <strong key={i}>{part.text}</strong> : <Fragment key={i}>{part.text}</Fragment>
  );

function ArticleBlock({ block }: { block: Block }) {
  if ('items' in block) {
    const List = block.type;
    return (
      <List>
        {block.items.map((item, i) => (
          <li key={i}>{inline(item)}</li>
        ))}
      </List>
    );
  }
  const Tag = block.type === 'quote' ? 'blockquote' : block.type;
  return <Tag>{inline(block.text)}</Tag>;
}

const blocks = (list: Block[]) => list.map((block, i) => <ArticleBlock key={i} block={block} />);

export default function NoteView({ slug, content }: { slug: string; content: string }) {
  const notes = getNotes();
  const index = notes.findIndex((n) => n.slug === slug);
  const note = notes[index];
  const next = notes[(index + 1) % notes.length];
  const { intro, sections } = parseArticle(content);
  const [opening, ...rest] = intro;

  return (
    <article className="wrap top" style={{ paddingBottom: 40 }}>
      <div className="nhead">
        <Link className="btn ghost sm" href="/insights" data-r="">
          ← All notes
        </Link>
        <span className="eyebrow" data-r="">
          <i />
          {note.category}, {note.date}, {note.readTime} read
        </span>
        <SplitHeading as="h1" className="h1" text={note.title} />
      </div>
      <div id="nCover" data-r="" style={vars({ '--d': '.2s' })}>
        <Cover category={note.category} />
      </div>
      <div className="nbody">
        <Contents titles={sections.map((s) => s.title)} />
        <div id="nText">
          {opening && 'text' in opening && (
            <p className="big" data-r="">
              {inline(opening.text)}
            </p>
          )}
          {blocks(rest)}
          {sections.map((section) => (
            <section key={section.title} data-r="">
              <h2>{section.title}</h2>
              {blocks(section.blocks)}
            </section>
          ))}
        </div>
      </div>
      <Link className="next" id="nNext" data-r="" href={`/insights/${next.slug}`}>
        <div>
          <span className="label">Next note</span>
          <b>{next.title}</b>
        </div>
        <span className="go">→</span>
      </Link>
    </article>
  );
}

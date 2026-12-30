import { Fragment } from 'react';
import Link from 'next/link';
import SplitHeading from '@/components/site/SplitHeading';
import { vars } from '@/components/site/vars';
import { demoUrl, inSentence, nextPrototype, type Prototype } from '@/lib/site/prototypes';
import CaseShot from './CaseShot';
import PrototypeShot from './PrototypeShot';

/** A case page for a prototype: real screens and what is simulated, in place of results. */
export default function PrototypeView({ prototype: p }: { prototype: Prototype }) {
  const next = nextPrototype(p.slug);
  const [lead, ...more] = p.shots;
  const facts = [
    ['Year', p.year],
    ['Role', p.role],
    ['Stack', p.stack.join(', ')],
    ['Type', p.kind],
  ];
  // The demo is a static file, so it opens in its own tab, outside the site's router.
  const demo = (
    <a className="btn" data-mag="" href={demoUrl(p.slug)} target="_blank" rel="noopener">
      Try the demo
    </a>
  );

  return (
    <div className="casepage" style={vars({ '--h': p.hue })}>
      <section className="wrap top">
        <div className="chead">
          <Link className="btn ghost sm" href="/work#prototypes" data-r="">
            ← All work
          </Link>
          <span className="eyebrow" data-r="">
            <i />
            Prototype, {inSentence(p.kind)}, {p.year}
          </span>
          <SplitHeading as="h1" className="h1" text={p.name} />
          <p className="lead" data-r="" style={{ textAlign: 'center', ...vars({ '--d': '.2s' }) }}>
            {p.summary}
          </p>
          <p className="pnote" data-r="" style={vars({ '--d': '.24s' })}>
            This is a prototype. The data is invented; AI, calls, payments and email are simulated.
          </p>
          <div data-r="" style={vars({ '--d': '.28s' })}>
            {demo}
          </div>
          <div
            className="tags"
            data-r=""
            style={{ justifyContent: 'center', marginTop: 0, ...vars({ '--d': '.32s' }) }}
          >
            {p.tags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <CaseShot>
          <PrototypeShot name={p.name} shot={lead} sizes="(max-width: 1100px) 90vw, 980px" priority />
        </CaseShot>
        <p className="label shotnote" data-r="">
          {lead.caption}
        </p>
        <div className="meta" data-r="">
          {facts.map(([label, value]) => (
            <div key={label} className="card">
              <span className="label">{label}</span>
              <b>{value}</b>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 70 }}>
          {p.story.map(([heading, text], i) => (
            <Fragment key={heading}>
              <div className="blk">
                <span className="label">{heading}</span>
                <div>
                  <p data-r="">{text}</p>
                  {i === 2 && (
                    <>
                      <div className="flow" data-r="">
                        <i />
                        {p.flow.map((step, k) => (
                          <div key={step} className="card">
                            <span className="mono">0{k + 1}</span>
                            <b>{step}</b>
                          </div>
                        ))}
                      </div>
                      <div className="tags" data-r="" style={{ marginTop: 18 }}>
                        {p.stack.map((tool) => (
                          <span key={tool} className="tag">
                            {tool}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
              {i === 1 && (
                <blockquote className="pull" data-r="">
                  {p.quote}
                </blockquote>
              )}
            </Fragment>
          ))}
        </div>
        <div className="blk">
          <span className="label">Things to try</span>
          <div>
            <ol className="tries" data-r="">
              {p.tries.map((step, k) => (
                <li key={step}>
                  <span className="mono">0{k + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <div data-r="">{demo}</div>
          </div>
        </div>
        <div className="blk">
          <span className="label">More screens</span>
          <div className="shots">
            {more.map((shot) => (
              <figure key={shot.src} data-r="">
                <PrototypeShot name={p.name} shot={shot} sizes="(max-width: 860px) 90vw, 870px" />
                <figcaption className="label">{shot.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <div className="blk">
          <span className="label">The demo</span>
          <div className="pair" data-r="">
            <div className="card">
              <span className="label">What works in the demo</span>
              <b>{p.works}</b>
            </div>
            <div className="card">
              <span className="label">What is simulated</span>
              <b>{p.simulated}</b>
            </div>
          </div>
        </div>
        <div className="ask" data-r="">
          <p className="h3">Have a problem like this one?</p>
          <Link className="btn" data-mag="" href="/contact">
            Start a project
          </Link>
        </div>
        <Link className="next" data-r="" href={`/work/${next.slug}`} style={vars({ '--h': next.hue })}>
          <div>
            <span className="label">Next prototype</span>
            <b>{next.name}</b>
          </div>
          <span className="go">→</span>
        </Link>
      </section>
    </div>
  );
}

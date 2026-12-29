import { Fragment } from 'react';
import Link from 'next/link';
import ProductFrame from '@/components/site/ProductFrame';
import SplitHeading from '@/components/site/SplitHeading';
import { vars } from '@/components/site/vars';
import { nextProduct, type Product } from '@/lib/site/showcase';
import CaseShot from './CaseShot';

export default function CaseView({ product: p }: { product: Product }) {
  const next = nextProduct(p.slug);
  const facts = [
    ['Year', p.year],
    ['Role', p.role],
    ['Stack', p.stack.join(', ')],
    ['Type', p.kind],
  ];

  return (
    <div className="casepage" style={vars({ '--h': p.hue })}>
      <section className="wrap top">
        <div className="chead">
          <Link className="btn ghost sm" href="/work" data-r="">
            ← All work
          </Link>
          <span className="eyebrow" data-r="">
            <i />
            {p.kind}, {p.year}
          </span>
          <SplitHeading as="h1" className="h1" text={p.name} />
          <p className="lead" data-r="" style={{ textAlign: 'center', ...vars({ '--d': '.2s' }) }}>
            {p.summary}
          </p>
          <div
            className="tags"
            data-r=""
            style={{ justifyContent: 'center', marginTop: 0, ...vars({ '--d': '.28s' }) }}
          >
            {p.tags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <CaseShot>
          <ProductFrame product={p} />
        </CaseShot>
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
          <span className="label">Results</span>
          <div>
            <div className="ba" data-r="">
              <div className="card">
                <span className="label">Before</span>
                <b>{p.before}</b>
              </div>
              <span className="go">→</span>
              <div className="card">
                <span className="label">After</span>
                <b>{p.after}</b>
              </div>
            </div>
            <div
              className="proof"
              data-r=""
              style={{ margin: 0, gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))' }}
            >
              {p.results.map(([value, label]) => (
                <div key={label} className="card stat">
                  <b data-count="">{value}</b>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <p className="lead" data-r="" style={{ marginTop: 26 }}>
              {p.outcome}
            </p>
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
            <span className="label">Next project</span>
            <b>{next.name}</b>
          </div>
          <span className="go">→</span>
        </Link>
      </section>
    </div>
  );
}

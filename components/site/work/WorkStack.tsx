'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { reducedMotion, useFrame } from '@/components/site/frame';
import ProductFrame from '@/components/site/ProductFrame';
import { vars } from '@/components/site/vars';
import { clamp, ease, scrollToCard } from '@/lib/site/scene';
import type { Product } from '@/lib/site/showcase';

/** Filter chips and the five cards that stack over each other while scrolling. */
export default function WorkStack({ products }: { products: Product[] }) {
  const [filter, setFilter] = useState('All');
  const stack = useRef<HTMLDivElement>(null);
  const filters = ['All', ...new Set(products.map((p) => p.domain))];
  const shown = products.filter((p) => filter === 'All' || p.domain === filter);

  useFrame(() => {
    if (!stack.current || window.innerWidth <= 860) return;
    const height = window.innerHeight;
    const still = reducedMotion();
    const cards = stack.current.querySelectorAll<HTMLElement>('.wcard2:not([hidden])');
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      const rect = card.getBoundingClientRect();
      const covered = next
        ? clamp(1 - (next.getBoundingClientRect().top - rect.top) / rect.height)
        : 0;
      card.style.transform = `scale(${1 - covered * 0.05})`;
      card.style.setProperty('--dv', String(covered * 0.55));
      const arriving = still ? 0 : 1 - ease(clamp((height - rect.top) / (height * 0.75)));
      card.style.setProperty('--st', String(arriving));
    });
  });

  return (
    <>
      <div
        data-r=""
        style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginTop: 28 }}
      >
        <div className="tags" style={{ margin: 0 }}>
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              className="tag pick"
              aria-pressed={name === filter}
              onClick={() => setFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <span className="mono" style={{ color: 'var(--ink3)' }} aria-live="polite">
          Showing {shown.length} of {products.length}
        </span>
      </div>
      <div className="wstack" ref={stack}>
        {products.map((p) => (
          <Link
            key={p.slug}
            className="wcard2"
            data-r=""
            data-tilt=""
            href={`/work/${p.slug}`}
            hidden={!shown.includes(p)}
            // A card reached by keyboard may lie under the ones stacked over it.
            onFocus={({ currentTarget: card }) => {
              if (window.innerWidth > 860 && card.matches(':focus-visible')) scrollToCard(card);
            }}
            style={vars({ '--h': p.hue, '--k': Math.max(0, shown.indexOf(p)) })}
          >
            <div className="wtxt">
              <span className="label">
                {p.kind}, {p.year}
              </span>
              <h2>{p.name}</h2>
              <p>{p.line}</p>
              <div className="wnum">
                {p.results.slice(0, 3).map(([value, label]) => (
                  <div key={label}>
                    <b>{value}</b>
                    <small>{label}</small>
                  </div>
                ))}
              </div>
              <span className="btn sm">Read the case</span>
            </div>
            <div className="wvis">
              <div className="tilt">
                <ProductFrame product={p} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

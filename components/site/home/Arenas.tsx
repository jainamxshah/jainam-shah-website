'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useFrame } from '@/components/site/frame';
import ProductFrame from '@/components/site/ProductFrame';
import { vars } from '@/components/site/vars';
import { arenas } from '@/lib/site/copy';
import { clamp } from '@/lib/site/scene';
import type { Product } from '@/lib/site/showcase';

/** The five arenas, with a small preview of the product following the pointer. */
export default function Arenas({ products }: { products: Product[] }) {
  const [shown, setShown] = useState<Product>();
  const [hovering, setHovering] = useState(false);
  const peek = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const position = useRef({ x: 0, y: 0 });
  const find = (slug: string) => products.find((p) => p.slug === slug)!;

  useFrame(() => {
    const { x, y } = pointer.current;
    const at = position.current;
    at.x += (Math.max(x + 40, window.innerWidth - 390) - at.x) * 0.14;
    at.y += (y - 110 - at.y) * 0.14;
    if (peek.current) {
      peek.current.style.transform = `translate(${at.x}px,${at.y}px) rotate(${clamp((y - 110 - at.y) * 0.05, -4, 4)}deg)`;
    }
  });

  return (
    <>
      <div
        onPointerMove={(e) => (pointer.current = { x: e.clientX, y: e.clientY })}
        onMouseLeave={() => setHovering(false)}
      >
        {arenas.map(({ name, text, slugs }, i) => (
          <div
            key={name}
            className="dom"
            data-r=""
            style={vars({ '--d': `${i * 0.06}s` })}
            onMouseEnter={() => {
              setShown(find(slugs[0]));
              setHovering(true);
            }}
          >
            <b>{name}</b>
            <p>{text}</p>
            <div className="tags">
              {slugs.map(find).map((p) => (
                <Link key={p.slug} className="tag" href={`/work/${p.slug}`} style={vars({ '--h': p.hue })}>
                  <i />
                  {p.name}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className={hovering ? 'peek on' : 'peek'} ref={peek} aria-hidden="true">
        {shown && <ProductFrame product={shown} />}
      </div>
    </>
  );
}

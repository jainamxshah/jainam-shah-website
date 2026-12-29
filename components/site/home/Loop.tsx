'use client';

import { useRef } from 'react';
import { useFrame } from '@/components/site/frame';
import { vars } from '@/components/site/vars';
import { stops } from '@/lib/site/copy';
import { clamp, ringStop } from '@/lib/site/scene';

// Which side of the ring a stop's label sits on.
const side = (i: number) => (i === 1 || i === 2 ? 'r' : i > 3 ? 'l' : '');
const two = (n: number) => String(n).padStart(2, '0');

/** "Six stops, then round again": a pinned ring that scrolling walks around. */
export default function Loop() {
  const section = useRef<HTMLElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useFrame(() => {
    if (!section.current || !ring.current) return;
    const rect = section.current.getBoundingClientRect();
    const { angle, index } = ringStop(
      clamp(-rect.top / (rect.height - window.innerHeight)),
      stops.length
    );
    ring.current.style.setProperty('--ang', String(angle));
    if (number.current) number.current.textContent = two(index + 1);
    Array.from(list.current?.children ?? []).forEach((stop, i) =>
      stop.classList.toggle('on', i === index)
    );
    ring.current
      .querySelectorAll('.node')
      .forEach((node, i) => node.classList.toggle('on', i <= index));
  });

  return (
    <section className="loop slab" ref={section}>
      <div className="loop-s">
        <div className="wrap loop-g">
          <div>
            <span className="eyebrow">
              <i />
              How each one gets built
            </span>
            <h2 className="h2" style={{ marginTop: 18 }}>
              Six stops, then round again.
            </h2>
            <div className="stops" ref={list}>
              {stops.map(([name, text]) => (
                <div key={name} className="st">
                  <b>{name}</b>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lring" ref={ring}>
            <div className="ring-c">
              <b ref={number}>01</b>
              <span className="mono">of {two(stops.length)}</span>
            </div>
            <div className="comet" />
            {stops.map(([name], i) => (
              <span key={name} className={`node ${side(i)}`} style={vars({ '--a': `${i * 60}deg` })}>
                <i />
                <em>{name}</em>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

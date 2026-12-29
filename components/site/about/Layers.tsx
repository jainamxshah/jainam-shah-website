'use client';

import { useRef } from 'react';
import { useFrame } from '@/components/site/frame';
import { vars } from '@/components/site/vars';
import { layers } from '@/lib/site/copy';

/** The four layers and their stacked plates. The one at mid-screen, or under the pointer, lights. */
export default function Layers() {
  const list = useRef<HTMLDivElement>(null);
  const plates = useRef<HTMLDivElement>(null);
  const hovered = useRef(-1);

  useFrame(() => {
    const takes = Array.from(list.current?.children ?? []);
    let active = 0;
    let closest = Infinity;
    takes.forEach((take, i) => {
      const rect = take.getBoundingClientRect();
      const distance = Math.abs(rect.top + rect.height / 2 - window.innerHeight * 0.5);
      if (distance < closest) {
        closest = distance;
        active = i;
      }
    });
    if (hovered.current >= 0) active = hovered.current;
    takes.forEach((take, i) => take.classList.toggle('on', i === active));
    Array.from(plates.current?.children ?? []).forEach((plate, i) =>
      plate.classList.toggle('on', i === active)
    );
  });

  return (
    <div className="two" style={{ gridTemplateColumns: '1.2fr .8fr', alignItems: 'center' }}>
      <div ref={list} onMouseLeave={() => (hovered.current = -1)}>
        {layers.map(([name, text], i) => (
          <div key={name} className="take" data-r="" onMouseEnter={() => (hovered.current = i)}>
            <b>{name}</b>
            <p>{text}</p>
          </div>
        ))}
      </div>
      <div className="plates" aria-hidden="true">
        <div ref={plates}>
          {layers.map(([name, , plate], i) => (
            <i key={name} className="plate" style={vars({ '--i': i })}>
              {plate}
            </i>
          ))}
        </div>
      </div>
    </div>
  );
}

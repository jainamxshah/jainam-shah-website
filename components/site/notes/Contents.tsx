'use client';

import { useRef } from 'react';
import { scrollBehavior, useFrame } from '@/components/site/frame';

const sections = () => document.querySelectorAll<HTMLElement>('#nText section');

/** "In this note": highlights the section being read and scrolls to a chosen one. */
export default function Contents({ titles }: { titles: string[] }) {
  const list = useRef<HTMLElement>(null);

  useFrame(() => {
    let active = 0;
    sections().forEach((section, i) => {
      if (section.getBoundingClientRect().top < window.innerHeight * 0.45) active = i;
    });
    list.current
      ?.querySelectorAll('button')
      .forEach((button, i) => button.classList.toggle('on', i === active));
  });

  return (
    <aside ref={list}>
      <span className="label">In this note</span>
      {titles.map((title, i) => (
        <button
          key={title}
          type="button"
          onClick={() => sections()[i].scrollIntoView({ behavior: scrollBehavior(), block: 'start' })}
        >
          {title}
        </button>
      ))}
    </aside>
  );
}

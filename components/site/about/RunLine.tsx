'use client';

import { useRef } from 'react';
import { useFrame } from '@/components/site/frame';
import { vars } from '@/components/site/vars';
import { runSteps } from '@/lib/site/copy';
import { clamp } from '@/lib/site/scene';

/** Chaos to momentum, on a line that fills as it is scrolled into view. */
export default function RunLine() {
  const run = useRef<HTMLDivElement>(null);

  useFrame(() => {
    if (!run.current) return;
    const height = window.innerHeight;
    const top = run.current.getBoundingClientRect().top;
    run.current.style.setProperty('--rp', String(clamp((height * 0.8 - top) / (height * 0.45))));
  });

  return (
    <div className="run" ref={run}>
      <i className="run-l" />
      {runSteps.map(([name, text], i) => (
        <div key={name} data-r="" style={vars({ '--d': `${i * 0.1}s` })}>
          <b>{name}</b>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}

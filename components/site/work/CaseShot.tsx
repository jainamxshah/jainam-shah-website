'use client';

import { useRef } from 'react';
import { reducedMotion, useFrame } from '@/components/site/frame';
import { clamp, ease } from '@/lib/site/scene';

/** The case window, which tilts flat as it is scrolled into view. */
export default function CaseShot({ children }: { children: React.ReactNode }) {
  const shot = useRef<HTMLDivElement>(null);

  useFrame(() => {
    const frame = shot.current?.querySelector<HTMLElement>('.frame');
    if (!frame) return;
    const height = window.innerHeight;
    const flat = ease(clamp(1 - (frame.getBoundingClientRect().top - height * 0.12) / (height * 0.62)));
    if (!reducedMotion()) {
      frame.style.transform = `rotateX(${(1 - flat) * 26}deg) scale(${0.9 + 0.1 * flat})`;
    }
    frame.classList.toggle('live', flat > 0.6);
  });

  return (
    <div className="cshot" ref={shot}>
      <div>{children}</div>
    </div>
  );
}

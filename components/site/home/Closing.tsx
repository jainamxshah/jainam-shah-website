'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { reducedMotion, useFrame } from '@/components/site/frame';
import { memory, useMemory } from '@/components/site/memory';
import { closingLine, topRead } from '@/lib/site/memory';
import { clamp, ease } from '@/lib/site/scene';

/** The closing call. Its line names the product the visitor spent longest on. */
export default function Closing({ names }: { names: Record<string, string> }) {
  const top = topRead(useMemory(), names);
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) memory().noteOnce('end', 'Read to the end');
      },
      { threshold: 0.5 }
    );
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);

  useFrame(() => {
    const el = heading.current;
    if (!el || reducedMotion()) return;
    const height = window.innerHeight;
    const near = clamp(1 - (el.getBoundingClientRect().top - height * 0.4) / (height * 0.6));
    el.style.transform = `scale(${0.86 + 0.14 * ease(near)})`;
  });

  return (
    <section className="sec wrap cta-b" ref={section}>
      <h2 className="h1" ref={heading}>
        What are you building?
      </h2>
      <p className="lead" style={{ textAlign: 'center' }}>
        {closingLine(top ? names[top] : undefined)}
      </p>
      <Link className="btn" data-mag="" href="/contact">
        Start a project
      </Link>
    </section>
  );
}

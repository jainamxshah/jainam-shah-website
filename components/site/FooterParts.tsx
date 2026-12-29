'use client';

import { useEffect, useState } from 'react';
import { contact, plural } from '@/lib/site/copy';
import CopyButton from './CopyButton';
import { scrollBehavior } from './frame';
import { useMemory } from './memory';

export function CopyAddress() {
  return <CopyButton text={() => contact.email}>Copy address</CopyButton>;
}

// Read in the browser: the pages are prerendered, so a build-time year would go stale.
export function Copyright() {
  const [year, setYear] = useState<number>();
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <span>© {year} Jainam Shah</span>;
}

export function FooterMemory() {
  const { notes } = useMemory();
  return (
    <span id="footMem">
      {notes.length > 0 && `This site remembers ${plural(notes.length, 'thing')} about your visit.`}
    </span>
  );
}

export function ToTop() {
  return (
    <button
      type="button"
      id="toTop"
      onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
    >
      Back to top ↑
    </button>
  );
}

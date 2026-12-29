'use client';

import { useMemory } from '@/components/site/memory';
import { readList, topRead } from '@/lib/site/memory';

/** "What this site remembers", listed beside the contact form. */
export default function Remembered({ names }: { names: Record<string, string> }) {
  const state = useMemory();
  const read = readList(state, names).map((slug) => names[slug]);
  const top = topRead(state, names);
  const lines = state.visits
    ? [
        `Visit number ${state.visits}`,
        read.length ? `You read: ${read.join(', ')}` : 'You have not opened a product yet',
        top ? `Longest on ${names[top]}, ${Math.round(state.dwell[top])} seconds` : '',
      ].filter(Boolean)
    : [];

  return (
    <div className="card knows" data-r="">
      <span className="label">What this site remembers</span>
      <ul style={{ padding: 0, marginTop: 8 }}>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

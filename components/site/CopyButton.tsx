'use client';

import { useRef, useState } from 'react';

interface Props {
  text: () => string;
  children: string;
}

export default function CopyButton({ text, children }: Props) {
  const [result, setResult] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setResult('Copied');
    } catch {
      setResult('Copying is blocked here');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult(''), 1800);
  };

  return (
    <button type="button" className="copy" onClick={copy}>
      {result || children}
    </button>
  );
}

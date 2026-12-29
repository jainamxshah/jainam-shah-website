import { useEffect, useRef } from 'react';

type Update = () => void;

const updates = new Set<Update>();
let request = 0;

function run() {
  request = requestAnimationFrame(run);
  updates.forEach((update) => update());
}

/** One animation frame loop for the whole site. It stops when nothing listens. */
export function onFrame(update: Update) {
  updates.add(update);
  if (!request) request = requestAnimationFrame(run);
  return () => {
    updates.delete(update);
    if (updates.size) return;
    cancelAnimationFrame(request);
    request = 0;
  };
}

export function useFrame(update: Update) {
  const latest = useRef(update);
  useEffect(() => {
    latest.current = update;
  });
  useEffect(() => onFrame(() => latest.current()), []);
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

export const scrollBehavior = (): ScrollBehavior => (reducedMotion() ? 'auto' : 'smooth');

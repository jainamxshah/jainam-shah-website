import { useSyncExternalStore } from 'react';
import { createMemory, emptyMemory, MEMORY_KEY, type Memory } from '@/lib/site/memory';

let store: Memory | undefined;
const serverState = emptyMemory();

export function memory() {
  if (store) return store;
  const created = (store = createMemory(() => window.localStorage));
  // Another tab may have saved since, also while this page sat in the back-forward cache.
  window.addEventListener('storage', (e) => {
    if (e.key === MEMORY_KEY || e.key === null) created.reload();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) created.reload();
  });
  return created;
}

const subscribe = (listener: () => void) => memory().subscribe(listener);

export const useMemory = () =>
  useSyncExternalStore(
    subscribe,
    () => memory().get(),
    () => serverState
  );

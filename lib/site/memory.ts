export const MEMORY_KEY = 'js-portfolio-memory';
const MAX_NOTES = 40;

export interface Note {
  v: number;
  t: number;
  text: string;
  c?: string;
}

export interface MemoryState {
  visits: number;
  notes: Note[];
  dwell: Record<string, number>;
  last: string;
}

type Store = Pick<Storage, 'getItem' | 'setItem'>;

export const emptyMemory = (): MemoryState => ({ visits: 0, notes: [], dwell: {}, last: '' });

const isNote = (value: unknown): value is Note => {
  const note = value as Partial<Note> | null;
  return (
    Number.isFinite(note?.v) &&
    Number.isFinite(note?.t) &&
    typeof note?.text === 'string' &&
    (note.c === undefined || typeof note.c === 'string')
  );
};

// Storage can hold anything: keep the parts that have the right shape.
function parseMemory(saved: unknown): MemoryState {
  const { visits, notes, dwell, last } = (saved ?? {}) as Record<string, unknown>;
  return {
    visits: Number.isFinite(visits) ? (visits as number) : 0,
    notes: Array.isArray(notes) ? notes.filter(isNote) : [],
    dwell: Object.fromEntries(
      Object.entries((dwell ?? {}) as object).filter(([, seconds]) => Number.isFinite(seconds))
    ) as Record<string, number>,
    last: typeof last === 'string' ? last : '',
  };
}

/** What the site remembers about this visitor, kept in their browser only. */
export function createMemory(storage: () => Store, now: () => number = Date.now) {
  const started = now();
  const told = new Set<string>();
  const listeners = new Set<() => void>();
  let state = read();
  let visited = false;
  let arrived = false;
  let lastNote = 0;
  let lastWas = '';

  function read(): MemoryState {
    try {
      return parseMemory(JSON.parse(storage().getItem(MEMORY_KEY) ?? 'null'));
    } catch {
      // Blocked or unreadable storage: remember for this visit only.
      return emptyMemory();
    }
  }

  function set(next: MemoryState) {
    state = next;
    try {
      storage().setItem(MEMORY_KEY, JSON.stringify(state));
    } catch {
      // Same as above.
    }
    listeners.forEach((listener) => listener());
  }

  function startVisit() {
    if (visited) return;
    visited = true;
    lastWas = state.last;
    set({ ...state, visits: state.visits + 1 });
  }

  function note(text: string, c?: string) {
    startVisit();
    const previous = state.notes.at(-1);
    // React runs effects twice in development; one action stays one note.
    if (previous?.text === text && previous.v === state.visits && now() - lastNote < 1000) return;
    lastNote = now();
    const entry = { v: state.visits, t: Math.floor((now() - started) / 1000), text, c };
    set({ ...state, notes: [...state.notes, entry].slice(-MAX_NOTES) });
  }

  return {
    get: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    note,
    /** Takes over what was saved since this copy was read. */
    reload() {
      state = read();
      listeners.forEach((listener) => listener());
    },
    noteOnce(key: string, text: string, c?: string) {
      if (told.has(key)) return;
      told.add(key);
      note(text, c);
    },
    arrive() {
      if (arrived) return;
      arrived = true;
      startVisit();
      note(state.visits > 1 ? 'Welcome back' : 'You arrived');
    },
    /** Where the previous visit ended. */
    lastVisit() {
      startVisit();
      return lastWas;
    },
    setLast(last: string) {
      startVisit();
      set({ ...state, last });
    },
    track(id: string, seconds: number) {
      set({ ...state, dwell: { ...state.dwell, [id]: (state.dwell[id] ?? 0) + seconds } });
    },
    forget() {
      told.clear();
      set({ ...emptyMemory(), visits: state.visits });
      note('Forgot everything, as asked');
    },
  };
}

export type Memory = ReturnType<typeof createMemory>;

/** Times a read. `restart` leaves out time spent away from the page. */
export function stopwatch(now: () => number = Date.now) {
  let since = now();
  const restart = () => void (since = now());
  return {
    restart,
    /** Seconds since the last lap or restart. */
    lap() {
      const seconds = (now() - since) / 1000;
      restart();
      return seconds;
    },
  };
}

// Saved ids can outlive the products they named.
const reads = ({ dwell }: MemoryState, known: object) =>
  Object.entries(dwell).filter(([id, seconds]) => Object.hasOwn(known, id) && seconds >= 2);

export function readList(state: MemoryState, known: object): string[] {
  return reads(state, known).map(([id]) => id);
}

export function topRead(state: MemoryState, known: object): string | null {
  return reads(state, known).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function closingLine(topName: string | undefined): string {
  return topName
    ? `You spent longest on ${topName}. That is a good place to start the conversation.`
    : 'Tell me the problem in two lines and I will tell you whether I can help.';
}

const needs: Record<string, string> = {
  'Growth and AI search': 'I need my product found in search and AI answers. It is ',
  'Fixing an existing product': 'I have a product that needs fixing. It is ',
  'Something else': '',
};

export function draftMessage(topic: string, readNames: string[]): string {
  const hello = readNames.length
    ? `Hi Jainam, I looked at ${new Intl.ListFormat('en').format(readNames)} on your site. `
    : 'Hi Jainam, ';
  return hello + (needs[topic] ?? "I'm building ");
}

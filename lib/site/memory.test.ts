import assert from 'node:assert/strict';
import test from 'node:test';
import {
  closingLine,
  createMemory,
  draftMessage,
  readList,
  stopwatch,
  topRead,
  MEMORY_KEY,
} from './memory';

const known = { natasha: 'Natasha', surfgeo: 'Surfgeo' };

function fakeStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

function setup(storage = fakeStorage()) {
  let time = 1_000_000;
  const memory = createMemory(() => storage, () => time);
  return { memory, storage, wait: (s: number) => (time += s * 1000) };
}

test('counts one visit per page load and keeps it in storage', () => {
  const first = setup();
  first.memory.arrive();
  first.memory.arrive();
  assert.equal(first.memory.get().visits, 1);
  assert.deepEqual(
    first.memory.get().notes.map((n) => n.text),
    ['You arrived']
  );

  const second = setup(first.storage);
  second.memory.arrive();
  assert.equal(second.memory.get().visits, 2);
  assert.equal(second.memory.get().notes.at(-1)?.text, 'Welcome back');
  assert.ok(first.storage.getItem(MEMORY_KEY));
});

test('the same note twice in a row is one note', () => {
  const { memory, wait } = setup();
  memory.note('Opened Work');
  memory.note('Opened Work');
  assert.equal(memory.get().notes.length, 1);
  wait(2);
  memory.note('Opened Work');
  assert.equal(memory.get().notes.length, 2);
  assert.equal(memory.get().notes[1].t, 2);
});

test('keeps the last 40 notes', () => {
  const { memory } = setup();
  for (let i = 0; i < 45; i++) memory.note(`n${i}`);
  assert.equal(memory.get().notes.length, 40);
  assert.equal(memory.get().notes[0].text, 'n5');
});

test('dwell time picks the longest read once it passes two seconds', () => {
  const { memory } = setup();
  memory.track('surfgeo', 1.5);
  assert.equal(topRead(memory.get(), known), null);
  memory.track('natasha', 5);
  memory.track('surfgeo', 1);
  assert.equal(topRead(memory.get(), known), 'natasha');
  assert.deepEqual(readList(memory.get(), known).sort(), ['natasha', 'surfgeo']);
});

test('a saved product that no longer exists is left out', () => {
  const { memory } = setup();
  memory.track('gone', 90);
  memory.track('constructor', 80);
  memory.track('natasha', 5);
  assert.deepEqual(readList(memory.get(), known), ['natasha']);
  assert.equal(topRead(memory.get(), known), 'natasha');
});

test('a tab takes over what another tab saved, so Forget stays done', () => {
  const a = setup();
  a.memory.track('natasha', 5);
  const b = setup(a.storage);
  let told = 0;
  b.memory.subscribe(() => told++);
  a.memory.forget();
  b.memory.reload();
  assert.equal(told, 1);
  b.memory.note('Opened Work');
  assert.deepEqual(b.memory.get().dwell, {});
});

test('damaged entries are dropped, the rest is kept', () => {
  const storage = fakeStorage();
  const good = { v: 1, t: 0, text: 'You arrived' };
  storage.setItem(
    MEMORY_KEY,
    JSON.stringify({
      visits: 2,
      notes: [null, 'x', { v: 1 }, { ...good, c: 5 }, good],
      dwell: { natasha: 9, surfgeo: 'long', lexora: null },
      last: 4,
    })
  );
  const state = setup(storage).memory.get();
  assert.deepEqual(state, { visits: 2, notes: [good], dwell: { natasha: 9 }, last: '' });

  storage.setItem(MEMORY_KEY, '{"visits":1,"notes":[],"dwell":null}');
  assert.deepEqual(setup(storage).memory.get().dwell, {});
});

test('time away from the page is not reading time', () => {
  let time = 0;
  const watch = stopwatch(() => time);
  time = 4000;
  assert.equal(watch.lap(), 4);
  time = 600_000;
  watch.restart();
  time = 602_000;
  assert.equal(watch.lap(), 2);
});

test('forget clears notes and dwell but keeps the visit count', () => {
  const { memory } = setup();
  memory.arrive();
  memory.track('natasha', 5);
  memory.forget();
  assert.equal(memory.get().visits, 1);
  assert.deepEqual(memory.get().dwell, {});
  assert.deepEqual(
    memory.get().notes.map((n) => n.text),
    ['Forgot everything, as asked']
  );
});

test('noteOnce writes a note for a key only once until forgotten', () => {
  const { memory, wait } = setup();
  memory.noteOnce('end', 'Read to the end');
  wait(5);
  memory.noteOnce('end', 'Read to the end');
  assert.equal(memory.get().notes.length, 1);
});

test('works when storage is blocked or holds something else', () => {
  const blocked = createMemory(() => {
    throw new Error('blocked');
  });
  blocked.arrive();
  assert.equal(blocked.get().notes.length, 1);

  const storage = fakeStorage();
  storage.setItem(MEMORY_KEY, '{"visits":"x"}');
  const odd = setup(storage).memory;
  odd.arrive();
  assert.equal(odd.get().visits, 1);
});

test('closing line and drafted message follow what was read', () => {
  assert.equal(
    closingLine(undefined),
    'Tell me the problem in two lines and I will tell you whether I can help.'
  );
  assert.equal(
    closingLine('Natasha'),
    'You spent longest on Natasha. That is a good place to start the conversation.'
  );
  assert.equal(draftMessage('', []), "Hi Jainam, I'm building ");
  assert.equal(
    draftMessage('Fixing an existing product', ['Natasha', 'Lexora']),
    'Hi Jainam, I looked at Natasha and Lexora on your site. I have a product that needs fixing. It is '
  );
  assert.equal(draftMessage('Something else', []), 'Hi Jainam, ');
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { reveal, showNow } from './reveal';

function element() {
  const names = new Set<string>();
  return {
    names,
    hasAttribute: (name: string) => names.has(name),
    setAttribute: (name: string) => void names.add(name),
    removeAttribute: (name: string) => void names.delete(name),
  };
}

const onScreen = { isIntersecting: true, isOutside: false };
const outside = { isIntersecting: false, isOutside: true };
const atTheEdge = { isIntersecting: false, isOutside: false };

test('text on screen when scripts arrive is never hidden', () => {
  const el = element();
  assert.equal(reveal(el, onScreen), true);
  assert.deepEqual([...el.names], ['data-in']);

  const edge = element();
  assert.equal(reveal(edge, atTheEdge), false);
  assert.deepEqual([...edge.names], []);
});

test('text outside the screen waits, then reveals when scrolled to', () => {
  const el = element();
  assert.equal(reveal(el, outside), false);
  assert.deepEqual([...el.names].sort(), ['data-late', 'data-wait']);
  assert.equal(reveal(el, onScreen), true);
  assert.deepEqual([...el.names].sort(), ['data-in', 'data-late']);
});

test('a card shown at once does not wait or animate', () => {
  const el = element();
  reveal(el, outside);
  showNow(el);
  assert.deepEqual([...el.names].sort(), ['data-in', 'data-late']);
  reveal(el, outside);
  assert.equal(el.names.has('data-wait'), false);
});

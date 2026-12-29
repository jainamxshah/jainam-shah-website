import assert from 'node:assert/strict';
import test from 'node:test';
import { plural } from './copy';

test('one of a thing is singular', () => {
  assert.equal(plural(1, 'note'), '1 note');
  assert.equal(plural(0, 'note'), '0 notes');
  assert.equal(plural(7, 'thing'), '7 things');
});

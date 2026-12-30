import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { projects } from '../projects';
import { demoUrl, getPrototype, nextPrototype, prototypes } from './prototypes';

test('five prototypes, apart from the five products', () => {
  assert.deepEqual(
    prototypes.map((p) => p.slug),
    ['naapa', 'clinivani', 'dwarpala', 'fairgate', 'claivo']
  );
  for (const p of prototypes) assert.ok(!projects.some((x) => x.slug.toLowerCase() === p.slug));
  assert.equal(getPrototype('natasha'), undefined);
  assert.equal(nextPrototype('naapa').slug, 'clinivani');
  assert.equal(nextPrototype('claivo').slug, 'naapa');
  assert.equal(demoUrl('naapa'), '/demos/naapa/index.html');
});

test('every shot exists, has alt text and a caption', () => {
  for (const p of prototypes) {
    assert.equal(p.shots.length, 3, p.slug);
    for (const shot of p.shots) {
      assert.ok(existsSync(join('public', shot.src)), shot.src);
      assert.ok(shot.alt.length > 20 && shot.caption.length > 10, shot.src);
    }
  }
});

test('no outcome figures', () => {
  assert.doesNotMatch(
    JSON.stringify(prototypes),
    /\d\s*%|\d[\d,]*\+|\b\d+(\.\d+)?x\b|accuracy|revenue|faster|happy customers/i
  );
});

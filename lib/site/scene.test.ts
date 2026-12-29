import assert from 'node:assert/strict';
import test from 'node:test';
import { carousel, dotProgress, heroFade, ringStop, scrollToCard, windowPose } from './scene';

test('a stacked card is found where it sits in the page, not where it is stuck', () => {
  // A sticky card: 900px down the page, held 110px below the top once scrolled past.
  const view = {
    scrollY: 2700,
    scrollTo(_x: number, y: number) {
      this.scrollY = y;
    },
  };
  const card = { getBoundingClientRect: () => ({ top: Math.max(110, 900 - view.scrollY) }) };
  scrollToCard(card, view);
  assert.equal(view.scrollY, 790);
});

test('the hero is gone, not only transparent, once it has faded', () => {
  assert.equal(heroFade(0), 1);
  assert.ok(heroFade(0.3) > 0);
  assert.equal(heroFade(0.45), 0);
  assert.equal(heroFade(3), 0);
});

test('carousel starts on the hero and ends on the last window', () => {
  assert.deepEqual(carousel(0, 5), { g: 0, settle: 0, offset: 0, active: 0 });
  const end = carousel(1, 5);
  assert.equal(end.settle, 1);
  assert.equal(end.active, 4);
});

test('a dot scrolls to the spot where its window is in front', () => {
  for (const count of [3, 5, 7]) {
    for (let i = 0; i < count; i++) {
      assert.equal(carousel(dotProgress(i, count), count).active, i, `${i} of ${count}`);
    }
  }
});

test('ring walks every stop and closes the circle', () => {
  assert.deepEqual(ringStop(0, 6), { angle: 0, index: 0 });
  assert.deepEqual(ringStop(1, 6), { angle: 360, index: 5 });
  assert.equal(ringStop(0.5, 6).index, 3);
});

test('the front window is flat and clear', () => {
  const front = windowPose(0, 700, true);
  assert.equal(front.fog, 0);
  assert.equal(front.opacity, 1);
  assert.equal(front.zIndex, 100);
  assert.equal(windowPose(3, 700, true).opacity, 0);
});

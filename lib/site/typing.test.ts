import assert from 'node:assert/strict';
import test, { mock } from 'node:test';
import { typeOut } from './typing';

test('a draft types itself in, and can be finished or left as it is', () => {
  mock.timers.enable({ apis: ['setInterval'] });

  const field = { value: 'old' };
  const typing = typeOut(field, 'Hello');
  mock.timers.tick(22);
  assert.equal(field.value, 'He');
  assert.equal(typing.running(), true);
  typing.finish();
  assert.equal(field.value, 'Hello');
  assert.equal(typing.running(), false);
  mock.timers.tick(220);
  assert.equal(field.value, 'Hello');

  const left = typeOut(field, 'Hello');
  mock.timers.tick(22);
  left.stop();
  left.finish();
  assert.equal(field.value, 'He');

  const done = typeOut(field, 'Hi');
  mock.timers.tick(22);
  assert.equal(done.running(), false);
  mock.timers.reset();
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

test('public pages undo the sideways overflow of the shared styles, so pinned sections pin', () => {
  const css = readFileSync(join('app', '(site)', 'site.css'), 'utf8');
  assert.match(css, /:root:has\(\.site\) \{[^}]*overflow-x:visible;[^}]*\}/);
  assert.match(css, /:root:has\(\.site\) body \{[^}]*overflow-x:clip;[^}]*\}/);
});

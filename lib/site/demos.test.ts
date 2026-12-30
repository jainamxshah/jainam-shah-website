import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import nextConfig from '../../next.config';

const slugs = ['naapa', 'clinivani', 'dwarpala', 'fairgate', 'claivo'];
const label =
  'Prototype. The data is invented; AI, calls, payments and email are simulated. Nothing is sent or charged.';
const folder = (slug: string) => join('public', 'demos', slug);
const read = (file: string) => readFileSync(file, 'utf8');
const scripts = (slug: string) =>
  readdirSync(folder(slug))
    .map((name) => read(join(folder(slug), name)))
    .join('\n');

test('every file a demo names is there', () => {
  for (const slug of slugs) {
    const html = read(join(folder(slug), 'index.html'));
    const named = [...html.matchAll(/(?:src|href)="([\w-]+\.(?:js|css))"/g)].map((m) => m[1]);
    assert.ok(named.includes('style.css') && named.length > 3, slug);
    for (const file of named) assert.ok(existsSync(join(folder(slug), file)), `${slug}/${file}`);
  }
});

test('no serve or test file is copied', () => {
  for (const slug of slugs) {
    for (const name of readdirSync(folder(slug))) {
      assert.match(name, /^(index\.html|[\w-]+\.(js|css))$/);
      assert.doesNotMatch(name, /^(serve|test)/, `${slug}/${name}`);
    }
  }
});

test('every start screen carries the label and a way to its case page', () => {
  for (const slug of slugs) {
    const code = scripts(slug);
    assert.equal(code.split(label).length, 2, `${slug}: label shown once`);
    assert.ok(code.includes(`href="/work/${slug}"`), `${slug}: case page link`);
  }
});

test('no product web address', () => {
  const address = /\b(naapa|clinivani|dwarpala|fairgate|claivo)\.[a-z]{2,}/i;
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]
    );
  const files = ['app', 'components', 'lib', join('public', 'demos')]
    .flatMap(walk)
    .filter((f) => /\.(tsx?|jsx?|css|html)$/.test(f) && !f.endsWith('.test.ts'));
  for (const file of files) assert.doesNotMatch(read(file), address, file);
});

test('demos are kept out of search results', async () => {
  const rules = await nextConfig.headers!();
  const demos = rules.find((rule) => rule.source === '/demos/:path*');
  assert.deepEqual(demos?.headers, [{ key: 'X-Robots-Tag', value: 'noindex' }]);
});

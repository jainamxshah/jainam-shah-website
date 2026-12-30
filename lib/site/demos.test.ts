import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';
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

const demoHeaders = async () => {
  const rules = await nextConfig.headers!();
  const demos = rules.find((rule) => rule.source === '/demos/:path*');
  return new Map(demos?.headers.map((h) => [h.key, h.value]));
};

test('demos are kept out of search results', async () => {
  assert.equal((await demoHeaders()).get('X-Robots-Tag'), 'noindex');
});

test('the demo script policy allows each inline script by its hash and nothing looser', async () => {
  const policy = (await demoHeaders()).get('Content-Security-Policy') ?? '';
  const scriptSrc = policy.match(/script-src ([^;]+)/)?.[1] ?? '';
  assert.ok(scriptSrc.startsWith("'self'"), scriptSrc);
  assert.doesNotMatch(scriptSrc, /unsafe|\*|https?:|data:|blob:/);
  for (const slug of slugs) {
    const html = read(join(folder(slug), 'index.html'));
    for (const [, inline] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      const hash = createHash('sha256').update(inline).digest('base64');
      assert.ok(scriptSrc.includes(`'sha256-${hash}'`), `${slug}: ${inline}`);
    }
  }
});

test('no demo relies on an inline event handler', () => {
  for (const slug of slugs) {
    assert.doesNotMatch(scripts(slug), /<[a-z][^<>]*\son[a-z]+\s*=/i, slug);
  }
});

// Runs a demo's own scripts against a page that does nothing, so a screen can be built as text.
function screen(slug: string, expression: string): string {
  const nothing: () => void = new Proxy(function () {}, {
    get: (_, key) =>
      key === Symbol.toPrimitive ? () => '' : key === 'forEach' ? () => {} : nothing,
    set: () => true,
    apply: () => nothing,
  });
  const context = createContext({
    document: {
      querySelector: () => nothing,
      querySelectorAll: () => [],
      getElementById: () => null,
      addEventListener() {},
      body: nothing,
      documentElement: nothing,
    },
    window: { addEventListener() {}, scrollTo() {}, matchMedia: () => nothing },
    location: { hash: '#/start' },
    localStorage: { getItem: () => null, setItem() {} },
    navigator: {},
    console,
    setTimeout() {},
    clearTimeout() {},
    setInterval() {},
  });
  const html = read(join(folder(slug), 'index.html'));
  const code = [...html.matchAll(/<script src="([\w-]+\.js)"/g)]
    .map((m) => read(join(folder(slug), m[1])))
    .join('\n');
  return runInContext(`${code}\n${expression}`, context);
}

test('text from the address bar, typed or saved is shown as text, never as markup', () => {
  const value = JSON.stringify('"><img src=x onerror=p()>');
  const cases: [string, string, string][] = [
    ['dwarpala', 'the activity address', `S = seed(); val(ROUTES['a/activity'](${value}).body)`],
    [
      'dwarpala',
      'a tool server name',
      `S = seed(); S.servers[0].n = ${value}; val(ROUTES['a/data']().body)`,
    ],
    [
      'dwarpala',
      'a member name',
      `S = seed(); S.members.forEach(m => { m.n = ${value}; m.state = 'active'; }); val(ROUTES['a/settings']('team').body)`,
    ],
    [
      'naapa',
      'a step name',
      `S.templates.lehenga.steps[0][0] = ${value}; val(ROUTES['b/templates']('lehenga').body)`,
    ],
    [
      'naapa',
      'a customer name',
      `const o = S.orders.find(x => x.status === 'Waiting for approval'); S.cust = o.id; customer(o.cust).name = ${value}; val(ROUTES['c/approve']().body)`,
    ],
  ];
  for (const [slug, what, expression] of cases) {
    const out = screen(slug, expression);
    assert.ok(out.includes('&lt;img src=x'), `${slug}, ${what}: the value is on the screen`);
    assert.ok(!out.includes('<img src=x'), `${slug}, ${what}`);
  }
});

// The header rule matches the address as spelled, so /%64emos/ gets the page without it
test('every demo page carries the policy and noindex itself, ahead of anything that loads', async () => {
  const policy = (await demoHeaders()).get('Content-Security-Policy');
  for (const slug of slugs) {
    const html = read(join(folder(slug), 'index.html'));
    const before = html.slice(0, html.search(/<(script|link|style)\b/));
    const meta = before.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/);
    assert.equal(meta?.[1], policy, slug);
    assert.ok(before.includes('<meta name="robots" content="noindex">'), `${slug}: noindex`);
  }
});

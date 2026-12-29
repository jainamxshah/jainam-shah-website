import assert from 'node:assert/strict';
import test from 'node:test';
import { articles, getAllArticles } from '../articles';
import { projects } from '../projects';
import { getNotes } from './notes';
import { getProduct, nextProduct, products } from './showcase';

test('every project has a showcase entry, in the design order', () => {
  assert.deepEqual(
    products.map((p) => p.slug),
    ['natasha', 'surfgeo', 'Lexora', 'Fyntra', 'punchly']
  );
  assert.equal(products.length, projects.length);
});

test('tags and stack come from lib/projects', () => {
  const natasha = getProduct('natasha')!;
  assert.deepEqual(natasha.tags, ['Agentic AI', 'Voice', 'Vision', 'Persistence']);
  assert.deepEqual(natasha.stack, ['GPT-4', 'Whisper', 'ElevenLabs', 'Computer Vision']);
});

test('next project cycles through the list', () => {
  assert.equal(nextProduct('natasha').slug, 'surfgeo');
  assert.equal(nextProduct('punchly').slug, 'natasha');
  assert.equal(getProduct('lexora'), undefined);
});

test('no product carries a web address', () => {
  assert.doesNotMatch(JSON.stringify(products), /\b[a-z]+\.(app|com|ai|in)\b/i);
});

test('notes are newest first with the design labels', () => {
  const notes = getNotes();
  assert.equal(notes.length, articles.length);
  assert.deepEqual(
    notes.map((n) => n.slug),
    getAllArticles().map((a) => a.slug)
  );
  assert.deepEqual([...new Set(notes.map((n) => n.category))], ['AI', 'Growth', 'Product', 'Design']);
  assert.equal(notes[0].featured, true);
  assert.equal(notes[1].title, 'The compounding return of search-first architecture');
  assert.equal(notes[1].date, '28 Nov 2025');
  assert.equal(notes[1].readTime, '6 min');
});

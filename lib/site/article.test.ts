import assert from 'node:assert/strict';
import test from 'node:test';
import { articles } from '../articles';
import { parseArticle, segments, type Block } from './article';

const textOf = (b: Block) => ('items' in b ? b.items : [b.text]);
const plain = (s: string) => segments(s).map((x) => x.text).join('');

test('splits an article into intro and sections', () => {
  const doc = parseArticle('One\n\nTwo\n\n## Head\n\n### Sub\n\n- a\n- b\n\n1. c\n\n> q\n> r\n\nEnd');
  assert.deepEqual(doc.intro, [
    { type: 'p', text: 'One' },
    { type: 'p', text: 'Two' },
  ]);
  assert.deepEqual(doc.sections, [
    {
      title: 'Head',
      blocks: [
        { type: 'h3', text: 'Sub' },
        { type: 'ul', items: ['a', 'b'] },
        { type: 'ol', items: ['c'] },
        { type: 'quote', text: 'q r' },
        { type: 'p', text: 'End' },
      ],
    },
  ]);
});

test('bold text becomes its own segment', () => {
  assert.deepEqual(segments('**Product A** spends'), [
    { text: 'Product A', bold: true },
    { text: ' spends', bold: false },
  ]);
});

test('no line of any article is lost', () => {
  for (const article of articles) {
    const doc = parseArticle(article.content);
    const parsed = [
      ...doc.intro.flatMap(textOf),
      ...doc.sections.flatMap((s) => [s.title, ...s.blocks.flatMap(textOf)]),
    ]
      .map(plain)
      .join(' ');
    const source = article.content
      .split('\n')
      .map((line) => line.replace(/^(#{2,3} |> |- |\d+\. )/, '').replaceAll('**', ''))
      .filter((line) => line.trim())
      .join(' ');
    assert.equal(parsed, source, article.slug);
  }
});

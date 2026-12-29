export type Block =
  | { type: 'p' | 'h3' | 'quote'; text: string }
  | { type: 'ul' | 'ol'; items: string[] };

export interface ArticleDoc {
  intro: Block[];
  sections: { title: string; blocks: Block[] }[];
}

// Reads the small markdown subset used in lib/articles.
export function parseArticle(content: string): ArticleDoc {
  const doc: ArticleDoc = { intro: [], sections: [] };
  let blocks = doc.intro;
  // A list or quote stays open only while the next line continues it.
  let open = null as Block | null;

  for (const line of content.split('\n')) {
    const item = /^(- |\d+\. )(.*)$/.exec(line);
    if (line.startsWith('## ')) {
      blocks = [];
      doc.sections.push({ title: line.slice(3), blocks });
      open = null;
    } else if (item) {
      const type = item[1] === '- ' ? 'ul' : 'ol';
      if (open?.type === type) open.items.push(item[2]);
      else blocks.push((open = { type, items: [item[2]] }));
    } else if (line.startsWith('> ')) {
      if (open?.type === 'quote') open.text += ` ${line.slice(2)}`;
      else blocks.push((open = { type: 'quote', text: line.slice(2) }));
    } else {
      open = null;
      if (line.startsWith('### ')) blocks.push({ type: 'h3', text: line.slice(4) });
      else if (line.trim()) blocks.push({ type: 'p', text: line });
    }
  }

  return doc;
}

export function segments(text: string): { text: string; bold: boolean }[] {
  return text
    .split(/\*\*(.*?)\*\*/g)
    .map((part, i) => ({ text: part, bold: i % 2 === 1 }))
    .filter((part) => part.text);
}

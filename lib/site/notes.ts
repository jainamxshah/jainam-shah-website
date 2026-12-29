import { getAllArticles, type Article } from '../articles';

export interface NoteCard {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  featured: boolean;
}

// Shorter labels from the approved design. An article without one shows its own fields.
const labels: Record<string, { category: string; title: string; excerpt: string }> = {
  'why-most-ai-products-fail': {
    category: 'AI',
    title: "Why most AI products fail, and how to build ones that don't",
    excerpt:
      'The gap between AI demos and production systems shows what people get wrong about making AI products work.',
  },
  'compounding-roi-search-first-architecture': {
    category: 'Growth',
    title: 'The compounding return of search-first architecture',
    excerpt:
      'Why the most valuable products are engineered for organic discovery from day one, not retrofitted for SEO later.',
  },
  'idea-to-10k-users-playbook': {
    category: 'Product',
    title: 'From idea to 10K users: a launch playbook',
    excerpt:
      'A systematic way to take a product from concept to traction, based on patterns from successful launches.',
  },
  'designing-for-conversion': {
    category: 'Design',
    title: 'Designing for conversion without dark patterns',
    excerpt: 'How to build interfaces that convert without manipulating users.',
  },
  'ai-seo-competitive-moat': {
    category: 'AI',
    title: 'AI + SEO: the new competitive moat',
    excerpt: 'How AI is changing search, and why companies that adapt now will lead the next decade.',
  },
};

function toCard(article: Article, index: number): NoteCard {
  const { category, title, excerpt } = labels[article.slug] ?? article;
  return {
    slug: article.slug,
    category,
    title,
    excerpt,
    date: new Date(article.date).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }),
    readTime: article.readTime.replace(' read', ''),
    featured: index === 0,
  };
}

export function getNotes(): NoteCard[] {
  return getAllArticles().map(toCard);
}

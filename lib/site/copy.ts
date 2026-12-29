export const contact = {
  email: 'jainams471@gmail.com',
  linkedin: 'https://linkedin.com/in/jainam-shah-aiml',
  github: 'https://github.com/jainamxshah',
  x: 'https://twitter.com/jainamxshahh',
};

export const nav = [
  { href: '/work', label: 'Work' },
  { href: '/what-i-do', label: 'About' },
  { href: '/insights', label: 'Notes' },
  { href: '/contact', label: 'Contact' },
];

export const stops = [
  ['Market', 'Who has the problem, and what they pay today to live with it.'],
  ['Product', 'The smallest thing they would use twice.'],
  ['AI systems', 'Retrieval, agents and memory, chosen for that one job.'],
  ['Distribution', 'Built to be found, in search results and in AI answers.'],
  ['Revenue', 'A price from the first day, so that usage means something.'],
  ['Data', 'What people did with it decides the next version.'],
];

export const roles = [
  [
    'Builder',
    "I don't ship decks or demos. I ship working AI systems that users rely on and businesses monetise.",
  ],
  ['Strategist', 'Every feature, model and interface is designed around growth, retention and distribution.'],
  ['Owner', "I treat your product like it's my own, because outcomes matter more than deliverables."],
];

export const arenas: { name: string; text: string; slugs: string[] }[] = [
  {
    name: 'Search-first growth engines',
    text: 'Systems built to win the new era of AI search (GEO).',
    slugs: ['surfgeo'],
  },
  {
    name: 'Agentic AI systems',
    text: 'Autonomous AI identities with long-term memory and personality.',
    slugs: ['natasha'],
  },
  {
    name: 'Legal & compliance AI',
    text: 'RAG-powered analysis of contracts and tax law.',
    slugs: ['Lexora', 'Fyntra'],
  },
  {
    name: 'Productivity & time intelligence',
    text: 'Tools that recover lost billable hours and improve how teams work.',
    slugs: ['punchly'],
  },
  {
    name: 'B2B enterprise SaaS',
    text: 'Full-stack platforms for high-trust production environments.',
    slugs: ['surfgeo', 'punchly'],
  },
];

export const tools = [
  'Next.js',
  'React',
  'Node.js',
  'Python',
  'FastAPI',
  'PostgreSQL',
  'Redis',
  'LangChain',
  'Pinecone',
  'GPT-4',
  'Whisper',
  'ElevenLabs',
  'RAG',
  'Vector search',
  'Vercel',
  'OCR',
];

export const layers = [
  ['Find the market', 'Who pays, how much, and why the fix they use now annoys them.', 'Market'],
  ['Shape the product', 'Scope, flows and the first version someone would pay for.', 'Product'],
  ['Build the AI', 'Retrieval, agents, memory and evaluation, running in production.', 'AI'],
  ['Get it found', 'Search and AI-answer visibility, planned before launch.', 'Reach'],
];

export const runSteps = [
  ['Chaos', 'Ideas, features, half-built models and unclear traction.'],
  ['Clarity', 'We fix the market, the user and the path to growth.'],
  ['System', 'I design the product, the AI and the distribution together.'],
  ['Momentum', 'The product starts bringing in users, data and revenue by itself.'],
];

export const topics = [
  'A new AI product',
  'Growth and AI search',
  'Fixing an existing product',
  'Something else',
];

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

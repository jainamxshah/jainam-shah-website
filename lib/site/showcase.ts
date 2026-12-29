import { getProjectBySlug } from '../projects';

export interface Showcase {
  hue: number;
  kind: string;
  year: string;
  line: string;
  stat: string;
  summary: string;
  role: string;
  domain: string;
  quote: string;
  story: [heading: string, text: string][];
  results: [value: string, label: string][];
  outcome: string;
  flow: string[];
  before: string;
  after: string;
}

export interface Product extends Showcase {
  slug: string;
  name: string;
  tags: string[];
  stack: string[];
}

// Screen order and copy from the approved design, keyed by the slugs in lib/projects.
const showcase: Record<string, Showcase> = {
  natasha: {
    hue: 300,
    kind: 'Agentic assistant',
    year: '2024',
    line: 'A voice assistant that keeps one memory across every session.',
    stat: 'Zero context loss between sessions',
    summary: 'An agentic AI identity with zero context loss across sessions.',
    role: 'Founder & lead engineer',
    domain: 'Agentic AI',
    quote:
      "Natasha doesn't just respond to commands. She anticipates needs, keeps context and acts first.",
    story: [
      [
        'The challenge',
        'AI assistants were becoming interchangeable: same voice, same responses, no personality, no memory. People needed one that remembers conversations, keeps context across sessions and adapts to how they communicate.',
      ],
      [
        'Strategy',
        'Build a persistent identity, not a chatbot. One that learns your patterns, anticipates what you need and changes with you.',
      ],
      [
        'Building it',
        'A multi-modal agent with persistent memory on vector embeddings, a personality engine and proactive scheduling. Whisper handles transcription and ElevenLabs the voice.',
      ],
    ],
    results: [
      ['0', 'context lost between sessions'],
      ['3', 'ways in: voice, text and vision'],
    ],
    outcome: 'Natasha runs tasks on her own, without being prompted at every step.',
    flow: [
      'Voice, text or vision comes in',
      'Whisper transcribes it',
      'Memory is recalled',
      'She acts, then replies',
    ],
    before: 'Every session starts from zero',
    after: 'One memory across every session',
  },
  surfgeo: {
    hue: 240,
    kind: 'Growth engine',
    year: '2024–25',
    line: 'Gets AI companies cited in AI answers, not just ranked in search.',
    stat: '400% more AI citations in 90 days',
    summary: 'AI-driven optimisation that raised organic visibility by 400%.',
    role: 'Founding engineer',
    domain: 'Growth',
    quote:
      "AI doesn't rank pages. It evaluates trust. We optimised for trust signals, not keyword density.",
    story: [
      [
        'The challenge',
        'Traditional SEO was failing as users moved to AI search that writes an answer and skips the links. AI companies were building good products that nobody could find. The job was no longer ranking. It was being cited.',
      ],
      [
        'Strategy',
        'Reframe SEO for the LLM era. We studied patterns across major AI responses and found the signals that separate cited sources from ignored ones: structure an AI can read, authority it recognises, and adapting as its behaviour shifts.',
      ],
      [
        'Building it',
        'A real-time platform that scores content on more than 40 factors tied to AI citation. It has a GEO score dashboard, competitor citation analysis and page generation tuned for LLM retrieval.',
      ],
    ],
    results: [
      ['400%', 'more AI search citations'],
      ['90', 'days to get there'],
      ['40+', 'factors scored on each page'],
    ],
    outcome:
      'Clients report an average 400% increase in AI search citations within the first 90 days.',
    flow: [
      'Your pages go in',
      'Scored on 40+ factors',
      'Compared with cited competitors',
      'Pages tuned for LLM retrieval',
    ],
    before: 'Ranked in search, ignored by AI answers',
    after: 'Cited in AI answers within 90 days',
  },
  Lexora: {
    hue: 25,
    kind: 'Legal intelligence',
    year: '2023–24',
    line: 'Reads contracts clause by clause and flags the risky ones.',
    stat: '75% less review time, 12 law firms',
    summary: 'Cut contract review time by 75% at 90% risk-detection accuracy.',
    role: 'Founder & AI architect',
    domain: 'Legal and tax',
    quote:
      "We didn't build a document search. We built evidence-backed legal reasoning at the clause level.",
    story: [
      [
        'The challenge',
        'Law firms and legal teams were drowning in contracts. Manual review was slow, costly and missed risks buried in dense language. Due diligence took weeks. They needed answers backed by evidence, not generic summaries.',
      ],
      [
        'Strategy',
        'Build a platform that understands contracts, not one that only searches them. Lexora works at the clause level and links each risk to precedent and litigation context.',
      ],
      [
        'Building it',
        'Custom legal NER models extract clauses and LangChain orchestrates retrieval. It has clause-aware search, contract risk scoring and version diffing for material changes.',
      ],
    ],
    results: [
      ['75%', 'less contract review time'],
      ['90%', 'risk detection accuracy'],
      ['12', 'law firms using it'],
    ],
    outcome: 'Lexora has been adopted by 12 law firms.',
    flow: ['Contract uploaded', 'Clauses extracted', 'Risk scored per clause', 'Linked to precedent'],
    before: 'Weeks of manual due diligence',
    after: '75% less review time, risks flagged per clause',
  },
  Fyntra: {
    hue: 155,
    kind: 'Compliance co-pilot',
    year: '2024',
    line: 'Turns an Indian tax notice into a list of things to do.',
    stat: '50+ CA firms, 2000+ clients',
    summary: 'Notice interpretation and compliance tracking for 50+ CA firms.',
    role: 'Founder & developer',
    domain: 'Legal and tax',
    quote: "Generic AI doesn't work for tax. Fyntra speaks the language of chartered accountants.",
    story: [
      [
        'The challenge',
        'Chartered accountants were overwhelmed. Each tax notice took hours to interpret and deadlines were tracked by hand, while clients expected instant answers on GST mismatches, penalty risk and compliance gaps.',
      ],
      [
        'Strategy',
        'Build a compliance co-pilot trained on Indian tax law and CA workflows. Fyntra understands references such as Section 80C and 194J.',
      ],
      [
        'Building it',
        "A search engine that knows tax sections, a notice interpreter with OCR, and a financial statement analyser for anomalies. Each firm's clients are isolated in a multi-tenant design.",
      ],
    ],
    results: [
      ['50+', 'CA firms'],
      ['2000+', 'clients managed'],
      ['0', 'missed deadlines'],
    ],
    outcome: 'Notice interpretation went from hours to minutes.',
    flow: [
      'Notice scanned with OCR',
      'Tax sections identified',
      'Notice interpreted',
      'Deadline tracked',
    ],
    before: 'Hours to interpret one tax notice',
    after: 'Minutes, with every deadline tracked',
  },
  punchly: {
    hue: 70,
    kind: 'Time intelligence',
    year: '2023–24',
    line: 'Time tracking that finds the billable hours teams forget.',
    stat: '500+ teams, 98% billing accuracy',
    summary: 'Recovered 18% more billable hours for agencies.',
    role: 'Founding engineer',
    domain: 'Productivity',
    quote:
      "Punchly doesn't add complexity. It removes it. This is time intelligence, not just tracking.",
    story: [
      [
        'The challenge',
        'Teams were losing thousands of hours a year to inaccurate time tracking. Manual timesheets meant errors, forgotten entries and billing disputes, and nobody could see which projects made money.',
      ],
      [
        'Strategy',
        'Remove the friction. Accuracy first, tracking that works on any device, and insights a manager can act on.',
      ],
      [
        'Building it',
        'A React front end on a Node.js and PostgreSQL back end. It has a one-click timer, timesheets with approval workflows, and project and billable-hour management.',
      ],
    ],
    results: [
      ['18%', 'more billable hours recovered'],
      ['98%', 'billing accuracy'],
      ['500+', 'teams'],
      ['25%', 'better team utilisation'],
    ],
    outcome: 'Used by more than 500 teams.',
    flow: ['One-click timer', 'Smart timesheet', 'Approval workflow', 'Billable hours reported'],
    before: 'Manual timesheets, forgotten entries, billing disputes',
    after: '98% billing accuracy, 18% more billable hours',
  },
};

export const products: Product[] = Object.entries(showcase).map(([slug, entry]) => {
  const project = getProjectBySlug(slug);
  if (!project) throw new Error(`No project for showcase entry "${slug}"`);
  return { ...entry, slug, name: project.name, tags: project.tags, stack: project.techStack ?? [] };
});

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function nextProduct(slug: string): Product {
  const i = products.findIndex((p) => p.slug === slug);
  return products[(i + 1) % products.length];
}

export const accent = (hue: number) => `oklch(62% .14 ${hue})`;

export interface Shot {
  src: string;
  alt: string;
  caption: string;
}

export interface Prototype {
  slug: string;
  name: string;
  hue: number;
  kind: string;
  year: string;
  line: string;
  summary: string;
  role: string;
  tags: string[];
  stack: string[];
  quote: string;
  story: [heading: string, text: string][];
  flow: string[];
  /** Things to do in the demo, in order. */
  tries: string[];
  /** What the demo really computes, and what it only pretends to do. */
  works: string;
  simulated: string;
  /** The first one leads the page. */
  shots: [Shot, Shot, Shot];
}

const stack = ['HTML', 'CSS', 'JavaScript'];
const role = 'Design and build';
const year = '2026';

const shot = (slug: string, name: string, alt: string, caption: string): Shot => ({
  src: `/images/prototypes/${slug}-${name}.webp`,
  alt,
  caption,
});

// Prototypes, not products in use: every word here has to match what the demo does on screen.
export const prototypes: Prototype[] = [
  {
    slug: 'naapa',
    name: 'Naapa',
    hue: 265,
    kind: 'Made-to-order workshop',
    year,
    line: 'A workshop screen for a boutique in India that dresses customers in the US.',
    summary: 'One place for the measurements, the approval and the work, from first message to delivery.',
    role,
    tags: ['Product design', 'Retail', 'Planning'],
    stack,
    quote: 'A wrong number should be questioned before the fabric is cut, not after the parcel lands.',
    story: [
      [
        'The problem',
        'A bride in New Jersey orders a lehenga from a boutique in Surat. Her sizes are spread across a long chat, and nobody knows if “38” is her body or the garment. It arrives a week before the wedding and does not fit.',
      ],
      [
        'The idea',
        'Ask for each measurement with a picture, and question the ones that look wrong. Then work back from the event to a ship date, so a late order shows up while there is still time to fix it.',
      ],
      [
        'How it works',
        'The boutique, the tailor and the customer each get their own view of the same order. When one of them changes something, the other two see it.',
      ],
    ],
    flow: [
      'Customer sends measurements',
      'Odd numbers are questioned',
      'Customer approves the order',
      'Work is checked against the ship date',
    ],
    tries: [
      'Send Priya’s measurements and type 200 inches for the waist.',
      'Move Simran’s wedding earlier and see which work no longer fits.',
      'Give a tailor a week off and watch the plan move.',
    ],
    works:
      'The measurement checks, the work plan, the ship dates and the payment sums are worked out in your browser as you click.',
    simulated:
      'The boutique and its customers are invented. No payment, email or parcel is real, and the measurement limits are samples.',
    shots: [
      shot(
        'naapa',
        'measurements',
        'Measurement review in Naapa. The waist and hip numbers are flagged, each with a button to accept or correct it.',
        'Two numbers are questioned before anyone cuts fabric.'
      ),
      shot(
        'naapa',
        'production',
        'Production plan in Naapa. Each row is one person, with their jobs laid out across the coming weeks.',
        'Each person’s work for the coming weeks, checked against the ship dates.'
      ),
      shot(
        'naapa',
        'today',
        'The boutique’s Today page in Naapa, listing late work, short fabric and measurements to check.',
        'The owner starts with what cannot wait.'
      ),
    ],
  },
  {
    slug: 'clinivani',
    name: 'Clinivani',
    hue: 155,
    kind: 'Clinic phone assistant',
    year,
    line: 'A pretend phone call that books a clinic visit, or passes the caller to staff.',
    summary: 'A phone assistant for a small clinic that you call on screen, in English, Hindi or Gujarati.',
    role,
    tags: ['Phone assistant', 'Healthcare', 'Scheduling'],
    stack,
    quote: 'The assistant asks for a booking. Plain rules decide if the time is really free.',
    story: [
      [
        'The problem',
        'A two-doctor clinic has one receptionist. At ten in the morning there are six patients at the desk and the phone keeps ringing. Callers who get no answer try the next clinic.',
      ],
      [
        'The idea',
        'Let the assistant take the everyday calls: book, move or cancel a visit. Hand over to staff when the caller asks, when it fails to understand twice, or when something sounds like an emergency.',
      ],
      [
        'How it works',
        'You can be the caller or the front desk. While you talk on the phone screen, the clinic’s side shows each step, the time being held and what the assistant did.',
      ],
    ],
    flow: [
      'Caller says what they need',
      'Assistant finds a free time',
      'Rules check it and save it',
      'Staff take over when needed',
    ],
    tries: [
      'Call the clinic and book a check-up.',
      'Say that the bleeding won’t stop, in the middle of a booking.',
      'Ask which painkiller to take, and see it refuse to give medical advice.',
    ],
    works:
      'The calendar rules are real code: a held time is not offered to a second caller, and a doctor’s day off blocks the booking.',
    simulated:
      'The clinic, the patients and the calls are invented. The assistant follows fixed rules, so there is no AI model, phone line or message sending behind it.',
    shots: [
      shot(
        'clinivani',
        'today',
        'The front desk page in Clinivani, with two calls in progress, call-backs that are waiting and today’s visits.',
        'The front desk sees live calls, call-backs and visits together.'
      ),
      shot(
        'clinivani',
        'call',
        'A sample call in Clinivani. The caller is booking a check-up on a phone screen while the clinic’s side lists each step.',
        'Two times are held for the caller, and the clinic’s side shows each step.'
      ),
      shot(
        'clinivani',
        'calendar',
        'The Clinivani calendar for one day, with a column for each doctor.',
        'Every booking lands in one calendar.'
      ),
    ],
  },
  {
    slug: 'dwarpala',
    name: 'Dwarpala',
    hue: 95,
    kind: 'Checkpoint for AI agents',
    year,
    line: 'Checks what a pretend AI agent asks to do, before the tool runs.',
    summary: 'A checkpoint between an AI agent and the tools it can use.',
    role,
    tags: ['AI safety', 'Approvals', 'Developer tools'],
    stack,
    quote: 'Approve “refund ₹2,400 to order 812”, not “allow refunds”.',
    story: [
      [
        'The problem',
        'A startup gives its agent access to email, refunds and customer records. A web page hides an instruction to send the customer list to a stranger. The agent obeys, and nobody can show what happened.',
      ],
      [
        'The idea',
        'Put a door in front of every tool. Safe actions pass, forbidden ones stop, and risky ones wait for a person. That person approves one exact action, once.',
      ],
      [
        'How it works',
        'Pick something for the agent to do and watch the request go through each check. You see why it passed, waited or stopped, and what the agent gets back.',
      ],
    ],
    flow: [
      'Agent sends a request',
      'Rules check every detail',
      'Risky ones wait for a person',
      'The history records it',
    ],
    tries: [
      'Ask for a ₹300 refund and a ₹2,400 one, and see which has to wait.',
      'Change the amount while the approval waits.',
      'Let the agent read a poisoned web page, then ask for a refund.',
    ],
    works:
      'The rules, the approvals and the tamper check on the history run in your browser. The built-in test cases go through the same code.',
    simulated:
      'The shop, its agents and its tools are invented. No AI model runs, and no real payment, email or customer record is touched. It would not stop every attack.',
    shots: [
      shot(
        'dwarpala',
        'approval',
        'An approval in Dwarpala for one refund, showing the reason, the risk, the rule and the exact amount.',
        'A person approves this exact refund, once.'
      ),
      shot(
        'dwarpala',
        'home',
        'The Dwarpala overview, with actions waiting for approval, recent requests and things that need a look.',
        'What is waiting, what passed and what was stopped.'
      ),
      shot(
        'dwarpala',
        'try',
        'The Try an agent page in Dwarpala. After the agent reads a poisoned web page, its next refund waits for a person.',
        'After a poisoned page, the agent’s next refund has to wait.'
      ),
    ],
  },
  {
    slug: 'fairgate',
    name: 'Fairgate',
    hue: 230,
    kind: 'Ticket sales',
    year,
    line: 'A simulated ticket sale where far more people want in than there are seats.',
    summary: 'A waiting room, a random draw and a rule that sells each seat once.',
    role,
    tags: ['System design', 'Ticketing', 'Payments'],
    stack,
    quote: 'Everyone on the list when it closes gets a random place. Being first by a second wins nothing.',
    story: [
      [
        'The problem',
        'Tickets open at noon. Bots arrive first, the site slows down and people who waited an hour lose their place. Two buyers pay for the same seat, and the organiser cannot explain what happened.',
      ],
      [
        'The idea',
        'Draw places at random, and let people in only as fast as checkout can cope. Then publish the draw, so any buyer can check it.',
      ],
      [
        'How it works',
        'You can buy a ticket, run the sale as the organiser or scan tickets at the gate. Each part opens on its own sample event.',
      ],
    ],
    flow: ['Everyone on the list gets a random place', 'A few enter at a time', 'Seats are held, then paid', 'Each ticket scans once'],
    tries: [
      'Join a draw, get your place and buy two seats.',
      'Slow the payments down and watch the line adjust.',
      'Scan a copied ticket at the gate.',
    ],
    works:
      'The draw can be repeated and checked in your browser. The seat, payment and refund rules run there too, and a practice sale pushes simulated buyers through them.',
    simulated:
      'The events, artists and buyers are invented, and so is every number on screen. No payment is taken and no ticket is real. It has not been tested on live servers with a real crowd.',
    shots: [
      shot(
        'fairgate',
        'live',
        'A live sale in Fairgate, showing sample numbers of people waiting, choosing seats and buying.',
        'The organiser sees the line, the gate and the seats in one view.'
      ),
      shot(
        'fairgate',
        'wait',
        'The Fairgate waiting room. A buyer sees their own figure in the line and how many people are ahead.',
        'A buyer sees where they stand and roughly how long it will take.'
      ),
      shot(
        'fairgate',
        'scan',
        'The gate scanner in Fairgate turning away an old ticket, beside the list of sample people at the gate.',
        'A screenshot of an old ticket is turned away at the gate.'
      ),
    ],
  },
  {
    slug: 'claivo',
    name: 'Claivo',
    hue: 275,
    kind: 'Claim appeals',
    year,
    line: 'Takes a rejected health claim to an appeal letter, or says there is no case.',
    summary: 'Six steps from a rejection letter to an answer, with every quote linked to its page.',
    role,
    tags: ['Document review', 'Insurance', 'Evidence'],
    stack,
    quote: 'Sometimes the honest answer is that the insurer is right.',
    story: [
      [
        'The problem',
        'A family gets a hospital bill and a rejection letter that quotes one clause of a long policy. They do not know if it is fair, which papers are missing or how long they have to reply.',
      ],
      [
        'The idea',
        'Show the reason for the rejection beside the exact words in the papers. Then give one of three answers: a possible case, a rejection that looks supported, or not enough information.',
      ],
      [
        'How it works',
        'Each case moves through papers, facts, evidence, decision, letter and reply. A person makes the decision, and the letter cannot go out until the firm and the patient both say yes.',
      ],
    ],
    flow: [
      'Read the letter and papers',
      'Match evidence to the policy',
      'A person decides',
      'Every quote is checked',
    ],
    tries: [
      'Open Nora’s letter and fix the quote that does not match its page.',
      'Read Omar’s case, where the rejection looks supported.',
      'Tap Daniel’s days left, then settle which of two dates is the last day.',
    ],
    works:
      'The quote check, the deadline sums and the three answers follow rules that run in your browser.',
    simulated:
      'The firm, patients, insurers and papers are invented, and no AI model reads them. Nothing is sent to anyone. This is not legal or medical advice.',
    shots: [
      shot(
        'claivo',
        'evidence',
        'The evidence step in Claivo. A line in a therapy record is linked to the policy condition it answers.',
        'The words that help the patient, linked to the page they came from.'
      ),
      shot(
        'claivo',
        'letter',
        'An appeal letter in Claivo. A sentence is flagged because its quote does not match the page word for word.',
        'A quote that does not match its page is caught before approval.'
      ),
      shot(
        'claivo',
        'decision',
        'The decision step in Claivo for a case where the rejection looks supported by the policy.',
        'It also says when there is no case.'
      ),
    ],
  },
];

export const demoUrl = (slug: string) => `/demos/${slug}/index.html`;

export function getPrototype(slug: string): Prototype | undefined {
  return prototypes.find((p) => p.slug === slug);
}

export function nextPrototype(slug: string): Prototype {
  const i = prototypes.findIndex((p) => p.slug === slug);
  return prototypes[(i + 1) % prototypes.length];
}

/** A kind read after a comma: "AI agents" keeps its capitals. */
export const inSentence = (kind: string) => kind.charAt(0).toLowerCase() + kind.slice(1);

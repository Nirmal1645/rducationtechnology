import { ChatMessage, DoubtAnalysis, SessionSummary, SubjectCategory } from '../types/EduTech';
import { SUBJECT_CATEGORIES } from '../data/seedData';

interface SubjectRule {
  subject: SubjectCategory;
  keywords: string[];
  topics: string[];
  expertise: string;
  hint: string;
}

const SUBJECT_RULES: SubjectRule[] = [
  {
    subject: 'Mathematics',
    keywords: ['integral', 'derivative', 'calculus', 'matrix', 'eigen', 'algebra', 'trigonometry', 'equation', 'polynomial', 'limit', 'differential', 'vector', 'geometry', 'theorem', 'proof', 'jacobian', 'sin', 'cos', 'math'],
    topics: ['Calculus & Integration', 'Linear Algebra', 'Differential Equations', 'Coordinate Geometry'],
    expertise: 'PhD / M.Sc in Mathematics',
    hint: 'Identify the governing identity or theorem first (e.g. integration by parts, row reduction, or chain rule), then substitute boundary values cleanly.'
  },
  {
    subject: 'Physics',
    keywords: ['force', 'velocity', 'acceleration', 'quantum', 'newton', 'electric', 'magnetic', 'circuit', 'optics', 'lens', 'wave', 'thermodynamics', 'entropy', 'momentum', 'torque', 'gravity', 'gauss', 'maxwell', 'physics'],
    topics: ['Electromagnetism', 'Classical Mechanics', 'Thermodynamics', 'Optics & Waves'],
    expertise: 'PhD / M.Tech in Physics',
    hint: 'Draw a free-body or field diagram with direction vectors, convert all quantities to SI units, and apply conservation of energy or momentum.'
  },
  {
    subject: 'Chemistry',
    keywords: ['reaction', 'organic', 'molecule', 'bond', 'acid', 'base', 'ph', 'titration', 'electron', 'orbital', 'sn1', 'sn2', 'benzene', 'isomer', 'redox', 'electrochemistry', 'mole', 'enthalpy', 'chemistry'],
    topics: ['Organic Reaction Mechanisms', 'Chemical Equilibrium', 'Thermochemistry', 'Coordination Chemistry'],
    expertise: 'PhD / M.Sc in Chemistry',
    hint: 'Check functional groups, solvent polarity, and nucleophile strength first, then trace electron-pair movement using curved arrows.'
  },
  {
    subject: 'Biology',
    keywords: ['dna', 'rna', 'cell', 'mitosis', 'gene', 'protein', 'enzyme', 'photosynthesis', 'respiration', 'neuron', 'heart', 'genetics', 'mendel', 'evolution', 'ecology', 'atp', 'biology'],
    topics: ['Molecular Genetics', 'Cell Biology', 'Human Physiology', 'Biotechnology'],
    expertise: 'PhD / M.Sc in Life Sciences',
    hint: 'Map the biological pathway step-by-step (compartment, enzyme, cofactors, and net ATP/product yield) before comparing exceptions.'
  },
  {
    subject: 'Programming',
    keywords: ['code', 'python', 'java', 'c++', 'javascript', 'react', 'typescript', 'algorithm', 'array', 'tree', 'graph', 'dp', 'dynamic programming', 'recursion', 'loop', 'bug', 'function', 'api', 'compile'],
    topics: ['Data Structures & Algorithms', 'Debugging & Time Complexity', 'Object-Oriented Design', 'Web Development'],
    expertise: 'M.Tech CSE / Senior Software Mentor',
    hint: 'Verify base cases and edge inputs (empty arrays, single nodes, integer overflow) and trace state transitions on a 3-element sample input.'
  },
  {
    subject: 'Computer Science',
    keywords: ['sql', 'database', 'dbms', 'operating system', 'deadlock', 'mutex', 'tcp', 'network', 'compiler', 'automata', 'turing', 'machine learning', 'neural', 'cpu', 'paging', 'normalization'],
    topics: ['Operating Systems', 'DBMS & SQL', 'Computer Networks', 'Machine Learning'],
    expertise: 'PhD / M.Tech in Computer Science',
    hint: 'Anchor the concept in system mechanics (e.g., Coffman conditions for deadlock or 3NF/BCNF functional dependencies) and walk through an example trace.'
  },
  {
    subject: 'Accounting',
    keywords: ['balance sheet', 'ledger', 'journal', 'debit', 'credit', 'cash flow', 'depreciation', 'trial balance', 'asset', 'liability', 'gst', 'tax', 'audit'],
    topics: ['Financial Statements', 'Cash Flow Analysis', 'Cost Accounting', 'Corporate Tax'],
    expertise: 'Chartered Accountant (CA) / M.Com',
    hint: 'Classify each line item under Operating, Investing, or Financing and verify that every debit adjustment balances with its credit entry.'
  },
  {
    subject: 'Economics',
    keywords: ['demand', 'supply', 'elasticity', 'gdp', 'inflation', 'monetary', 'fiscal', 'is-lm', 'utility', 'monopoly', 'oligopoly', 'keynes', 'equilibrium'],
    topics: ['Microeconomic Theory', 'Macroeconomics & IS-LM', 'Market Structures', 'Econometrics'],
    expertise: 'PhD / M.A. in Economics',
    hint: 'Plot the baseline equilibrium curves, isolate which curve shifts from the policy/exogenous shock, and compare the new price and output.'
  },
  {
    subject: 'Finance',
    keywords: ['dcf', 'npv', 'irr', 'wacc', 'valuation', 'bond', 'stock', 'option', 'derivative', 'capm', 'beta', 'portfolio', 'sharpe', 'dividend'],
    topics: ['Corporate Valuation (DCF)', 'Derivatives & Options', 'Portfolio Theory', 'Capital Budgeting'],
    expertise: 'CFA Charterholder / MBA Finance',
    hint: 'Align cash-flow timing with the discount rate (nominal vs real, FCFF with WACC vs FCFE with Ke) before computing present value.'
  },
  {
    subject: 'Statistics',
    keywords: ['probability', 'bayes', 'distribution', 'normal', 'poisson', 'binomial', 'hypothesis', 'p-value', 'anova', 'regression', 'variance', 'standard deviation', 'chi-square'],
    topics: ['Probability & Distributions', 'Hypothesis Testing', 'Regression Modeling', 'Bayesian Inference'],
    expertise: 'M.Stat / PhD in Statistics',
    hint: 'Define the random variable and distribution parameters explicitly, verify independence assumptions, and state H0 and H1 clearly.'
  },
  {
    subject: 'Engineering',
    keywords: ['laplace', 'fourier', 'bode', 'signal', 'control', 'stress', 'strain', 'beam', 'fluid', 'bernoulli', 'transistor', 'mosfet', 'karnaugh', 'gate'],
    topics: ['Signals & Control Systems', 'Circuit Analysis', 'Fluid & Solid Mechanics', 'Digital Logic'],
    expertise: 'PhD / M.Tech in Engineering',
    hint: 'Convert differential equations into the Laplace (s-domain) or phasor domain with initial conditions before solving for transfer functions.'
  },
  {
    subject: 'Commerce',
    keywords: ['marketing', 'management', 'business', 'contract', 'company law', 'partnership', 'breakeven', 'inventory', 'supply chain'],
    topics: ['Business Studies', 'Corporate Law', 'Marketing & Strategy', 'Operations'],
    expertise: 'M.Com / UGC-NET Lecturer',
    hint: 'Frame the answer with formal definitions, relevant statutory sections or models, and a concise real-business illustration.'
  },
  {
    subject: 'English',
    keywords: ['essay', 'grammar', 'syntax', 'literature', 'poem', 'ielts', 'toefl', 'comprehension', 'thesis', 'metaphor', 'critical', 'writing', 'tense'],
    topics: ['Academic Writing & Essays', 'Grammar & Syntax', 'Literary Analysis', 'IELTS / Verbal Prep'],
    expertise: 'PhD / M.A. in English Literature',
    hint: 'Lead with a clear thesis statement, align each paragraph around one central claim, and tighten passive constructions into active voice.'
  }
];

export async function analyzeDoubtAI({
  question,
  subject,
  fileName,
  voiceTranscript
}: {
  question: string;
  subject?: SubjectCategory | '';
  fileName?: string;
  voiceTranscript?: string;
}): Promise<DoubtAnalysis> {
  // Simulated AI processing latency for realistic UX
  await new Promise((r) => setTimeout(r, 950));

  const combined = `${question} ${voiceTranscript ?? ''} ${fileName ?? ''} ${subject ?? ''}`.toLowerCase();

  let matched: SubjectRule | null = null;
  let bestHits = 0;

  for (const rule of SUBJECT_RULES) {
    let hits = rule.keywords.reduce((acc, kw) => (combined.includes(kw) ? acc + 1 : acc), 0);
    if (subject && rule.subject.toLowerCase() === subject.toLowerCase()) {
      hits += 3;
    }
    if (hits > bestHits) {
      bestHits = hits;
      matched = rule;
    }
  }

  if (!matched) {
    const validSubj = subject && SUBJECT_CATEGORIES.includes(subject) ? subject : 'Mathematics';
    matched = SUBJECT_RULES.find((r) => r.subject === validSubj) ?? SUBJECT_RULES[0];
  }

  let difficultyLevel: DoubtAnalysis['difficultyLevel'] = 'Intermediate';
  if (/prove|derive|phd|olympiad|jee advanced|gate|eigen|laplace|quantum|econometrics|dcf/.test(combined) || combined.length > 210) {
    difficultyLevel = 'Advanced';
  } else if (/basic|intro|definition|class 9|class 10|beginner|what is/.test(combined)) {
    difficultyLevel = 'Foundational';
  }

  return {
    subject: matched.subject,
    topic: matched.topics[0],
    difficultyLevel,
    requiredExpertise: matched.expertise,
    preliminaryExplanation: `${matched.hint} (AI Assistant gives a quick starting hint only — connect with a verified ${matched.subject} expert below for full human mentorship.)`,
    keyConcepts: matched.topics.slice(0, 3),
    confidence: bestHits > 0 ? Math.min(0.97, 0.78 + bestHits * 0.04) : 0.76
  };
}

export async function generateSessionSummaryAI({
  subject,
  topic,
  expertName,
  messages,
  durationMinutes
}: {
  subject: SubjectCategory;
  topic: string;
  expertName: string;
  messages: ChatMessage[];
  durationMinutes: number;
}): Promise<SessionSummary> {
  await new Promise((r) => setTimeout(r, 650));

  return {
    notes: `Completed a ${durationMinutes}-minute live session with ${expertName} on ${topic} (${subject}). Covered foundational definitions, solved step-by-step numerical/conceptual questions, and reviewed ${messages.length} interactive chat & whiteboard checkpoints.`,
    keyTakeaways: [
      `Structured approach to breaking down ${topic} questions`,
      `Edge-case checks and formula conditions highlighted by ${expertName}`,
      `Common exam pitfalls in ${subject} to watch out for`
    ],
    recommendations: [
      `Solve 5 timed practice problems on ${topic}`,
      `Review prerequisite formulas in ${subject}`,
      `Schedule a 15-min revision check-in before upcoming tests`
    ]
  };
}

export function generateExpertChatReply(expertName: string, subject: SubjectCategory, studentText: string): string {
  const lower = studentText.toLowerCase();
  if (lower.includes('thank') || lower.includes('got it') || lower.includes('clear')) {
    return `Awesome! You picked that up super fast. Want to try one quick practice variation on the whiteboard before we wrap up?`;
  }
  if (lower.includes('step') || lower.includes('how') || lower.includes('why')) {
    return `Great question! Look at the whiteboard — the key insight in ${subject} here is isolating the invariant first, then applying the theorem step-by-step.`;
  }
  if (lower.includes('formula') || lower.includes('equation')) {
    return `I've highlighted the exact equation we need. Notice how the boundary term simplifies to zero under these conditions. Does that step make sense?`;
  }
  return `I see what you're asking! Let's break "${studentText.slice(0, 48)}${studentText.length > 48 ? '...' : ''}" down together — check the whiteboard sketch I'm annotating for you.`;
}

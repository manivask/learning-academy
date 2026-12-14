export type OfferingStatus = 'Live' | 'In development' | 'Planned' | 'Private / local';

export interface Offering {
  name: string;
  tagline: string;
  description: string;
  status: OfferingStatus;
  href?: string;
  category: string;
}

export const PRODUCTS: Offering[] = [
  {
    name: 'Database Labs',
    tagline: 'Learn SQL on real databases, safely',
    description:
      'Login-protected, read-only Oracle, PostgreSQL and MongoDB studios with sample schemas, query history and guided learning — running live on our home server.',
    status: 'Live',
    href: '/labs',
    category: 'Learning product',
  },
  {
    name: 'Thirukkural Search',
    tagline: 'All 1,330 couplets, three ways to search',
    description:
      'Smart, keyword and semantic search over the complete Thirukkural with Tamil and English meaning, built for students, families and builders.',
    status: 'Live',
    href: '/apps',
    category: 'Learning product',
  },
  {
    name: 'Tamil Heritage Portal',
    tagline: 'Classical Tamil culture, made interactive',
    description:
      'Sounds, script, Sangam landscapes and bilingual flashcards with live audio feedback for parent-and-kid co-learning.',
    status: 'Live',
    href: '/apps',
    category: 'Learning product',
  },
  {
    name: 'GenAI Shorts Studio',
    tagline: 'Automated educational Shorts pipeline',
    description:
      'Turns GenAI topics into 40–55 second vertical videos with animated infographics, word-highlight captions and automated voice — publishing to our YouTube channel.',
    status: 'Live',
    category: 'Content product',
  },
  {
    name: 'AI GIF Studio',
    tagline: 'Daily AI-learning GIFs for social posts',
    description:
      'Generates unique animated GIF lessons about the latest AI technology every day, with captions ready for LinkedIn publishing.',
    status: 'Live',
    category: 'Content product',
  },
  {
    name: 'GitHub AI Scout',
    tagline: 'Daily open-source AI project discovery',
    description:
      'An autonomous agent that discovers relevant open-source AI projects, deep-dives them safely with static analysis, and documents one project a day with an audio readout.',
    status: 'Live',
    category: 'AI agent product',
  },
  {
    name: 'Harness Engine',
    tagline: 'Health checks for every app on the server',
    description:
      'Read-only smoke-test suites, server snapshots and a trending-technology knowledge base that keep our whole app fleet verified — in Python and Rust editions.',
    status: 'Live',
    category: 'Platform product',
  },
  {
    name: 'Agents Admin',
    tagline: 'One office for all our AI agents',
    description:
      'Shows every agent and playbook, what each one did, and how many validations passed — so automation stays visible and accountable.',
    status: 'Live',
    category: 'Platform product',
  },
  {
    name: 'Tamil Mazhalai Studio',
    tagline: 'Thirukkural Shorts for kids',
    description:
      'Animated Tamil kids characters reciting and explaining each kural, produced for the Tamil Mazhalai YouTube channel.',
    status: 'In development',
    category: 'Content product',
  },
  {
    name: 'Money Insights',
    tagline: 'Personal finance clarity, kept private',
    description:
      'A local-only dashboard for debts, payoff order and cash timing. Runs only on our home network — a future product candidate, never public with real data.',
    status: 'Private / local',
    category: 'Utility product',
  },
  {
    name: 'Gmail Smart Digest',
    tagline: 'Inbox triage that respects privacy',
    description:
      'Read-only local app that categorizes mail into action-required, bills, security alerts and more, so nothing important is missed.',
    status: 'Private / local',
    category: 'Utility product',
  },
];

export const SERVICES: Offering[] = [
  {
    name: 'Learning Services',
    tagline: 'Courses, slides and live labs — our starting point',
    description:
      'Structured courses with auto-playing slide decks, downloadable PPTX, paired live apps and database labs. This is how GenAI Sprout began, and it keeps growing.',
    status: 'Live',
    href: '/courses',
    category: 'Education',
  },
  {
    name: 'AI App Building',
    tagline: 'From idea to a running app on your own server',
    description:
      'Design and build small, focused AI applications — agents, search, content pipelines and dashboards — deployed with Docker and verified end to end.',
    status: 'In development',
    category: 'Build service',
  },
  {
    name: 'Home Server Setup',
    tagline: 'Your own mini-PC cloud, done properly',
    description:
      'Ubuntu, Docker, Tailscale remote access, app registry, monitoring and backups — the exact playbook running 30+ apps on our server today.',
    status: 'In development',
    category: 'Build service',
  },
  {
    name: 'Content Automation',
    tagline: 'Shorts, GIFs and posts on a daily rhythm',
    description:
      'Automated pipelines that research topics, generate videos/GIFs with voice and captions, and prepare publish-ready posts — with human approval gates.',
    status: 'Live',
    category: 'Automation service',
  },
  {
    name: 'Data & Database Solutions',
    tagline: 'PostgreSQL, Oracle, MongoDB, Qdrant, Meilisearch',
    description:
      'Schema design, read-only learning studios, semantic and keyword search, data profiling and governance — from 16+ years of enterprise data experience.',
    status: 'In development',
    category: 'Data service',
  },
  {
    name: 'GenAI Training & Mentoring',
    tagline: 'Practical GenAI for students, families and teams',
    description:
      'Prompt engineering, knowledge agents, local LLMs and agent playbooks taught through real apps you can open, not just slides you watch.',
    status: 'Planned',
    category: 'Education',
  },
];

export const SOLUTIONS: Offering[] = [
  {
    name: 'For Students & Families',
    tagline: 'Learn AI and Tamil heritage together',
    description:
      'Kid-friendly courses, Thirukkural search, heritage portal and fitness habits — with parent-and-kid co-learning rituals built in.',
    status: 'Live',
    href: '/courses',
    category: 'Audience solution',
  },
  {
    name: 'For Builders & Engineers',
    tagline: 'Real systems to learn from, not toy demos',
    description:
      'Database labs, home-server engineering, Next.js blueprint and harness testing — every lesson paired with a live app on our server.',
    status: 'Live',
    href: '/labs',
    category: 'Audience solution',
  },
  {
    name: 'For Creators',
    tagline: 'Daily content without daily burnout',
    description:
      'Shorts studio, GIF studio and topic scouting pipelines that keep YouTube and LinkedIn active while you focus on ideas.',
    status: 'Live',
    category: 'Audience solution',
  },
  {
    name: 'For Small Teams',
    tagline: 'Agents with playbooks, logs and approvals',
    description:
      'One main agent plus focused playbooks, validation logs and human approval gates for money, publishing and deletions.',
    status: 'In development',
    category: 'Audience solution',
  },
  {
    name: 'For Communities',
    tagline: 'Heritage and language, preserved with technology',
    description:
      'Tamil school tools, Thirukkural channels for kids and searchable classical literature — technology in service of culture.',
    status: 'In development',
    category: 'Audience solution',
  },
];

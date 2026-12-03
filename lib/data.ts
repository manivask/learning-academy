export const COURSE_CATEGORIES = [
  'Tamil Heritage & Thirukkural',
  'AI & Video Creation',
  'Databases & Data',
  'Coding & Home Lab',
  'Health & Fitness',
] as const;

export const REQUEST_CATEGORIES = [
  'Course Question',
  'Technical Help',
  'Admission',
  'App Feedback',
  'General',
] as const;

export const REQUEST_PRIORITIES = ['Low', 'Medium', 'High'] as const;

export const REQUEST_STATUSES = ['New', 'In Progress', 'Replied', 'Closed'] as const;

export interface LiveAppItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  status: 'Live' | 'Maintenance';
  port: number;
  container: string;
  techStack: string[];
  courseSlug: string;
  highlights: string[];
}

export const LIVE_APPS: LiveAppItem[] = [
  {
    id: 'fitness-tracker',
    name: 'Fitness Tracker',
    tagline: 'Daily strength, steps, hydration & family wellness analytics',
    description:
      'Track workouts, cardio streaks, calorie balance, and recovery trends with real-time PostgreSQL persistence and parent-friendly family summaries.',
    category: 'Health & Fitness',
    status: 'Live',
    port: 5018,
    container: 'fitness-tracker',
    techStack: ['Python', 'SQLite/PostgreSQL', 'Chart.js', 'Docker'],
    courseSlug: 'smart-fitness-data-driven-wellness',
    highlights: ['Workout streak engine', 'Weekly macro & step trends', 'Mobile-first logging'],
  },
  {
    id: 'solar-shorts-agent-studio',
    name: 'Solar Shorts Agent Studio',
    tagline: 'End-to-end AI script, voiceover & short-form video pipeline',
    description:
      'Orchestrates multi-agent prompts, scene storyboards, narration synthesis, and vertical video assembly right from our home server.',
    category: 'AI & Video Creation',
    status: 'Live',
    port: 5024,
    container: 'solar-shorts-studio',
    techStack: ['Node.js', 'FFmpeg', 'Claude & Gemini APIs', 'Docker'],
    courseSlug: 'ai-video-creation-solar-shorts-studio',
    highlights: ['Automated hook generation', 'Scene-by-scene timing', '1-click vertical export'],
  },
  {
    id: 'dataprofiler',
    name: 'DataProfiler',
    tagline: 'Instant CSV/JSON profiling, pivot analysis & anomaly detection',
    description:
      'Upload raw datasets to inspect schema distributions, null percentages, correlations, and pivot tables without heavy BI licensing.',
    category: 'Databases & Data',
    status: 'Live',
    port: 5012,
    container: 'data-profiler',
    techStack: ['Python', 'Pandas Engine', 'REST API', 'Vanilla JS'],
    courseSlug: 'databases-and-data-engineering-lab',
    highlights: ['Column cardinality stats', 'Interactive pivot builder', 'Zero-cloud privacy'],
  },
  {
    id: 'tamil-heritage-portal',
    name: 'Tamil Heritage Portal',
    tagline: 'Interactive Sangam literature, cultural map & kids learning hub',
    description:
      'Preserves classical Tamil culture with audio pronunciation, bilingual stories, historical timelines, and child-safe quizzes.',
    category: 'Tamil Heritage & Thirukkural',
    status: 'Live',
    port: 5008,
    container: 'tamil-heritage',
    techStack: ['HTML5', 'Web Audio API', 'JSON Corpus', 'Docker'],
    courseSlug: 'tamil-heritage-and-sangam-roots',
    highlights: ['Bilingual Tamil + English', 'Kids pronunciation games', 'Cultural timeline'],
  },
  {
    id: 'thirukkural-search',
    name: 'Thirukkural Search (Smart / Keyword / Semantic)',
    tagline: 'Search all 1,330 couplets by keyword, theme, or natural meaning',
    description:
      'Combines exact Tamil/English keyword matching with semantic concept search across Aram, Porul, and Inbam so learners find wisdom instantly.',
    category: 'Tamil Heritage & Thirukkural',
    status: 'Live',
    port: 5009,
    container: 'thirukkural-search',
    techStack: ['Vector Embeddings', 'PostgreSQL', 'Python', 'Fast Search'],
    courseSlug: 'thirukkural-wisdom-for-modern-life',
    highlights: ['All 1,330 Kurals indexed', 'Semantic + Keyword modes', 'Daily reflection cards'],
  },
  {
    id: 'content-extractor',
    name: 'Content Extractor',
    tagline: 'Clean article, transcript & document parser for study notes',
    description:
      'Extracts structured markdown, key takeaways, and study flashcards from messy web pages, PDFs, and transcripts.',
    category: 'AI & Video Creation',
    status: 'Live',
    port: 5005,
    container: 'content-extractor',
    techStack: ['Python', 'BeautifulSoup', 'NLP', 'Docker'],
    courseSlug: 'ai-prompt-engineering-and-agents',
    highlights: ['Zero-noise reader mode', 'Flashcard JSON export', 'Batch URL queue'],
  },
  {
    id: 'cpu-monitor',
    name: 'CPU Monitor',
    tagline: 'Real-time Intel N95 thermal, RAM & container telemetry',
    description:
      'Live telemetry from our Ubuntu home server tracking CPU cores, 16GB memory pressure, NVMe I/O, and container health.',
    category: 'Coding & Home Lab',
    status: 'Live',
    port: 8501,
    container: 'cpu-monitor',
    techStack: ['Python', 'psutil', 'Streamlit', 'Ubuntu'],
    courseSlug: 'home-server-docker-and-linux-lab',
    highlights: ['N95 core thermals', '16GB RAM breakdown', '477GB NVMe health'],
  },
  {
    id: 'prompt-generator',
    name: 'Prompt Generator',
    tagline: 'Structured system-prompt architect for Claude, Gemini & coding agents',
    description:
      'Build reusable, role-tested prompts with constraints, few-shot templates, and output schemas for engineering and education.',
    category: 'AI & Video Creation',
    status: 'Live',
    port: 5006,
    container: 'prompt-generator',
    techStack: ['Python', 'Prompt Templates', 'REST API', 'Tailwind'],
    courseSlug: 'ai-prompt-engineering-and-agents',
    highlights: ['Role & rubric builder', 'Claude/Gemini presets', 'Versioned prompt library'],
  },
  {
    id: 'linux-dashboard',
    name: 'Linux Dashboard',
    tagline: 'Ubuntu Server cockpit for systemd, Nginx, ports & SSH audit',
    description:
      'Monitor active ports, Docker socket status, UFW firewall rules, and disk snapshots in one clean self-hosted panel.',
    category: 'Coding & Home Lab',
    status: 'Live',
    port: 5020,
    container: 'linux-dashboard',
    techStack: ['Ubuntu Server', 'Bash', 'Node.js', 'Docker'],
    courseSlug: 'home-server-docker-and-linux-lab',
    highlights: ['16-container live map', 'Port registry check', 'Automated log tailing'],
  },
  {
    id: 'db-dashboard',
    name: 'DB Dashboard',
    tagline: 'Multi-engine health & query inspector across 4 server databases',
    description:
      'Inspect PostgreSQL, SQLite, Redis, and DuckDB connections, table row counts, slow queries, and automated backup verification.',
    category: 'Databases & Data',
    status: 'Live',
    port: 5021,
    container: 'db-dashboard',
    techStack: ['PostgreSQL', 'SQLite', 'Prisma', 'Docker'],
    courseSlug: 'databases-and-data-engineering-lab',
    highlights: ['4 databases unified', 'Query latency monitor', 'Backup health badge'],
  },
  {
    id: 'timesheet-tracking',
    name: 'Timesheet Tracking',
    tagline: 'Project hours, study sprints & weekly focus logs',
    description:
      'Helps students and builders track deep-work sessions, lab hours, and project milestones with exportable weekly summaries.',
    category: 'Coding & Home Lab',
    status: 'Live',
    port: 5015,
    container: 'timesheet-tracking',
    techStack: ['TypeScript', 'PostgreSQL', 'Next.js', 'Docker'],
    courseSlug: 'fullstack-nextjs-and-typescript-lab',
    highlights: ['Pomodoro & sprint log', 'Parent progress digest', 'CSV timesheet export'],
  },
];

export const PLATFORM_STATS = [
  { label: 'Apps Built & Running', value: '20+', detail: 'Production tools on home lab' },
  { label: 'Live Databases', value: '4', detail: 'PostgreSQL, SQLite, Redis & DuckDB' },
  { label: 'Thirukkural Couplets', value: '1,330', detail: 'Indexed for semantic & keyword search' },
  { label: 'Containers Live', value: '16', detail: 'Running 24/7 on Ubuntu Docker' },
];

export const SERVER_SPECS = [
  { label: 'Processor', value: 'Intel N95 (4 Cores, up to 3.4 GHz)' },
  { label: 'Memory', value: '16 GB DDR4 RAM' },
  { label: 'Storage', value: '477 GB NVMe SSD' },
  { label: 'OS & Runtime', value: 'Ubuntu Server 24.04 LTS + Docker Engine' },
  { label: 'Academy Port', value: 'Port 5023 (/apps/learning-academy)' },
  { label: 'Data Persistence', value: '/data/learning-academy (PostgreSQL Volume)' },
];

import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const COURSES_SEED = [
  {
    slug: 'tamil-heritage-and-sangam-roots',
    title: 'Tamil Heritage & Sangam Literature Explorer',
    subtitle: 'Discover 2,000+ years of classical Tamil culture, stories, and pronunciation.',
    description:
      'Built directly alongside our Tamil Heritage Portal, this course helps kids, parents, and curious learners read Tamil with confidence, understand Sangam history, and explore interactive bilingual audio lessons.',
    category: 'Tamil Heritage & Thirukkural',
    level: 'Beginner',
    duration: '2 weeks • 4 hrs',
    image:
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1000&q=80',
    lessons: 7,
    instructor: 'Manivasagam Karunakaran',
    linkedApp: 'Tamil Heritage Portal',
    featured: true,
    outcomes: [
      'Read and pronounce classical Tamil vowels and consonants naturally',
      'Explore Sangam landscapes (Ain-thinai) through visual stories',
      'Practice bilingual Tamil-English reading with Web Audio exercises',
      'Build a mini family heritage glossary using our live portal',
    ],
    curriculum: [
      {
        title: 'Module 1: Sounds, Script & Cultural Foundations',
        duration: '1.2 hrs',
        lessons: [
          { title: 'Why Tamil Endured Over Two Millennia', duration: '18 min', type: 'Video + Reading' },
          { title: 'Uyir & Mei Letters with Live Audio Feedback', duration: '32 min', type: 'Interactive Lab' },
          { title: 'Parent & Kid Co-Learning Rituals', duration: '20 min', type: 'Guide' },
        ],
      },
      {
        title: 'Module 2: Sangam Landscapes & Everyday Wisdom',
        duration: '1.2 hrs',
        lessons: [
          { title: 'Kurinji, Mullai, Marutham, Neithal & Palai', duration: '35 min', type: 'Story Map' },
          { title: 'Building Bilingual Flashcards in Tamil Heritage Portal', duration: '40 min', type: 'App Lab' },
        ],
      },
      {
        title: 'Module 3: Capstone Family Heritage Showcase',
        duration: '1.2 hrs',
        lessons: [
          { title: 'Recording & Reviewing Pronunciation Quizzes', duration: '45 min', type: 'Project' },
          { title: 'Final Mastery Assessment & Certificate', duration: '30 min', type: 'Quiz' },
        ],
      },
    ],
  },
  {
    slug: 'thirukkural-wisdom-for-modern-life',
    title: 'Thirukkural Search & Applied Ethics for Builders',
    subtitle: 'Master all 1,330 couplets through semantic search, reflection, and Python data.',
    description:
      'Combine ancient leadership wisdom with modern search engineering. You will explore Aram, Porul, and Inbam while learning how our Thirukkural Search app powers keyword, smart, and semantic retrieval.',
    category: 'Tamil Heritage & Thirukkural',
    level: 'Intermediate',
    duration: '2 weeks • 5 hrs',
    image:
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=80',
    lessons: 7,
    instructor: 'Manivasagam Karunakaran',
    linkedApp: 'Thirukkural Search (Smart / Keyword / Semantic)',
    featured: true,
    outcomes: [
      'Navigate the 3 divisions and 133 chapters of Thirukkural fluently',
      'Compare keyword search vs. semantic vector similarity on 1,330 couplets',
      'Apply Thirukkural decision frameworks to school, career, and family life',
      'Query and filter bilingual JSON datasets cleanly',
    ],
    curriculum: [
      {
        title: 'Module 1: Architecture of the 1,330 Couplets',
        duration: '52 min',
        lessons: [
          { title: 'Aram (Virtue), Porul (Leadership), Inbam (Joy)', duration: '28 min', type: 'Lecture' },
          { title: 'How 7 Words Carry Infinite Meaning', duration: '24 min', type: 'Reading' },
        ],
      },
      {
        title: 'Module 2: Smart, Keyword & Semantic Search Lab',
        duration: '1.6 hrs',
        lessons: [
          { title: 'Indexing Tamil & English Couplets in PostgreSQL', duration: '45 min', type: 'App Lab' },
          { title: 'Semantic Similarity Queries in Action', duration: '50 min', type: 'Hands-on' },
        ],
      },
      {
        title: 'Module 3: Daily Ethics & Mini Search Project',
        duration: '1.5 hrs',
        lessons: [
          { title: '10 Kurals Every Student & Engineer Should Know', duration: '35 min', type: 'Seminar' },
          { title: 'Build a Personal Kural Reflection Feed', duration: '55 min', type: 'Capstone' },
        ],
      },
    ],
  },
  {
    slug: 'ai-video-creation-solar-shorts-studio',
    title: 'AI Video Creation with Solar Shorts Agent Studio',
    subtitle: 'Design multi-agent pipelines for scripts, voiceovers, and short-form educational videos.',
    description:
      'Go behind the scenes of Solar Shorts Agent Studio on our home server. Learn how Claude and Gemini collaborate to write hooks, generate storyboards, and automate FFmpeg video rendering.',
    category: 'AI & Video Creation',
    level: 'Intermediate',
    duration: '2 weeks • 4 hrs',
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80',
    lessons: 6,
    instructor: 'Manivasagam Karunakaran',
    linkedApp: 'Solar Shorts Agent Studio',
    featured: true,
    outcomes: [
      'Architect multi-agent workflows for ideation, scripting, and QA',
      'Generate crisp educational storyboards and timed narration tracks',
      'Automate vertical 9:16 video assembly with FFmpeg pipelines',
      'Publish consistent short-form science and coding explainers',
    ],
    curriculum: [
      {
        title: 'Module 1: Storytelling & Hook Engineering',
        duration: '1.1 hrs',
        lessons: [
          { title: 'Anatomy of a 45-Second Educational Short', duration: '25 min', type: 'Workshop' },
          { title: 'Prompting Claude for Narrative Arcs', duration: '38 min', type: 'App Lab' },
        ],
      },
      {
        title: 'Module 2: Multi-Agent Studio Automation',
        duration: '1.7 hrs',
        lessons: [
          { title: 'Connecting Prompt Generator to Solar Shorts Studio', duration: '48 min', type: 'Live Lab' },
          { title: 'Automated Captions, Audio Sync & Rendering', duration: '52 min', type: 'Hands-on' },
        ],
      },
      {
        title: 'Module 3: Shipping Your First 3 Shorts',
        duration: '1.5 hrs',
        lessons: [
          { title: 'Quality Rubric & Viewer Retention Audit', duration: '30 min', type: 'Review' },
          { title: 'Capstone Video Production Sprint', duration: '60 min', type: 'Project' },
        ],
      },
    ],
  },
  {
    slug: 'ai-prompt-engineering-and-agents',
    title: 'Applied Prompt Engineering & Knowledge Agents',
    subtitle: 'Build reliable AI assistants using structured prompts, extractors, and agent loops.',
    description:
      'Inspired by how GenAI Sprout Learning Academy was built with Claude, refined with Gemini, and maintained with Muse Agent. Master deterministic system prompts, content extraction, and automated triage agents.',
    category: 'AI & Video Creation',
    level: 'Beginner',
    duration: '1 week • 2.5 hrs',
    image:
      'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1000&q=80',
    lessons: 4,
    instructor: 'Manivasagam Karunakaran',
    linkedApp: 'Prompt Generator',
    featured: false,
    outcomes: [
      'Write clear, testable system prompts with JSON output schemas',
      'Extract clean study notes using Content Extractor',
      'Design an autonomous inbox watcher that drafts polite replies',
      'Evaluate model confidence and human-in-the-loop overrides',
    ],
    curriculum: [
      {
        title: 'Module 1: Prompt Architecture Fundamentals',
        duration: '1.1 hrs',
        lessons: [
          { title: 'Roles, Constraints & Few-Shot Examples', duration: '30 min', type: 'Lecture' },
          { title: 'Using Prompt Generator for Reusable Templates', duration: '35 min', type: 'App Lab' },
        ],
      },
      {
        title: 'Module 2: Extraction & Autonomous Watchers',
        duration: '1.4 hrs',
        lessons: [
          { title: 'Parsing Articles & Transcripts with Content Extractor', duration: '42 min', type: 'Lab' },
          { title: 'Designing Safe Agent Triage Loops', duration: '45 min', type: 'Architecture' },
        ],
      },
    ],
  },
  {
    slug: 'databases-and-data-engineering-lab',
    title: 'PostgreSQL, Prisma & Live Data Profiling',
    subtitle: 'Design production relational schemas and inspect live server databases.',
    description:
      'Stop memorizing abstract SQL syntax. Practice schema modeling, indexing, migrations, and anomaly profiling across our 4 live databases using DataProfiler and DB Dashboard.',
    category: 'Databases & Data',
    level: 'Intermediate',
    duration: '2 weeks • 4 hrs',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    lessons: 6,
    instructor: 'Manivasagam Karunakaran',
    linkedApp: 'DataProfiler',
    featured: true,
    outcomes: [
      'Model clean normalized PostgreSQL tables with Prisma ORM',
      'Detect outliers, nulls, and distribution skew in DataProfiler',
      'Monitor query performance and database health in DB Dashboard',
      'Configure persistent Docker volumes for zero-data-loss restarts',
    ],
    curriculum: [
      {
        title: 'Module 1: Relational Thinking & PostgreSQL',
        duration: '1.3 hrs',
        lessons: [
          { title: 'Tables, Foreign Keys & Indexes Explained Visually', duration: '36 min', type: 'Interactive' },
          { title: 'Prisma Schema Design for Real Apps', duration: '44 min', type: 'Coding Lab' },
        ],
      },
      {
        title: 'Module 2: Exploratory Profiling with DataProfiler',
        duration: '1.3 hrs',
        lessons: [
          { title: 'Profiling CSV & JSON Datasets in Minutes', duration: '40 min', type: 'App Lab' },
          { title: 'Spotting Data Quality Issues Before Production', duration: '38 min', type: 'Case Study' },
        ],
      },
      {
        title: 'Module 3: Multi-DB Operations on Home Server',
        duration: '1.3 hrs',
        lessons: [
          { title: 'Inspecting 4 Live Databases in DB Dashboard', duration: '42 min', type: 'Live Ops' },
          { title: 'Automated Backups & Volume Persistence', duration: '35 min', type: 'Lab' },
        ],
      },
    ],
  },
  {
    slug: 'home-server-docker-and-linux-lab',
    title: 'Home Server Engineering: Ubuntu, Docker & Monitoring',
    subtitle: 'Turn a compact Intel N95 mini-PC into a resilient 24/7 production cloud.',
    description:
      'Learn the exact blueprint powering GenAI Sprout Learning Academy: Ubuntu Server, Docker Compose networking, NVMe storage layout, port routing, CPU Monitor, and Linux Dashboard.',
    category: 'Coding & Home Lab',
    level: 'Advanced',
    duration: '1 week • 3 hrs',
    image:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80',
    lessons: 4,
    instructor: 'Manivasagam Karunakaran',
    linkedApp: 'Linux Dashboard',
    featured: false,
    outcomes: [
      'Harden Ubuntu Server with SSH keys, UFW firewall, and clean directories',
      'Write multi-stage Node 22 Dockerfiles and Docker Compose stacks',
      'Monitor CPU thermals, 16GB RAM, and 16+ live containers',
      'Migrate projects smoothly from laptop dev to GitHub to home server',
    ],
    curriculum: [
      {
        title: 'Module 1: Hardware to Ubuntu Server',
        duration: '1.2 hrs',
        lessons: [
          { title: 'Inside Our Intel N95 + 16GB RAM + 477GB NVMe Node', duration: '25 min', type: 'Tour' },
          { title: 'Linux Filesystem, Permissions & Systemd Services', duration: '45 min', type: 'Lab' },
        ],
      },
      {
        title: 'Module 2: Dockerizing 16+ Real Applications',
        duration: '1.5 hrs',
        lessons: [
          { title: 'Multi-Container Compose with /apps & /data Conventions', duration: '50 min', type: 'Coding Lab' },
          { title: 'Live Observability with CPU Monitor & Linux Dashboard', duration: '40 min', type: 'App Lab' },
        ],
      },
    ],
  },
  {
    slug: 'fullstack-nextjs-and-typescript-lab',
    title: 'Full-Stack Next.js 14, TypeScript & Auth Blueprint',
    subtitle: 'Build production SaaS platforms with App Router, NextAuth, and PostgreSQL.',
    description:
      'Deconstruct how GenAI Sprout Learning Academy was engineered—covering responsive Tailwind UI, NextAuth role-based security, API routes, and sprint tracking with Timesheet Tracking.',
    category: 'Coding & Home Lab',
    level: 'Intermediate',
    duration: '1 week • 3 hrs',
    image:
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80',
    lessons: 4,
    instructor: 'Manivasagam Karunakaran',
    linkedApp: 'Timesheet Tracking',
    featured: false,
    outcomes: [
      'Structure clean Next.js 14 App Router pages and API endpoints',
      'Implement bcrypt + NextAuth JWT authentication and protected routes',
      'Build real-time admin analytics tables and CSV exporters',
      'Track engineering sprints using Timesheet Tracking',
    ],
    curriculum: [
      {
        title: 'Module 1: Modern UI with Tailwind & TypeScript',
        duration: '1.3 hrs',
        lessons: [
          { title: 'Designing Trustworthy EdTech Layouts', duration: '35 min', type: 'Design Lab' },
          { title: 'Server vs. Client Components in App Router', duration: '45 min', type: 'Code' },
        ],
      },
      {
        title: 'Module 2: Auth, Tickets & Admin Dashboards',
        duration: '1.5 hrs',
        lessons: [
          { title: 'Role-Based Guards for STUDENT and ADMIN', duration: '48 min', type: 'Security Lab' },
          { title: 'Shipping to Docker Port 5023', duration: '40 min', type: 'Deployment' },
        ],
      },
    ],
  },
  {
    slug: 'smart-fitness-data-driven-wellness',
    title: 'Smart Fitness & Habit Science for Students & Families',
    subtitle: 'Pair sustainable daily movement with real-time tracking and wellness analytics.',
    description:
      'Healthy minds build better software. Learn practical strength, posture, sleep, and nutrition habits for coders and families while tracking progress in our live Fitness Tracker app.',
    category: 'Health & Fitness',
    level: 'Beginner',
    duration: '1 week • 3 hrs',
    image:
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=80',
    lessons: 5,
    instructor: 'Manivasagam Karunakaran',
    linkedApp: 'Fitness Tracker',
    featured: false,
    outcomes: [
      'Design a sustainable 25-minute daily desk-recovery & strength routine',
      'Log workouts, hydration, and sleep streaks in Fitness Tracker',
      'Interpret weekly wellness charts without obsessive calorie anxiety',
      'Launch a supportive parent-and-kid weekend activity challenge',
    ],
    curriculum: [
      {
        title: 'Module 1: Energy, Posture & Focus Habits',
        duration: '52 min',
        lessons: [
          { title: 'Ergonomics & Micro-Breaks for Young Coders', duration: '24 min', type: 'Video' },
          { title: 'Setting Realistic Weekly Movement Targets', duration: '28 min', type: 'Workshop' },
        ],
      },
      {
        title: 'Module 2: Tracking & Family Challenges',
        duration: '1.1 hrs',
        lessons: [
          { title: 'Using Fitness Tracker Streaks & Trend Charts', duration: '35 min', type: 'App Lab' },
          { title: '30-Day Sustainable Wellness Plan', duration: '30 min', type: 'Capstone' },
        ],
      },
    ],
  },
];

async function main() {
  console.log('Seeding GenAI Sprout Learning Academy database...');

  // 1. Optional admin user, created only from explicit environment
  // variables. No default or hardcoded credentials are ever seeded.
  const seedAdminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const seedAdminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (seedAdminEmail && seedAdminPassword) {
    const adminPasswordHash = await bcrypt.hash(seedAdminPassword, 10);
    await prisma.user.upsert({
      where: { email: seedAdminEmail },
      update: { role: Role.ADMIN, emailVerified: true },
      create: {
        name: process.env.SEED_ADMIN_NAME?.trim() || 'Admin',
        email: seedAdminEmail,
        passwordHash: adminPasswordHash,
        role: Role.ADMIN,
        emailVerified: true,
      },
    });
    console.log('Seed admin user ensured from SEED_ADMIN_EMAIL.');
  } else {
    console.log('Skipping admin seed: SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD not set.');
  }

  // 2. Seed 8 Courses
  const courses = [];
  for (const c of COURSES_SEED) {
    const course = await prisma.course.upsert({
      where: { slug: c.slug },
      update: {
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        category: c.category,
        level: c.level,
        duration: c.duration,
        image: c.image,
        lessons: c.lessons,
        linkedApp: c.linkedApp,
        featured: c.featured,
        outcomes: c.outcomes,
        curriculum: c.curriculum,
      },
      create: c,
    });
    courses.push(course);
  }

  // 3. Default Settings
  await prisma.appSetting.upsert({
    where: { key: 'autoReplyEnabled' },
    update: {},
    create: { key: 'autoReplyEnabled', value: 'true' },
  });

  // 4. Seed FAQs (Approved + 1 Agent-Suggested awaiting Admin approval)
  const faqSeeds = [
    {
      question: 'What makes GenAI Sprout Learning Academy different from traditional video platforms?',
      answer:
        'Every course is paired with live production apps hosted on our own Ubuntu Docker home server—such as Thirukkural Search, Solar Shorts Agent Studio, DataProfiler, and Fitness Tracker—so you learn by inspecting and building real software.',
      category: 'General',
      approved: true,
      suggestedByAgent: false,
      sourceKeywords: 'academy,difference,apps',
    },
    {
      question: 'Can parents track what their kids are learning?',
      answer:
        'Students can link a parent email in their dashboard to share course and progress updates.',
      category: 'Admission',
      approved: true,
      suggestedByAgent: false,
      sourceKeywords: 'parent,kids,family',
    },
    {
      question: 'How fast do I get a reply when I ask a question?',
      answer:
        'Questions can be submitted through the support form and tracked from a learner dashboard.',
      category: 'Technical Help',
      approved: true,
      suggestedByAgent: false,
      sourceKeywords: 'reply,agent,support',
    },
    {
      question: 'Do I need a powerful PC to take the Coding & Home Lab courses?',
      answer:
        'Not at all. Our entire 16-container academy runs smoothly on a modest Intel N95 machine with 16GB RAM and Ubuntu Server, and you can start learning from any laptop, tablet, or browser.',
      category: 'Coding & Home Lab',
      approved: true,
      suggestedByAgent: false,
      sourceKeywords: 'hardware,n95,laptop',
    },
    {
      question: 'How does Thirukkural Search support Smart, Keyword, and Semantic queries?',
      answer:
        'Thirukkural Search indexes all 1,330 couplets in Tamil and English so you can match exact words, thematic tags, or natural-language concepts like leadership, friendship, and gratitude.',
      category: 'Tamil Heritage & Thirukkural',
      approved: false,
      suggestedByAgent: true,
      sourceKeywords: 'thirukkural,semantic,search',
    },
  ];

  const existingFaqs = await prisma.faq.count();
  if (existingFaqs === 0) {
    await prisma.faq.createMany({ data: faqSeeds });
    await prisma.agentLog.create({
      data: {
        action: 'FAQ_SUGGESTED',
        details: 'Suggested FAQ from repeated Thirukkural Search learner questions.',
        confidence: 0.91,
      },
    });
  }

  console.log(`Seed complete! Courses: ${courses.length}`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

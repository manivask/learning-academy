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
    duration: '4 weeks • 12 hrs',
    image:
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1000&q=80',
    lessons: 14,
    instructor: 'Manivasagam Karunakaran',
    rating: 4.9,
    studentsCount: 312,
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
        duration: '3 hrs',
        lessons: [
          { title: 'Why Tamil Endured Over Two Millennia', duration: '18 min', type: 'Video + Reading' },
          { title: 'Uyir & Mei Letters with Live Audio Feedback', duration: '32 min', type: 'Interactive Lab' },
          { title: 'Parent & Kid Co-Learning Rituals', duration: '20 min', type: 'Guide' },
        ],
      },
      {
        title: 'Module 2: Sangam Landscapes & Everyday Wisdom',
        duration: '4.5 hrs',
        lessons: [
          { title: 'Kurinji, Mullai, Marutham, Neithal & Palai', duration: '35 min', type: 'Story Map' },
          { title: 'Building Bilingual Flashcards in Tamil Heritage Portal', duration: '40 min', type: 'App Lab' },
        ],
      },
      {
        title: 'Module 3: Capstone Family Heritage Showcase',
        duration: '4.5 hrs',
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
    duration: '5 weeks • 15 hrs',
    image:
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=80',
    lessons: 16,
    instructor: 'Manivasagam Karunakaran',
    rating: 5.0,
    studentsCount: 248,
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
        duration: '4 hrs',
        lessons: [
          { title: 'Aram (Virtue), Porul (Leadership), Inbam (Joy)', duration: '28 min', type: 'Lecture' },
          { title: 'How 7 Words Carry Infinite Meaning', duration: '24 min', type: 'Reading' },
        ],
      },
      {
        title: 'Module 2: Smart, Keyword & Semantic Search Lab',
        duration: '6 hrs',
        lessons: [
          { title: 'Indexing Tamil & English Couplets in PostgreSQL', duration: '45 min', type: 'App Lab' },
          { title: 'Semantic Similarity Queries in Action', duration: '50 min', type: 'Hands-on' },
        ],
      },
      {
        title: 'Module 3: Daily Ethics & Mini Search Project',
        duration: '5 hrs',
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
    duration: '6 weeks • 20 hrs',
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80',
    lessons: 18,
    instructor: 'Manivasagam Karunakaran',
    rating: 4.9,
    studentsCount: 418,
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
        duration: '5 hrs',
        lessons: [
          { title: 'Anatomy of a 45-Second Educational Short', duration: '25 min', type: 'Workshop' },
          { title: 'Prompting Claude for Narrative Arcs', duration: '38 min', type: 'App Lab' },
        ],
      },
      {
        title: 'Module 2: Multi-Agent Studio Automation',
        duration: '8 hrs',
        lessons: [
          { title: 'Connecting Prompt Generator to Solar Shorts Studio', duration: '48 min', type: 'Live Lab' },
          { title: 'Automated Captions, Audio Sync & Rendering', duration: '52 min', type: 'Hands-on' },
        ],
      },
      {
        title: 'Module 3: Shipping Your First 3 Shorts',
        duration: '7 hrs',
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
    duration: '4 weeks • 14 hrs',
    image:
      'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1000&q=80',
    lessons: 15,
    instructor: 'Manivasagam Karunakaran',
    rating: 4.8,
    studentsCount: 365,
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
        duration: '4 hrs',
        lessons: [
          { title: 'Roles, Constraints & Few-Shot Examples', duration: '30 min', type: 'Lecture' },
          { title: 'Using Prompt Generator for Reusable Templates', duration: '35 min', type: 'App Lab' },
        ],
      },
      {
        title: 'Module 2: Extraction & Autonomous Watchers',
        duration: '5 hrs',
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
    duration: '6 weeks • 22 hrs',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    lessons: 20,
    instructor: 'Manivasagam Karunakaran',
    rating: 4.9,
    studentsCount: 290,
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
        duration: '7 hrs',
        lessons: [
          { title: 'Tables, Foreign Keys & Indexes Explained Visually', duration: '36 min', type: 'Interactive' },
          { title: 'Prisma Schema Design for Real Apps', duration: '44 min', type: 'Coding Lab' },
        ],
      },
      {
        title: 'Module 2: Exploratory Profiling with DataProfiler',
        duration: '8 hrs',
        lessons: [
          { title: 'Profiling CSV & JSON Datasets in Minutes', duration: '40 min', type: 'App Lab' },
          { title: 'Spotting Data Quality Issues Before Production', duration: '38 min', type: 'Case Study' },
        ],
      },
      {
        title: 'Module 3: Multi-DB Operations on Home Server',
        duration: '7 hrs',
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
    duration: '5 weeks • 18 hrs',
    image:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80',
    lessons: 16,
    instructor: 'Manivasagam Karunakaran',
    rating: 4.9,
    studentsCount: 205,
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
        duration: '5 hrs',
        lessons: [
          { title: 'Inside Our Intel N95 + 16GB RAM + 477GB NVMe Node', duration: '25 min', type: 'Tour' },
          { title: 'Linux Filesystem, Permissions & Systemd Services', duration: '45 min', type: 'Lab' },
        ],
      },
      {
        title: 'Module 2: Dockerizing 16+ Real Applications',
        duration: '7 hrs',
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
    duration: '7 weeks • 24 hrs',
    image:
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80',
    lessons: 22,
    instructor: 'Manivasagam Karunakaran',
    rating: 4.9,
    studentsCount: 334,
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
        duration: '7 hrs',
        lessons: [
          { title: 'Designing Trustworthy EdTech Layouts', duration: '35 min', type: 'Design Lab' },
          { title: 'Server vs. Client Components in App Router', duration: '45 min', type: 'Code' },
        ],
      },
      {
        title: 'Module 2: Auth, Tickets & Admin Dashboards',
        duration: '9 hrs',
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
    duration: '4 weeks • 10 hrs',
    image:
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=80',
    lessons: 12,
    instructor: 'Manivasagam Karunakaran',
    rating: 4.8,
    studentsCount: 196,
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
        duration: '5 hrs',
        lessons: [
          { title: 'Ergonomics & Micro-Breaks for Young Coders', duration: '24 min', type: 'Video' },
          { title: 'Setting Realistic Weekly Movement Targets', duration: '28 min', type: 'Workshop' },
        ],
      },
      {
        title: 'Module 2: Tracking & Family Challenges',
        duration: '5 hrs',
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

  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const studentPasswordHash = await bcrypt.hash('Student123!', 10);

  // 1. Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@genaisprout.com' },
    update: {
      name: 'Manivasagam Karunakaran',
      role: Role.ADMIN,
      emailVerified: true,
    },
    create: {
      name: 'Manivasagam Karunakaran',
      email: 'admin@genaisprout.com',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      emailVerified: true,
      bio: 'Founder & Lead Architect of GenAI Sprout Learning Academy. Building real-world apps on Ubuntu home servers.',
    },
  });

  // 2. Three Demo Students
  const studentConfigs = [
    {
      name: 'Ananya Sundaram',
      email: 'ananya@genaisprout.com',
      parentEmail: 'karthik.parent@genaisprout.com',
      bio: 'High school builder exploring AI Video Creation and Next.js full-stack labs.',
    },
    {
      name: 'Arjun Krishnan',
      email: 'arjun@genaisprout.com',
      parentEmail: 'lakshmi.parent@genaisprout.com',
      bio: 'Learning Tamil Heritage, Thirukkural Search, and Python data profiling.',
    },
    {
      name: 'Priya Nair',
      email: 'priya@genaisprout.com',
      parentEmail: null,
      bio: 'Self-taught developer mastering PostgreSQL, Docker, and home-lab engineering.',
    },
  ];

  const students = [];
  for (const s of studentConfigs) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: { name: s.name, emailVerified: true },
      create: {
        name: s.name,
        email: s.email,
        passwordHash: studentPasswordHash,
        role: Role.STUDENT,
        emailVerified: true,
        parentEmail: s.parentEmail,
        bio: s.bio,
      },
    });
    students.push(user);
  }

  // 3. Seed 8 Courses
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

  // 4. Enroll demo students in courses
  const enrollmentPairs = [
    { userId: students[0].id, courseId: courses[2].id, progress: 65 },
    { userId: students[0].id, courseId: courses[6].id, progress: 40 },
    { userId: students[1].id, courseId: courses[0].id, progress: 80 },
    { userId: students[1].id, courseId: courses[1].id, progress: 50 },
    { userId: students[2].id, courseId: courses[4].id, progress: 75 },
    { userId: students[2].id, courseId: courses[5].id, progress: 30 },
  ];

  for (const pair of enrollmentPairs) {
    await prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: pair.userId,
          courseId: pair.courseId,
        },
      },
      update: { progress: pair.progress },
      create: pair,
    });
  }

  // 5. Default Settings
  await prisma.appSetting.upsert({
    where: { key: 'autoReplyEnabled' },
    update: {},
    create: { key: 'autoReplyEnabled', value: 'true' },
  });

  // 6. Seed 5 Sample Requests with Replies + Agent Logs
  const sampleRequests = [
    {
      ticketId: 'REQ-1001',
      userId: students[1].id,
      name: 'Arjun Krishnan',
      email: 'arjun@genaisprout.com',
      category: 'Course Question',
      subject: 'How does semantic search work in Thirukkural Search?',
      message:
        'Hi! I tried searching for "kindness" in the Thirukkural Search app and got relevant couplets even when the exact word was missing. Which lesson explains how that works?',
      priority: 'Medium',
      status: 'Replied',
      agentConfidence: 0.95,
      replySender: 'AGENT',
      replyName: 'Team GenAI Sprout',
      replyMessage:
        'Hi Arjun Krishnan,\n\nThank you for contacting GenAI Sprout Learning Academy regarding "How does semantic search work in Thirukkural Search?".\n\nOur Thirukkural Search engine indexes all 1,330 couplets across Aram, Porul, and Inbam with Keyword, Smart, and Semantic search modes. Module 2 ("Smart, Keyword & Semantic Search Lab") in the Thirukkural Wisdom course walks step-by-step through how vector embeddings match concepts like kindness and gratitude.\n\nWould you like me to share the direct starter lesson link or recommend a weekend project using the Kural dataset?\n\nTeam GenAI Sprout — support@genaisprout.com',
    },
    {
      ticketId: 'REQ-1002',
      userId: students[0].id,
      name: 'Ananya Sundaram',
      email: 'ananya@genaisprout.com',
      category: 'Technical Help',
      subject: 'Solar Shorts Agent Studio voiceover timing question',
      message:
        'When I generate a 45-second script in Solar Shorts Agent Studio, should I keep narration under 105 words so the FFmpeg captions stay in sync?',
      priority: 'High',
      status: 'Replied',
      agentConfidence: 0.93,
      replySender: 'ADMIN',
      replyName: 'Manivasagam Karunakaran (Admin)',
      replyMessage:
        'Hi Ananya! Great catch—yes, keeping your generated script between 95 and 110 words gives the TTS voiceover natural pauses and keeps FFmpeg subtitle timestamps crisp for 45-second vertical shorts. Try setting the pace preset to "Clear Educator" in Module 2. Let me know how your next render turns out!',
    },
    {
      ticketId: 'REQ-1003',
      userId: null,
      name: 'Karthik Ramanathan',
      email: 'karthik.parent@genaisprout.com',
      category: 'Admission',
      subject: 'Family Plan visibility for two kids aged 11 and 14',
      message:
        'Hello, I want to enroll my two children in Tamil Heritage and Python/Data courses. Can parents see what courses they are enrolled in and their support questions?',
      priority: 'Medium',
      status: 'Replied',
      agentConfidence: 0.96,
      replySender: 'AGENT',
      replyName: 'Team GenAI Sprout',
      replyMessage:
        'Hi Karthik Ramanathan,\n\nThank you for contacting GenAI Sprout Learning Academy regarding "Family Plan visibility for two kids aged 11 and 14".\n\nOur Family Plan ($34/mo) supports up to 4 individual learner profiles with Parent Progress Digests, kid-safe Tamil Heritage & Thirukkural tracks, and full visibility into enrolled courses and submitted questions.\n\nHow many total profiles would you like to configure first, and would your kids prefer starting with Tamil Heritage or Coding & Home Lab?\n\nTeam GenAI Sprout — support@genaisprout.com',
    },
    {
      ticketId: 'REQ-1004',
      userId: students[2].id,
      name: 'Priya Nair',
      email: 'priya@genaisprout.com',
      category: 'App Feedback',
      subject: 'Love DataProfiler + DB Dashboard integration',
      message:
        'DataProfiler saved me hours while inspecting a messy 50,000-row CSV! Would love a quick dark-table export button in DB Dashboard too.',
      priority: 'Low',
      status: 'In Progress',
      agentConfidence: 0.88,
      replySender: 'ADMIN',
      replyName: 'Manivasagam Karunakaran (Admin)',
      replyMessage:
        'Thanks so much for the feedback, Priya! Adding a one-click CSV/Markdown snapshot export to DB Dashboard is now on our home-server sprint board. Would you prefer JSON or CSV export first?',
    },
    {
      ticketId: 'REQ-1005',
      userId: null,
      name: 'Rohan Mehta',
      email: 'rohan.mehta@genaisprout.com',
      category: 'Technical Help',
      subject: 'Docker volume mount path on Ubuntu home server',
      message:
        'I am following the Coding & Home Lab guide on my Ubuntu machine. Should PostgreSQL data always be mounted to /data/learning-academy to survive container rebuilds?',
      priority: 'Medium',
      status: 'New',
      agentConfidence: null,
      replySender: null,
      replyName: null,
      replyMessage: null,
    },
  ];

  for (const item of sampleRequests) {
    const existing = await prisma.request.findUnique({
      where: { ticketId: item.ticketId },
    });

    if (!existing) {
      const createdReq = await prisma.request.create({
        data: {
          ticketId: item.ticketId,
          userId: item.userId,
          name: item.name,
          email: item.email,
          category: item.category,
          subject: item.subject,
          message: item.message,
          priority: item.priority,
          status: item.status,
          agentConfidence: item.agentConfidence,
          agentDraft: item.replySender === 'AGENT' ? item.replyMessage : null,
        },
      });

      if (item.replySender && item.replyMessage && item.replyName) {
        await prisma.reply.create({
          data: {
            requestId: createdReq.id,
            senderType: item.replySender,
            senderName: item.replyName,
            message: item.replyMessage,
            isDraft: false,
          },
        });
      }

      if (item.replySender === 'AGENT') {
        await prisma.agentLog.create({
          data: {
            requestId: createdReq.id,
            action: 'AUTO_REPLIED',
            details: `Auto-replied to ${item.ticketId} (${item.category}) with confidence ${Math.round((item.agentConfidence ?? 0.9) * 100)}%`,
            confidence: item.agentConfidence,
          },
        });
      }
    }
  }

  // 7. Seed FAQs (Approved + 1 Agent-Suggested awaiting Admin approval)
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
        'Yes! Students can link a parent email in their dashboard, and our Family Plan provides visibility into enrolled courses, lesson completion progress, study timesheets, and submitted questions.',
      category: 'Admission',
      approved: true,
      suggestedByAgent: false,
      sourceKeywords: 'parent,kids,family',
    },
    {
      question: 'How fast do I get a reply when I ask a question?',
      answer:
        'Our Muse Agent checks the request inbox every 2 minutes to provide immediate, topic-specific guidance, and Team GenAI Sprout reviews and follows up on threads directly.',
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

  console.log(`Seed complete! Admin: ${admin.email}, Students: ${students.length}, Courses: ${courses.length}`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

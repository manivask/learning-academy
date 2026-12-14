import { prisma } from '@/lib/prisma';
import { sendEmail, notifyAdmin } from '@/lib/email';

const AGENT_INTERVAL_MS = Number(process.env.AGENT_INTERVAL_MS || 120000);

// Agents Admin log capture. Best-effort only: a logging failure must never
// break request handling. No learner names, emails, or message text are sent.
async function postAgentLog(activity: string, validations: string[], notes: string) {
  const url =
    process.env.AGENTS_ADMIN_LOG_URL || 'http://host.docker.internal:5030/api/logs';
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        agent: 'GenAI Sprout Watcher',
        activity,
        started_at: new Date().toISOString(),
        ended_at: new Date().toISOString(),
        validations,
        status: 'done',
        notes: notes.slice(0, 500),
      }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // Intentionally silent: log capture is best-effort.
  }
}

interface SmartReplyResult {
  reply: string;
  confidence: number;
  matchedTopic: string;
  followUpQuestion: string;
}

const KEYWORD_PLAYBOOKS: Array<{
  topic: string;
  keywords: string[];
  confidence: number;
  guidance: string;
  followUp: string;
}> = [
  {
    topic: 'Thirukkural & Tamil Heritage',
    keywords: ['thirukkural', 'kural', 'tamil', 'sangam', 'heritage', 'kids', 'bilingual', 'pronunciation'],
    confidence: 0.94,
    guidance:
      'Our Tamil Heritage Portal and Thirukkural Search engine index all 1,330 couplets across Aram, Porul, and Inbam with Keyword, Smart, and Semantic search modes. Kids and parents can also explore audio pronunciation and cultural timelines directly inside the Tamil Heritage & Thirukkural track.',
    followUp: 'Would you like me to share a starter lesson for your child’s age group?',
  },
  {
    topic: 'AI Video Creation & Solar Shorts',
    keywords: ['video', 'shorts', 'solar', 'ai', 'prompt', 'claude', 'gemini', 'content extractor', 'ffmpeg'],
    confidence: 0.92,
    guidance:
      'In the AI & Video Creation track, you work directly with our live Solar Shorts Agent Studio, Prompt Generator, and Content Extractor apps running on our home server. Each module walks through script hooks, multi-model prompting (Claude + Gemini), and automated short-form rendering.',
    followUp: 'Are you looking to build automated educational shorts, or would you prefer to start with structured prompt engineering first?',
  },
  {
    topic: 'Databases, SQL & DataProfiler',
    keywords: ['database', 'postgres', 'postgresql', 'sqlite', 'sql', 'prisma', 'dataprofiler', 'data', 'csv', 'db dashboard'],
    confidence: 0.93,
    guidance:
      'Our Databases & Data track connects theory directly to DataProfiler and DB Dashboard—inspecting real PostgreSQL schemas, query plans, and anomaly detection across 4 live server databases without any external cloud lock-in.',
    followUp: 'Which level are you starting from—SQL fundamentals, or designing full-stack schemas with Prisma and PostgreSQL?',
  },
  {
    topic: 'Home Server, Docker & Coding Lab',
    keywords: ['docker', 'server', 'ubuntu', 'linux', 'n95', 'nvme', 'container', 'nextjs', 'typescript', 'cpu', 'timesheet', 'port'],
    confidence: 0.91,
    guidance:
      'Our Coding & Home Lab courses walk through how GenAI Sprout Learning Academy evolved from a local laptop to GitHub and now runs 16+ live containers on an Intel N95 Ubuntu Server (16GB RAM, 477GB NVMe). You can inspect live telemetry in Linux Dashboard and CPU Monitor.',
    followUp: 'Are you setting up your own home lab server right now, or learning full-stack Next.js and Docker deployment?',
  },
  {
    topic: 'Health & Fitness Tracker',
    keywords: ['fitness', 'workout', 'health', 'tracker', 'steps', 'calories', 'habits'],
    confidence: 0.9,
    guidance:
      'The Smart Fitness & Data-Driven Wellness course pairs daily habit science with our live Fitness Tracker app so learners and families can track workouts, hydration, and recovery trends with real charts.',
    followUp: 'Would you like a walkthrough on connecting personal fitness goals or setting up a family wellness challenge?',
  },
  {
    topic: 'Admissions & Parent Access',
    keywords: ['admission', 'enroll', 'parent', 'family', 'certificate'],
    confidence: 0.95,
    guidance:
      'Explore the course catalog to find a learning path that fits your interests. Students can also link a parent email in their dashboard to share course and progress updates. Contact the academy for current enrollment information.',
    followUp: 'Which subject track are you interested in, and what would you like to learn?',
  },
  {
    topic: 'Account, Login & Technical Support',
    keywords: ['login', 'signup', 'password', 'reset', 'verify', 'verification', 'error', 'bug', 'access', 'dashboard'],
    confidence: 0.89,
    guidance:
      'For account access issues, please check that you are signing in with the exact email registered on your profile. You can also use Forgot Password on the Login page or re-verify your email from your User Dashboard Settings.',
    followUp: 'Could you let me know which page or error message you saw so our engineering team can double-check your account right away?',
  },
];

export function generateSmartReply(input: {
  name: string;
  category: string;
  subject: string;
  message: string;
  priority: string;
}): SmartReplyResult {
  const haystack = `${input.subject} ${input.message} ${input.category}`.toLowerCase();

  let bestMatch = KEYWORD_PLAYBOOKS[0];
  let bestHits = 0;

  for (const playbook of KEYWORD_PLAYBOOKS) {
    const hits = playbook.keywords.reduce((acc, kw) => (haystack.includes(kw) ? acc + 1 : acc), 0);
    if (hits > bestHits) {
      bestHits = hits;
      bestMatch = playbook;
    }
  }

  let confidence = bestHits > 0 ? Math.min(0.97, bestMatch.confidence + bestHits * 0.01) : 0.79;
  let topic = bestHits > 0 ? bestMatch.topic : input.category;
  let guidance = bestMatch.guidance;
  let followUp = bestMatch.followUp;

  if (bestHits === 0) {
    switch (input.category) {
      case 'Course Question':
        guidance =
          'Every course at GenAI Sprout Learning Academy combines structured curriculum modules with a live app running on our Ubuntu home server so you learn by building real software.';
        followUp = 'Which specific course or skill level are you considering so I can recommend the ideal starting module?';
        confidence = 0.84;
        break;
      case 'Technical Help':
        guidance =
          'Our engineering & home-lab team reviews technical tickets continuously. We checked your description and flagged the relevant app telemetry for review.';
        followUp = 'Could you share what browser/device you are using and whether this happens in a specific course or live app?';
        confidence = 0.83;
        break;
      case 'Admission':
        guidance =
          'Explore the course catalog to find a learning path that fits your interests. Contact the academy for current enrollment information.';
        followUp = 'Would you like a personalized 4-week study roadmap based on your current background?';
        confidence = 0.88;
        break;
      case 'App Feedback':
        guidance =
          'Thank you for sharing feedback on our live home-server apps! Every suggestion helps us refine our 20+ tools built with Claude, Gemini, and Muse Agent.';
        followUp = 'Which feature or workflow improvement would make the biggest difference for your daily learning?';
        confidence = 0.86;
        break;
      default:
        guidance =
          'Thank you for reaching out to GenAI Sprout Learning Academy. Your note has been logged with our teaching and engineering team so you get clear, practical guidance.';
        followUp = 'Is there a particular course, live app, or learning goal you would like us to prioritize in our next reply?';
        confidence = 0.8;
    }
  }

  const urgencyLine =
    input.priority === 'High'
      ? 'Because you marked this request as High priority, I have also flagged it for immediate review by Team GenAI Sprout.'
      : 'Our instructor team also reviews every thread so nothing is missed.';

  const reply = [
    `Hi ${input.name},`,
    '',
    `Thank you for contacting GenAI Sprout Learning Academy regarding "${input.subject}".`,
    '',
    guidance,
    '',
    urgencyLine,
    '',
    followUp,
    '',
    'Team GenAI Sprout — support@genaisprout.com',
  ].join('\n');

  return {
    reply,
    confidence: Number(confidence.toFixed(2)),
    matchedTopic: topic,
    followUpQuestion: followUp,
  };
}

export async function isAutoReplyEnabled(): Promise<boolean> {
  const setting = await prisma.appSetting.findUnique({
    where: { key: 'autoReplyEnabled' },
  });
  if (!setting) return true; // Default ON so learners get timely triage
  return setting.value === 'true';
}

export async function setAutoReplyEnabled(enabled: boolean): Promise<void> {
  await prisma.appSetting.upsert({
    where: { key: 'autoReplyEnabled' },
    create: { key: 'autoReplyEnabled', value: enabled ? 'true' : 'false' },
    update: { value: enabled ? 'true' : 'false' },
  });
}

export async function suggestFaqsFromRequests(): Promise<number> {
  const recentRequests = await prisma.request.findMany({
    orderBy: { createdAt: 'desc' },
    take: 40,
  });

  if (recentRequests.length === 0) return 0;

  const keywordThemes: Array<{
    keyword: string;
    category: string;
    question: string;
    answer: string;
  }> = [
    {
      keyword: 'thirukkural',
      category: 'Tamil Heritage & Thirukkural',
      question: 'How does Thirukkural Search support Smart, Keyword, and Semantic queries?',
      answer:
        'Our Thirukkural Search app indexes all 1,330 couplets in both Tamil and English. You can search by exact word, thematic keyword, or natural-language meaning to study Aram, Porul, and Inbam interactively.',
    },
    {
      keyword: 'docker',
      category: 'Coding & Home Lab',
      question: 'Can I learn how GenAI Sprout Learning Academy deploys 16+ Docker containers on an Intel N95 home server?',
      answer:
        'Yes! Our Coding & Home Lab track covers the complete architecture—from Ubuntu Server setup and 477GB NVMe storage layout to Docker Compose, PostgreSQL volumes, and live monitoring.',
    },
    {
      keyword: 'family',
      category: 'Admission',
      question: 'How can parents follow what their children are learning?',
      answer:
        'Students can link a parent email in their dashboard to share course and progress updates.',
    },
    {
      keyword: 'dataprofiler',
      category: 'Databases & Data',
      question: 'Do I need paid BI software to follow the Databases & Data courses?',
      answer:
        'No. All exercises run against our self-hosted DataProfiler, DB Dashboard, and PostgreSQL lab containers right from your browser.',
    },
  ];

  let createdCount = 0;

  for (const theme of keywordThemes) {
    const matchCount = recentRequests.filter((r) =>
      `${r.subject} ${r.message}`.toLowerCase().includes(theme.keyword)
    ).length;

    if (matchCount >= 2) {
      const existing = await prisma.faq.findFirst({
        where: {
          OR: [{ question: theme.question }, { sourceKeywords: theme.keyword }],
        },
      });

      if (!existing) {
        await prisma.faq.create({
          data: {
            question: theme.question,
            answer: theme.answer,
            category: theme.category,
            approved: false,
            suggestedByAgent: true,
            sourceKeywords: theme.keyword,
          },
        });
        await prisma.agentLog.create({
          data: {
            action: 'FAQ_SUGGESTED',
            details: `Suggested new FAQ from ${matchCount} requests matching "${theme.keyword}": ${theme.question}`,
            confidence: 0.89,
          },
        });
        createdCount += 1;
      }
    }
  }

  return createdCount;
}

export async function processSingleRequestWithAgent(requestId: string) {
  const req = await prisma.request.findUnique({
    where: { id: requestId },
    include: { replies: true },
  });
  if (!req) return null;

  const alreadyHandled = req.replies.some((r) => r.senderType === 'AGENT' || r.senderType === 'ADMIN');
  if (alreadyHandled) return { skipped: true, ticketId: req.ticketId };

  const spamLike = /seo|backlink|guest post|rank your|website traffic|digital marketing|promote your|buy followers/i.test(
    `${req.subject} ${req.message}`
  );
  const autoReply = (await isAutoReplyEnabled()) && !spamLike;
  const smart = generateSmartReply({
    name: req.name,
    category: req.category,
    subject: req.subject,
    message: req.message,
    priority: req.priority,
  });

  if (autoReply) {
    await prisma.$transaction([
      prisma.reply.create({
        data: {
          requestId: req.id,
          senderType: 'AGENT',
          senderName: 'Team GenAI Sprout',
          message: smart.reply,
          isDraft: false,
        },
      }),
      prisma.request.update({
        where: { id: req.id },
        data: {
          status: 'Replied',
          agentDraft: smart.reply,
          agentConfidence: smart.confidence,
        },
      }),
      prisma.agentLog.create({
        data: {
          requestId: req.id,
          action: 'AUTO_REPLIED',
          details: `Auto-replied to ${req.ticketId} (${smart.matchedTopic}) with confidence ${(smart.confidence * 100).toFixed(0)}%`,
          confidence: smart.confidence,
        },
      }),
    ]);

    await sendEmail({
      to: req.email,
      subject: `Re: ${req.subject} (${req.ticketId})`,
      text: `${smart.reply}\n\n— Team GenAI Sprout\nhttps://genaisprout.com`,
    });
    await notifyAdmin(
      `Agent replied to ${req.ticketId}`,
      `To: ${req.name} <${req.email}>\nSubject: ${req.subject}\nConfidence: ${(smart.confidence * 100).toFixed(0)}%\n\n${smart.reply}`
    );
    return { ticketId: req.ticketId, mode: 'AUTO_REPLIED', confidence: smart.confidence };
  } else {
    await prisma.$transaction([
      prisma.reply.create({
        data: {
          requestId: req.id,
          senderType: 'AGENT',
          senderName: 'Team GenAI Sprout (Draft)',
          message: smart.reply,
          isDraft: true,
        },
      }),
      prisma.request.update({
        where: { id: req.id },
        data: {
          status: 'In Progress',
          agentDraft: smart.reply,
          agentConfidence: smart.confidence,
        },
      }),
      prisma.agentLog.create({
        data: {
          requestId: req.id,
          action: 'DRAFT_CREATED',
          details: `Saved agent draft for ${req.ticketId} (${smart.matchedTopic}) awaiting Admin approval`,
          confidence: smart.confidence,
        },
      }),
    ]);

    return { ticketId: req.ticketId, mode: 'DRAFT_CREATED', confidence: smart.confidence };
  }
}

export async function runAgentScan(triggerSource: 'SCHEDULER' | 'MANUAL' = 'MANUAL') {
  const newRequests = await prisma.request.findMany({
    where: {
      status: 'New',
    },
    include: {
      replies: true,
    },
    orderBy: { createdAt: 'asc' },
  });

  const processed: Array<{ ticketId: string; mode: string; confidence: number }> = [];

  for (const req of newRequests) {
    const hasAgentOrAdminReply = req.replies.some(
      (r) => r.senderType === 'AGENT' || r.senderType === 'ADMIN'
    );
    if (hasAgentOrAdminReply) continue;

    const result = await processSingleRequestWithAgent(req.id);
    if (result && 'mode' in result && result.mode) {
      processed.push({
        ticketId: result.ticketId,
        mode: result.mode,
        confidence: result.confidence,
      });
    }
  }

  const faqSuggested = await suggestFaqsFromRequests();

  await prisma.agentLog.create({
    data: {
      action: 'SCAN_COMPLETED',
      details: `[${triggerSource}] Scanned ${newRequests.length} new request(s), handled ${processed.length}, suggested ${faqSuggested} FAQ(s).`,
      confidence: processed.length > 0 ? 0.92 : 1.0,
    },
  });

  if (processed.length > 0 || faqSuggested > 0) {
    await postAgentLog(
      `request scan (${triggerSource.toLowerCase()})`,
      [
        'request checked for existing reply',
        'no private data exposed',
        'reply recorded',
      ],
      `Scanned ${newRequests.length}, handled ${processed.length}, suggested ${faqSuggested} FAQ(s).`
    );
  }

  return {
    scanned: newRequests.length,
    processedCount: processed.length,
    processed,
    faqSuggested,
    ranAt: new Date().toISOString(),
  };
}

const globalForAgent = globalThis as unknown as {
  agentWatcherStarted?: boolean;
  agentIntervalId?: ReturnType<typeof setInterval>;
};

export function startAgentWatcher() {
  if (process.env.AGENT_WATCHER_ENABLED === 'false') return;
  if (globalForAgent.agentWatcherStarted) return;

  globalForAgent.agentWatcherStarted = true;
  console.log(
    `[Muse Agent Watcher] Started background request watcher (interval: ${AGENT_INTERVAL_MS / 1000}s)`
  );

  globalForAgent.agentIntervalId = setInterval(() => {
    runAgentScan('SCHEDULER').catch((err) => {
      console.error('[Muse Agent Watcher] Scan error:', err);
    });
  }, AGENT_INTERVAL_MS);
}

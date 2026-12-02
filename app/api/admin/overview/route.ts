import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';
import { isAutoReplyEnabled } from '@/lib/agent';

export const dynamic = 'force-dynamic';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'what', 'when', 'how',
  'can', 'you', 'your', 'are', 'does', 'will', 'about', 'want', 'need', 'into', 'they',
  'our', 'their', 'which', 'would', 'there', 'also', 'please', 'hello', 'help', 'course',
]);

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden: Admin access required.' }, { status: 403 });
  }

  const [requests, agentLogs, faqs, users, autoReplyEnabled] = await Promise.all([
    prisma.request.findMany({
      include: {
        replies: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.agentLog.findMany({
      include: {
        request: { select: { ticketId: true, subject: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 40,
    }),
    prisma.faq.findMany({
      orderBy: [{ approved: 'asc' }, { createdAt: 'desc' }],
    }),
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        parentEmail: true,
        createdAt: true,
        _count: {
          select: {
            requests: true,
            enrollments: true,
          },
        },
        requests: {
          select: {
            id: true,
            ticketId: true,
            subject: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    isAutoReplyEnabled(),
  ]);

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const newToday = requests.filter((r) => new Date(r.createdAt) >= startOfDay).length;
  const unanswered = requests.filter((r) => {
    const hasPublishedReply = r.replies.some(
      (rep) => !rep.isDraft && (rep.senderType === 'AGENT' || rep.senderType === 'ADMIN')
    );
    return !hasPublishedReply && r.status !== 'Closed';
  }).length;

  // Calculate average first response time in minutes
  const responseTimesMin: number[] = [];
  for (const r of requests) {
    const firstReply = r.replies.find(
      (rep) => !rep.isDraft && (rep.senderType === 'AGENT' || rep.senderType === 'ADMIN')
    );
    if (firstReply) {
      const diffMs = new Date(firstReply.createdAt).getTime() - new Date(r.createdAt).getTime();
      if (diffMs >= 0) responseTimesMin.push(diffMs / 60000);
    }
  }
  const avgResponseMinutes =
    responseTimesMin.length > 0
      ? Math.max(1, Math.round(responseTimesMin.reduce((a, b) => a + b, 0) / responseTimesMin.length))
      : 2;

  // Category analytics
  const categoryMap = new Map<string, number>();
  for (const r of requests) {
    categoryMap.set(r.category, (categoryMap.get(r.category) ?? 0) + 1);
  }
  const categoryBreakdown = Array.from(categoryMap.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  // Trending keywords
  const keywordCounts = new Map<string, number>();
  for (const r of requests) {
    const words = `${r.subject} ${r.message}`
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
    const uniqueWords = Array.from(new Set(words));
    for (const w of uniqueWords) {
      keywordCounts.set(w, (keywordCounts.get(w) ?? 0) + 1);
    }
  }
  const trendingKeywords = Array.from(keywordCounts.entries())
    .map(([keyword, count]) => ({ keyword, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  // Top questions this week
  const topQuestionsThisWeek = requests
    .filter((r) => new Date(r.createdAt) >= sevenDaysAgo)
    .slice(0, 5)
    .map((r) => ({
      id: r.id,
      ticketId: r.ticketId,
      subject: r.subject,
      category: r.category,
      priority: r.priority,
      status: r.status,
    }));

  return NextResponse.json({
    metrics: {
      totalRequests: requests.length,
      newToday,
      avgResponseMinutes,
      unanswered,
    },
    analytics: {
      categoryBreakdown,
      trendingKeywords,
      topQuestionsThisWeek,
    },
    autoReplyEnabled,
    requests,
    agentLogs,
    faqs,
    users,
  });
}

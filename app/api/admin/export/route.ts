import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';

function csvEscape(val: unknown): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const requests = await prisma.request.findMany({
    include: {
      replies: {
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const headers = [
    'Ticket ID',
    'Name',
    'Email',
    'Category',
    'Priority',
    'Status',
    'Subject',
    'Message',
    'Reply Count',
    'Latest Reply Sender',
    'Agent Confidence',
    'Created At',
  ];

  const rows = requests.map((r) => {
    const latestReply = r.replies[r.replies.length - 1];
    return [
      r.ticketId,
      r.name,
      r.email,
      r.category,
      r.priority,
      r.status,
      r.subject,
      r.message,
      r.replies.length,
      latestReply ? latestReply.senderType : 'NONE',
      r.agentConfidence ?? '',
      r.createdAt.toISOString(),
    ]
      .map(csvEscape)
      .join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="learning-academy-requests-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

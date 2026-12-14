import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendEmail, notifyAdmin } from '@/lib/email';
import { getAuthSession } from '@/lib/auth';
import { REQUEST_CATEGORIES, REQUEST_PRIORITIES } from '@/lib/data';

async function generateNextTicketId(): Promise<string> {
  const allTickets = await prisma.request.findMany({
    select: { ticketId: true },
  });

  let maxNumber = 1000;
  for (const row of allTickets) {
    const match = /^REQ-(\d+)$/.exec(row.ticketId);
    if (match) {
      const num = Number(match[1]);
      if (num > maxNumber) maxNumber = num;
    }
  }
  return `REQ-${maxNumber + 1}`;
}

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const isAdmin = session.user.role === 'ADMIN';
  const requests = await prisma.request.findMany({
    where: isAdmin
      ? undefined
      : {
          OR: [
            { userId: session.user.id },
            { email: session.user.email ?? '' },
          ],
        },
    include: {
      replies: {
        where: isAdmin ? undefined : { isDraft: false },
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ requests });
}

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    const body = await req.json();

    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const category = String(body.category ?? 'General').trim();
    const subject = String(body.subject ?? '').trim();
    const message = String(body.message ?? '').trim();
    const priority = String(body.priority ?? 'Medium').trim();

    if (!name || name.length < 2) {
      return NextResponse.json({ error: 'Please provide your name.' }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }
    if (!subject || subject.length < 3) {
      return NextResponse.json({ error: 'Please provide a subject.' }, { status: 400 });
    }
    if (!message || message.length < 8) {
      return NextResponse.json(
        { error: 'Please provide a message of at least 8 characters.' },
        { status: 400 }
      );
    }

    const safeCategory = (REQUEST_CATEGORIES as readonly string[]).includes(category)
      ? category
      : 'General';
    const safePriority = (REQUEST_PRIORITIES as readonly string[]).includes(priority)
      ? priority
      : 'Medium';

    const ticketId = await generateNextTicketId();

    const created = await prisma.request.create({
      data: {
        ticketId,
        userId: session?.user?.id ?? null,
        name,
        email,
        category: safeCategory,
        subject,
        message,
        priority: safePriority,
        status: 'New',
      },
      include: {
        replies: true,
      },
    });

    await notifyAdmin(
      `New request ${ticketId}: ${subject}`,
      `From: ${name} <${email}>\nCategory: ${safeCategory} | Priority: ${safePriority}\n\n${message}\n\nReview: https://genaisprout.com/admin`
    );
    await sendEmail({
      to: email,
      subject: `We received your request (${ticketId})`,
      text: `Hi ${name},\n\nThank you for contacting GenAI Sprout Learning Academy. Your ticket ${ticketId} (${subject}) was created and our team/agent will reply soon.\n\nLearn AI. Grow Like a Sprout.`,
    });

    return NextResponse.json(
      {
        request: created,
        message: `From GenAI Sprout Learning Academy: ticket ${ticketId} was created successfully.`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Submit request error:', err);
    return NextResponse.json({ error: 'Failed to submit request.' }, { status: 500 });
  }
}

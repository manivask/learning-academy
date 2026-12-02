import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const request = await prisma.request.findUnique({
    where: { id: params.id },
    include: {
      replies: {
        where: session.user.role === 'ADMIN' ? undefined : { isDraft: false },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!request) {
    return NextResponse.json({ error: 'Request not found.' }, { status: 404 });
  }

  const isOwner =
    request.userId === session.user.id ||
    request.email.toLowerCase() === (session.user.email ?? '').toLowerCase();

  if (session.user.role !== 'ADMIN' && !isOwner) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return NextResponse.json({ request });
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const existing = await prisma.request.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: 'Request not found.' }, { status: 404 });
  }

  const isOwner =
    existing.userId === session.user.id ||
    existing.email.toLowerCase() === (session.user.email ?? '').toLowerCase();

  if (session.user.role !== 'ADMIN' && !isOwner) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const message = String(body.message ?? '').trim();
  if (!message) {
    return NextResponse.json({ error: 'Reply message cannot be empty.' }, { status: 400 });
  }

  const isAdmin = session.user.role === 'ADMIN';
  const [reply] = await prisma.$transaction([
    prisma.reply.create({
      data: {
        requestId: existing.id,
        senderType: isAdmin ? 'ADMIN' : 'USER',
        senderName: session.user.name || (isAdmin ? 'Admin' : 'Learner'),
        message,
        isDraft: false,
      },
    }),
    prisma.request.update({
      where: { id: existing.id },
      data: {
        status: isAdmin ? 'Replied' : 'New',
      },
    }),
  ]);

  return NextResponse.json({ reply }, { status: 201 });
}

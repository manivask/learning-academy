import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const approved = typeof body.approved === 'boolean' ? body.approved : undefined;
  const question = body.question ? String(body.question).trim() : undefined;
  const answer = body.answer ? String(body.answer).trim() : undefined;

  const updated = await prisma.faq.update({
    where: { id: params.id },
    data: {
      ...(approved !== undefined ? { approved } : {}),
      ...(question ? { question } : {}),
      ...(answer ? { answer } : {}),
    },
  });

  return NextResponse.json({ faq: updated });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await prisma.faq.delete({ where: { id: params.id } });
  return NextResponse.json({ deleted: true });
}

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';
import { REQUEST_STATUSES } from '@/lib/data';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const existing = await prisma.request.findUnique({
      where: { id: params.id },
      include: { replies: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Request not found.' }, { status: 404 });
    }

    const body = await req.json();
    const action = body.action as string | undefined;

    if (action === 'update_status') {
      const status = String(body.status ?? '');
      if (!(REQUEST_STATUSES as readonly string[]).includes(status)) {
        return NextResponse.json({ error: 'Invalid status value.' }, { status: 400 });
      }
      const updated = await prisma.request.update({
        where: { id: existing.id },
        data: { status },
      });
      return NextResponse.json({ request: updated });
    }

    if (action === 'approve_draft') {
      const replyId = String(body.replyId ?? '');
      const editedMessage = String(body.message ?? '').trim();
      if (!editedMessage) {
        return NextResponse.json({ error: 'Reply message cannot be empty.' }, { status: 400 });
      }

      if (replyId) {
        await prisma.reply.update({
          where: { id: replyId },
          data: {
            message: editedMessage,
            isDraft: false,
            senderName: 'Team GenAI Sprout',
          },
        });
      } else {
        await prisma.reply.create({
          data: {
            requestId: existing.id,
            senderType: 'ADMIN',
            senderName: `${session.user.name || 'Admin'} (Admin)`,
            message: editedMessage,
            isDraft: false,
          },
        });
      }

      await prisma.$transaction([
        prisma.request.update({
          where: { id: existing.id },
          data: { status: 'Replied' },
        }),
        prisma.agentLog.create({
          data: {
            requestId: existing.id,
            action: 'OVERRIDDEN_BY_ADMIN',
            details: `Admin approved/edited draft reply for ${existing.ticketId}`,
            confidence: existing.agentConfidence ?? 1.0,
          },
        }),
      ]);

      return NextResponse.json({ ok: true });
    }

    if (action === 'send_admin_reply' || action === 'edit_reply') {
      const replyId = body.replyId ? String(body.replyId) : null;
      const message = String(body.message ?? '').trim();
      const status = body.status ? String(body.status) : 'Replied';
      if (!message) {
        return NextResponse.json({ error: 'Reply message cannot be empty.' }, { status: 400 });
      }

      if (replyId && action === 'edit_reply') {
        await prisma.reply.update({
          where: { id: replyId },
          data: {
            message,
            isDraft: false,
            senderName: `${session.user.name || 'Admin'} (Edited)`,
          },
        });
      } else {
        await prisma.reply.create({
          data: {
            requestId: existing.id,
            senderType: 'ADMIN',
            senderName: `${session.user.name || 'Manivasagam'} (Admin)`,
            message,
            isDraft: false,
          },
        });
      }

      await prisma.$transaction([
        prisma.request.update({
          where: { id: existing.id },
          data: { status },
        }),
        prisma.agentLog.create({
          data: {
            requestId: existing.id,
            action: 'OVERRIDDEN_BY_ADMIN',
            details: `Admin ${action === 'edit_reply' ? 'edited reply' : 'sent direct reply'} on ${existing.ticketId}`,
            confidence: 1.0,
          },
        }),
      ]);

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Unknown admin action.' }, { status: 400 });
  } catch (err) {
    console.error('Admin request patch error:', err);
    return NextResponse.json({ error: 'Unable to update request.' }, { status: 500 });
  }
}

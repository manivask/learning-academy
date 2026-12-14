import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getEligibleNewsletterRecipients } from '@/lib/newsletter';
import {
  isNewsletterSchedulerPaused,
  newsletterSenderConfig,
  setNewsletterSchedulerPaused,
  validateNewsletterCards,
} from '@/lib/newsletter-scheduler';

/**
 * Admin-only newsletter controls (session must be ADMIN, same pattern as
 * /api/admin/settings). No unauthenticated access.
 *
 * GET    list issues + scheduler status (sender, paused, postal configured,
 *        eligible member count). Postal address value is never returned.
 * POST   create a DRAFT issue {issueNumber, issueDate, subject, preheader?,
 *        intro?, cards[5]}. Creating a draft never sends anything.
 * PATCH  {action: "approve"|"skip", issueId} or {action:"pause"|"resume"}.
 *        Approving is the send gate: the scheduler only sends approved
 *        issues, at 10:00 a.m. in each recipient's timezone on issueDate.
 *        Member sends additionally require NEWSLETTER_POSTAL_ADDRESS to be
 *        configured; the owner copy does not.
 */

async function requireAdmin() {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== 'ADMIN') return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const [issues, paused, eligible] = await Promise.all([
    prisma.newsletterIssue.findMany({
      orderBy: { issueNumber: 'desc' },
      take: 30,
      include: {
        _count: { select: { sends: true } },
      },
    }),
    isNewsletterSchedulerPaused(),
    getEligibleNewsletterRecipients(),
  ]);
  const config = newsletterSenderConfig();
  return NextResponse.json({
    scheduler: {
      paused,
      from: config.from,
      replyTo: config.replyTo,
      postalAddressConfigured: Boolean(config.postalAddress),
      memberSendsBlocked: config.postalAddress
        ? null
        : 'postal-address-missing (owner copy unaffected)',
      eligibleMemberRecipients: eligible.length,
    },
    issues: issues.map((issue) => ({
      id: issue.id,
      issueNumber: issue.issueNumber,
      issueDate: issue.issueDate.toISOString().slice(0, 10),
      subject: issue.subject,
      status: issue.status,
      approvedAt: issue.approvedAt,
      sends: issue._count.sends,
    })),
  });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  const issueNumber = Number(body.issueNumber);
  const issueDate = typeof body.issueDate === 'string' ? body.issueDate.slice(0, 10) : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  if (!Number.isInteger(issueNumber) || issueNumber < 1) {
    return NextResponse.json({ error: 'issueNumber must be a positive integer' }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issueDate) || Number.isNaN(Date.parse(issueDate))) {
    return NextResponse.json({ error: 'issueDate must be YYYY-MM-DD' }, { status: 400 });
  }
  if (!subject) {
    return NextResponse.json({ error: 'subject is required' }, { status: 400 });
  }
  let cards;
  try {
    cards = validateNewsletterCards(body.cards);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid cards' },
      { status: 400 }
    );
  }
  try {
    const issue = await prisma.newsletterIssue.create({
      data: {
        issueNumber,
        issueDate: new Date(`${issueDate}T00:00:00Z`),
        subject,
        preheader: typeof body.preheader === 'string' ? body.preheader : null,
        intro: typeof body.intro === 'string' ? body.intro : null,
        cards: cards as unknown as object,
        status: 'draft',
      },
    });
    return NextResponse.json(
      { id: issue.id, issueNumber: issue.issueNumber, status: issue.status },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: 'Could not create issue (issueNumber may already exist)' },
      { status: 409 }
    );
  }
}

export async function PATCH(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const action = body?.action;
  if (action === 'pause' || action === 'resume') {
    await setNewsletterSchedulerPaused(action === 'pause');
    return NextResponse.json({ paused: action === 'pause' });
  }
  if (action === 'approve' || action === 'skip') {
    const issueId = typeof body.issueId === 'string' ? body.issueId : '';
    if (!issueId) return NextResponse.json({ error: 'issueId required' }, { status: 400 });
    const issue = await prisma.newsletterIssue.findUnique({ where: { id: issueId } });
    if (!issue) return NextResponse.json({ error: 'Issue not found' }, { status: 404 });
    if (action === 'approve') {
      if (issue.status !== 'draft') {
        return NextResponse.json(
          { error: `Only a draft can be approved (current: ${issue.status})` },
          { status: 409 }
        );
      }
      try {
        validateNewsletterCards(issue.cards);
      } catch (err) {
        return NextResponse.json(
          { error: err instanceof Error ? err.message : 'Invalid cards' },
          { status: 400 }
        );
      }
      const updated = await prisma.newsletterIssue.update({
        where: { id: issueId },
        data: {
          status: 'approved',
          approvedAt: new Date(),
          approvedBy: session.user.email || session.user.id || 'admin',
        },
      });
      const config = newsletterSenderConfig();
      return NextResponse.json({
        id: updated.id,
        status: updated.status,
        note: config.postalAddress
          ? 'Approved. Scheduler sends at 10:00 a.m. recipient-local on the issue date.'
          : 'Approved. Owner copy will send at 10:00 a.m. ET; member sends stay blocked until NEWSLETTER_POSTAL_ADDRESS is configured.',
      });
    }
    const updated = await prisma.newsletterIssue.update({
      where: { id: issueId },
      data: { status: 'skipped' },
    });
    return NextResponse.json({ id: updated.id, status: updated.status });
  }
  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}

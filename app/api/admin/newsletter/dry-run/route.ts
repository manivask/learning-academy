import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  newsletterSenderConfig,
  renderNewsletterEmail,
  runNewsletterSchedulerTick,
} from '@/lib/newsletter-scheduler';

/**
 * Admin-only dry-run: planning + rendering only. No DB writes, no email.
 * POST {at?: ISO instant, issueId?: string}
 * Returns the tick report (eligible/due counts, timezone batches, blocked
 * reasons incl. member postal gate) and, when an issue is given or an
 * approved issue exists, the rendered HTML/text exactly as the owner copy
 * would look (footer omits postal line while unconfigured).
 */
export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));
  const at =
    typeof body?.at === 'string' && !Number.isNaN(Date.parse(body.at))
      ? new Date(body.at)
      : new Date();
  const report = await runNewsletterSchedulerTick({ now: at, dryRun: true });

  const issue =
    typeof body?.issueId === 'string' && body.issueId
      ? await prisma.newsletterIssue.findUnique({ where: { id: body.issueId } })
      : await prisma.newsletterIssue.findFirst({
          where: { status: { in: ['approved', 'sending', 'draft'] } },
          orderBy: { issueNumber: 'desc' },
        });

  let preview = null;
  if (issue) {
    const config = newsletterSenderConfig();
    const rendered = renderNewsletterEmail(
      issue,
      {
        unsubscribeUrl: `${config.baseUrl}/newsletter/unsubscribe?token=PREVIEW`,
        isOwnerCopy: true,
      },
      { postalAddress: config.postalAddress, baseUrl: config.baseUrl }
    );
    preview = {
      issueNumber: issue.issueNumber,
      issueDate: issue.issueDate.toISOString().slice(0, 10),
      status: issue.status,
      from: config.from,
      replyTo: config.replyTo,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
    };
  }

  return NextResponse.json({ report, preview });
}

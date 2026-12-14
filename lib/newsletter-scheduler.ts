import { prisma } from './prisma';
import { adminNotifyEmail } from './email';
import {
  DEFAULT_NEWSLETTER_TIMEZONE,
  getEligibleNewsletterRecipients,
  listUnsubscribeHeaders,
  newsletterUnsubscribeUrl,
  validateTimezone,
} from './newsletter';

/**
 * GenAI Sprout Daily scheduler + sender.
 *
 * Owner decisions (2026-12-11): sender is newsletter@genaisprout.com with
 * Reply-To hello@genaisprout.com (YES replies keep landing in the monitored
 * inbox); transactional mail stays on hello@. Footer postal address will be
 * a virtual mailbox; owner said 2026-12-11 to leave it for now and mention
 * nothing. So while NEWSLETTER_POSTAL_ADDRESS is empty the footer omits any
 * postal line entirely, the owner copy still sends, and member sends stay
 * fail-closed (commercial mail needs a postal address) with the reason
 * logged in dry-run/admin. Daily means 7 days/week; a day with no approved
 * issue sends nothing.
 *
 * Mechanism: in-process interval started from instrumentation.ts (same
 * pattern as the agent watcher; single container deployment), ticking every
 * 15 minutes. A member is due when their local time is in the 10:00 hour of
 * the issue date. Send rows are claimed (unique dedupe key) before any
 * Resend call, so restarts/retries can never double-send; ambiguous
 * failures are marked "uncertain" for review, never auto-resent.
 */

export const NEWSLETTER_SEND_HOUR = 10;
export const NEWSLETTER_DAILY_CAP = 90; // Resend free tier: 100/day; keep headroom.
const PAUSE_SETTING_KEY = 'newsletterSchedulerPaused';

export interface NewsletterCard {
  category: string;
  headline: string;
  paragraph: string;
  sourceName?: string;
  sourceUrl?: string;
  sourceDate?: string;
  tryLearn?: string;
  imageUrl?: string;
  imageAlt?: string;
  imageAttribution?: string;
}

export interface NewsletterIssueLike {
  id?: string;
  issueNumber: number;
  issueDate: Date | string;
  subject: string;
  preheader?: string | null;
  intro?: string | null;
  cards: unknown;
}

export function newsletterSenderConfig() {
  return {
    from:
      process.env.NEWSLETTER_FROM ||
      'GenAI Sprout Daily <newsletter@genaisprout.com>',
    replyTo: process.env.NEWSLETTER_REPLY_TO || 'hello@genaisprout.com',
    postalAddress: (process.env.NEWSLETTER_POSTAL_ADDRESS || '').trim(),
    baseUrl: (process.env.NEXTAUTH_URL || 'https://genaisprout.com').replace(/\/$/, ''),
  };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Validate/normalize the cards JSON for an issue. Exactly 5 cards. */
export function validateNewsletterCards(input: unknown): NewsletterCard[] {
  if (!Array.isArray(input) || input.length !== 5) {
    throw new Error('Newsletter issue must have exactly 5 cards.');
  }
  return input.map((raw, i) => {
    const card = raw as Record<string, unknown>;
    const str = (key: string) =>
      typeof card?.[key] === 'string' ? (card[key] as string).trim() : '';
    const category = str('category');
    const headline = str('headline');
    const paragraph = str('paragraph');
    if (!category || !headline || !paragraph) {
      throw new Error(`Card ${i + 1} needs category, headline, and paragraph.`);
    }
    const sourceUrl = str('sourceUrl');
    if (sourceUrl && !/^https:\/\//.test(sourceUrl)) {
      throw new Error(`Card ${i + 1} sourceUrl must be https.`);
    }
    const imageUrl = str('imageUrl');
    if (imageUrl && !/^https:\/\//.test(imageUrl)) {
      throw new Error(`Card ${i + 1} imageUrl must be https.`);
    }
    return {
      category,
      headline,
      paragraph,
      sourceName: str('sourceName') || undefined,
      sourceUrl: sourceUrl || undefined,
      sourceDate: str('sourceDate') || undefined,
      tryLearn: str('tryLearn') || undefined,
      imageUrl: imageUrl || undefined,
      imageAlt: str('imageAlt') || undefined,
      imageAttribution: str('imageAttribution') || undefined,
    };
  });
}

export function issueDateString(issueDate: Date | string): string {
  if (typeof issueDate === 'string') return issueDate.slice(0, 10);
  return issueDate.toISOString().slice(0, 10);
}

/** Local calendar date + hour/minute for an instant in an IANA timezone. */
export function localDateTimeParts(
  instant: Date,
  timezone: string
): { date: string; hour: number; minute: number } {
  const tz = validateTimezone(timezone);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value || '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    hour: Number(get('hour')) % 24,
    minute: Number(get('minute')),
  };
}

/** Due = recipient's local time is in the 10:00 hour of the issue date. */
export function isDueAt(instant: Date, timezone: string, issueDate: string): boolean {
  const local = localDateTimeParts(instant, timezone);
  return local.date === issueDate && local.hour === NEWSLETTER_SEND_HOUR;
}

export interface DueRecipient {
  id: string;
  name: string;
  email: string;
  timezone: string;
}

export function planDueRecipients<T extends DueRecipient>(
  recipients: T[],
  instant: Date,
  issueDate: string
): T[] {
  return recipients.filter((r) => isDueAt(instant, r.timezone, issueDate));
}

/** Render the approved Issue #001 card format: 600px table HTML + plain text. */
export function renderNewsletterEmail(
  issue: NewsletterIssueLike,
  recipient: { name?: string; unsubscribeUrl: string; isOwnerCopy?: boolean },
  opts: { postalAddress: string; baseUrl: string }
): { subject: string; html: string; text: string } {
  const cards = validateNewsletterCards(issue.cards);
  const dateStr = issueDateString(issue.issueDate);
  const prettyDate = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(`${dateStr}T12:00:00Z`));
  const intro =
    issue.intro?.trim() ||
    "Good morning, Sprout learner. Here are today's top 5 AI stories, in plain words — what happened, why it matters, and one small thing you can try or learn from each. Five minutes, five ideas. Let's grow.";
  // Owner direction: while no postal address is configured, omit the postal
  // line entirely — no placeholder text in rendered mail.
  const postal = opts.postalAddress.trim();
  const footerIdentity = postal
    ? `GenAI Sprout Learning Academy · ${postal}`
    : 'GenAI Sprout Learning Academy';
  const preferencesUrl = `${opts.baseUrl}/dashboard`;
  const whyLine = recipient.isOwnerCopy
    ? "Owner copy of GenAI Sprout Daily, sent to you at 10:00 a.m. America/New_York so you can check it and request changes."
    : "You're receiving GenAI Sprout Daily because you opted in at genaisprout.com. Sent daily at 10:00 a.m. your local time.";

  const cardHtml = cards
    .map((card, i) => {
      const image = card.imageUrl
        ? `<img src="${escapeHtml(card.imageUrl)}" alt="${escapeHtml(card.imageAlt || card.headline)}" width="100%" style="display:block;border-radius:8px;margin:8px 0;">${
            card.imageAttribution
              ? `<div style="font-size:12px;color:#666;">${escapeHtml(card.imageAttribution)}</div>`
              : ''
          }`
        : '';
      const source = card.sourceName
        ? `<p style="font-size:14px;color:#444;margin:8px 0 0;">Source: ${
            card.sourceUrl
              ? `<a href="${escapeHtml(card.sourceUrl)}" style="color:#15803d;">${escapeHtml(card.sourceName)}</a>`
              : escapeHtml(card.sourceName)
          }${card.sourceDate ? `, ${escapeHtml(card.sourceDate)}` : ''}</p>`
        : '';
      const tryLearn = card.tryLearn
        ? `<p style="font-size:14px;margin:6px 0 0;"><strong>Try/learn:</strong> ${escapeHtml(card.tryLearn)}</p>`
        : '';
      return `<tr><td style="padding:10px 20px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #d9e6d5;border-radius:12px;">
          <tr><td style="padding:16px;">
            <div style="font-size:12px;font-weight:bold;letter-spacing:1px;color:#15803d;">${i + 1} · ${escapeHtml(card.category.toUpperCase())}</div>
            <div style="font-size:20px;font-weight:bold;line-height:1.3;margin:6px 0;">${escapeHtml(card.headline)}</div>
            ${image}
            <p style="font-size:16px;line-height:1.55;margin:8px 0 0;">${escapeHtml(card.paragraph)}</p>
            ${source}${tryLearn}
          </td></tr>
        </table>
      </td></tr>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f7f2;">
${issue.preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(issue.preheader)}</div>` : ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7f2;">
 <tr><td align="center">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a;">
   <tr><td style="padding:24px 20px 8px;">
     <div style="font-size:22px;font-weight:bold;color:#14532d;">GenAI Sprout Daily</div>
     <div style="font-size:14px;color:#555;">${escapeHtml(prettyDate)} · Top 5 AI stories, in plain words</div>
   </td></tr>
   <tr><td style="padding:8px 20px;font-size:17px;line-height:1.55;">${escapeHtml(intro)}</td></tr>
   ${cardHtml}
   <tr><td style="padding:16px 20px;font-size:15px;line-height:1.55;">
     Questions or a topic you want explained simply? Reply to this email or ask at
     <a href="${escapeHtml(opts.baseUrl)}" style="color:#15803d;">genaisprout.com</a> — we read every request.
   </td></tr>
   <tr><td style="padding:20px;font-size:13px;color:#666;line-height:1.5;border-top:1px solid #d9e6d5;">
     ${escapeHtml(whyLine)}<br>
     <a href="${escapeHtml(preferencesUrl)}" style="color:#15803d;">Manage preferences</a> ·
     <a href="${escapeHtml(recipient.unsubscribeUrl)}" style="color:#15803d;">Unsubscribe</a> (one click, no login needed)<br>
     ${escapeHtml(footerIdentity)}
   </td></tr>
  </table>
 </td></tr>
</table>
</body></html>`;

  const cardText = cards
    .map((card, i) => {
      const lines = [
        `${i + 1}. ${card.category.toUpperCase()} — ${card.headline}`,
        card.paragraph,
      ];
      if (card.sourceName) {
        lines.push(
          `Source: ${card.sourceName}${card.sourceDate ? `, ${card.sourceDate}` : ''}${card.sourceUrl ? `\n${card.sourceUrl}` : ''}`
        );
      }
      if (card.tryLearn) lines.push(`Try/learn: ${card.tryLearn}`);
      return lines.join('\n');
    })
    .join('\n\n');

  const text = `GenAI Sprout Daily — ${prettyDate}
Top 5 AI stories, in plain words

${intro}

${cardText}

Questions? Reply to this email or ask at ${opts.baseUrl}

--
${whyLine}
Manage preferences: ${preferencesUrl}
Unsubscribe (one click, no login): ${recipient.unsubscribeUrl}
${footerIdentity}`;

  return { subject: issue.subject, html, text };
}

export async function isNewsletterSchedulerPaused(): Promise<boolean> {
  const setting = await prisma.appSetting.findUnique({
    where: { key: PAUSE_SETTING_KEY },
  });
  return setting?.value === 'true';
}

export async function setNewsletterSchedulerPaused(paused: boolean): Promise<void> {
  await prisma.appSetting.upsert({
    where: { key: PAUSE_SETTING_KEY },
    create: { key: PAUSE_SETTING_KEY, value: paused ? 'true' : 'false' },
    update: { value: paused ? 'true' : 'false' },
  });
}

export interface NewsletterSendResult {
  ok: boolean;
  resendEmailId?: string;
  /** definite = provider rejected (safe to review/retry manually);
      uncertain = may have been accepted; never auto-resend. */
  failureKind?: 'definite' | 'uncertain';
  error?: string;
}

export type NewsletterSendImpl = (payload: {
  from: string;
  replyTo: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  headers: Record<string, string>;
  idempotencyKey: string;
}) => Promise<NewsletterSendResult>;

async function sendViaResend(
  payload: Parameters<NewsletterSendImpl>[0]
): Promise<NewsletterSendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, failureKind: 'definite', error: 'RESEND_API_KEY not configured' };
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': payload.idempotencyKey,
      },
      body: JSON.stringify({
        from: payload.from,
        reply_to: payload.replyTo,
        to: [payload.to],
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
        headers: payload.headers,
      }),
      signal: AbortSignal.timeout(15000),
    });
    const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (res.ok && body.id) return { ok: true, resendEmailId: body.id };
    if (res.status >= 400 && res.status < 500 && res.status !== 429) {
      return {
        ok: false,
        failureKind: 'definite',
        error: `Resend ${res.status}: ${(body.message || '').slice(0, 200)}`,
      };
    }
    return {
      ok: false,
      failureKind: 'uncertain',
      error: `Resend ${res.status}: ${(body.message || '').slice(0, 200)}`,
    };
  } catch (err) {
    return {
      ok: false,
      failureKind: 'uncertain',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export interface SchedulerTickReport {
  at: string;
  dryRun: boolean;
  blocked?: 'paused' | 'resend-key-missing' | 'no-approved-issue';
  memberSendsBlocked?: 'postal-address-missing';
  issuesConsidered: number;
  eligibleRecipients: number;
  dueMembers: number;
  ownerDue: boolean;
  claimed: number;
  sent: number;
  failed: number;
  uncertain: number;
  skippedAlreadyClaimed: number;
  deferredByCap: number;
  timezoneBatches: Record<string, number>;
  notes: string[];
}

/**
 * One scheduler tick. Dry-run performs planning + rendering only: no DB
 * writes, no Resend calls. Real ticks are fail-closed: paused flag, missing
 * Resend key, or no approved issue send nothing. A missing postal address
 * blocks member sends only; the owner copy still sends.
 */
export async function runNewsletterSchedulerTick(
  opts: { now?: Date; dryRun?: boolean; sendImpl?: NewsletterSendImpl } = {}
): Promise<SchedulerTickReport> {
  const now = opts.now ?? new Date();
  const dryRun = Boolean(opts.dryRun);
  const config = newsletterSenderConfig();
  const report: SchedulerTickReport = {
    at: now.toISOString(),
    dryRun,
    issuesConsidered: 0,
    eligibleRecipients: 0,
    dueMembers: 0,
    ownerDue: false,
    claimed: 0,
    sent: 0,
    failed: 0,
    uncertain: 0,
    skippedAlreadyClaimed: 0,
    deferredByCap: 0,
    timezoneBatches: {},
    notes: [],
  };

  if (!dryRun && (await isNewsletterSchedulerPaused())) {
    report.blocked = 'paused';
    report.notes.push('Scheduler paused via admin flag; nothing sent.');
    console.log('[Newsletter] Tick skipped: paused.');
    return report;
  }

  const windowStart = new Date(now.getTime() - 48 * 3600 * 1000);
  const windowEnd = new Date(now.getTime() + 48 * 3600 * 1000);
  const issues = await prisma.newsletterIssue.findMany({
    where: {
      status: { in: ['approved', 'sending'] },
      issueDate: { gte: windowStart, lte: windowEnd },
    },
    orderBy: { issueNumber: 'asc' },
  });
  report.issuesConsidered = issues.length;
  if (issues.length === 0) {
    report.blocked = 'no-approved-issue';
    report.notes.push('No approved issue in window; nothing sent (fail-closed).');
    console.log('[Newsletter] Tick: no approved issue; nothing sent.');
    return report;
  }

  const eligible = await getEligibleNewsletterRecipients();
  report.eligibleRecipients = eligible.length;
  const owner = await prisma.user.findFirst({
    where: { role: 'ADMIN' },
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, email: true },
  });
  const ownerEmail = adminNotifyEmail() || owner?.email || '';

  // Daily cap awareness (UTC day, matching Resend's free-tier cap).
  const utcMidnight = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const sentToday = await prisma.newsletterSend.count({
    where: { status: 'sent', sentAt: { gte: utcMidnight } },
  });
  let capRemaining = Math.max(0, NEWSLETTER_DAILY_CAP - sentToday);

  if (!config.postalAddress) {
    report.memberSendsBlocked = 'postal-address-missing';
    report.notes.push(
      'NEWSLETTER_POSTAL_ADDRESS is empty: member sends are fail-closed until a postal address is configured; owner copy is not blocked.'
    );
  }
  if (!dryRun && !process.env.RESEND_API_KEY && !opts.sendImpl) {
    report.blocked = 'resend-key-missing';
    report.notes.push('RESEND_API_KEY missing; sends blocked (no rows claimed).');
  }

  for (const issue of issues) {
    const dateStr = issueDateString(issue.issueDate);
    const dueMembers = planDueRecipients(
      eligible.map((r) => ({ ...r, timezone: validateTimezone(r.timezone) })),
      now,
      dateStr
    );
    const ownerDue =
      Boolean(ownerEmail) && isDueAt(now, DEFAULT_NEWSLETTER_TIMEZONE, dateStr);
    report.dueMembers += dueMembers.length;
    report.ownerDue = report.ownerDue || ownerDue;
    for (const member of dueMembers) {
      report.timezoneBatches[member.timezone] =
        (report.timezoneBatches[member.timezone] || 0) + 1;
    }
    if (ownerDue) {
      report.timezoneBatches[DEFAULT_NEWSLETTER_TIMEZONE] =
        (report.timezoneBatches[DEFAULT_NEWSLETTER_TIMEZONE] || 0) + 1;
    }
    report.notes.push(
      `Issue #${issue.issueNumber} (${dateStr}): ${dueMembers.length} member(s) due, owner copy ${ownerDue ? 'due' : 'not due'} at ${now.toISOString()}.`
    );

    if (dryRun || report.blocked) continue;

    type Target = {
      userId: string | null;
      name: string;
      email: string;
      timezone: string;
      isOwnerCopy: boolean;
    };
    const targets: Target[] = [
      ...(ownerDue
        ? [
            {
              userId: owner?.id ?? null,
              name: owner?.name || 'Owner',
              email: ownerEmail,
              timezone: DEFAULT_NEWSLETTER_TIMEZONE,
              isOwnerCopy: true,
            },
          ]
        : []),
      ...dueMembers.map((m) => ({
        userId: m.id,
        name: m.name,
        email: m.email,
        timezone: m.timezone,
        isOwnerCopy: false,
      })),
    ];

    for (const target of targets) {
      if (!target.isOwnerCopy && !config.postalAddress) {
        // Fail-closed for members only; no row claimed, retry next tick
        // once a postal address is configured.
        continue;
      }
      if (capRemaining <= 0) {
        report.deferredByCap += 1;
        continue;
      }
      const dedupeKey = `${issue.id}:${target.userId ?? 'owner'}`;
      let sendRow;
      try {
        sendRow = await prisma.newsletterSend.create({
          data: {
            issueId: issue.id,
            userId: target.userId,
            isOwnerCopy: target.isOwnerCopy,
            recipientEmail: target.email,
            scheduledLocalDate: new Date(`${dateStr}T00:00:00Z`),
            timezone: target.timezone,
            status: 'queued',
            dedupeKey,
          },
        });
      } catch (err) {
        // Unique dedupe key: already claimed/sent in an earlier tick.
        report.skippedAlreadyClaimed += 1;
        continue;
      }
      report.claimed += 1;
      capRemaining -= 1;
      await prisma.newsletterSend.update({
        where: { id: sendRow.id },
        data: { status: 'sending', claimedAt: new Date() },
      });
      if (issue.status === 'approved') {
        await prisma.newsletterIssue.update({
          where: { id: issue.id },
          data: { status: 'sending' },
        });
        issue.status = 'sending';
      }
      const unsubscribeUrl = target.userId
        ? newsletterUnsubscribeUrl(target.userId, config.baseUrl)
        : `${config.baseUrl}/dashboard`;
      const rendered = renderNewsletterEmail(
        issue,
        { name: target.name, unsubscribeUrl, isOwnerCopy: target.isOwnerCopy },
        { postalAddress: config.postalAddress, baseUrl: config.baseUrl }
      );
      const headers = target.userId
        ? listUnsubscribeHeaders(target.userId, config.baseUrl)
        : {};
      const result = await (opts.sendImpl ?? sendViaResend)({
        from: config.from,
        replyTo: config.replyTo,
        to: target.email,
        subject: rendered.subject,
        html: rendered.html,
        text: rendered.text,
        headers,
        idempotencyKey: `newsletter-send-${sendRow.id}`,
      });
      if (result.ok) {
        await prisma.newsletterSend.update({
          where: { id: sendRow.id },
          data: {
            status: 'sent',
            sentAt: new Date(),
            resendEmailId: result.resendEmailId,
            error: null,
          },
        });
        report.sent += 1;
      } else if (result.failureKind === 'uncertain') {
        await prisma.newsletterSend.update({
          where: { id: sendRow.id },
          data: { status: 'uncertain', error: (result.error || '').slice(0, 500) },
        });
        report.uncertain += 1;
        console.error(
          `[Newsletter] UNCERTAIN send issue #${issue.issueNumber} row ${sendRow.id}: ${result.error} — marked for review, will not auto-resend.`
        );
      } else {
        await prisma.newsletterSend.update({
          where: { id: sendRow.id },
          data: { status: 'failed', error: (result.error || '').slice(0, 500) },
        });
        report.failed += 1;
        console.error(
          `[Newsletter] Failed send issue #${issue.issueNumber} row ${sendRow.id}: ${result.error}`
        );
      }
    }
    if (report.deferredByCap > 0) {
      report.notes.push(
        `Daily cap guard: deferred ${report.deferredByCap} send(s) to stay under ${NEWSLETTER_DAILY_CAP}/day (Resend free tier).`
      );
      console.log(
        `[Newsletter] Cap guard deferred ${report.deferredByCap} send(s) for issue #${issue.issueNumber}.`
      );
    }

    // Close out issues whose global send window has fully passed.
    if (
      !dryRun &&
      issue.status === 'sending' &&
      now.getTime() > new Date(`${dateStr}T00:00:00Z`).getTime() + 48 * 3600 * 1000
    ) {
      await prisma.newsletterIssue.update({
        where: { id: issue.id },
        data: { status: 'sent' },
      });
    }
  }

  console.log(
    `[Newsletter] Tick ${dryRun ? '(dry-run) ' : ''}issues=${report.issuesConsidered} eligible=${report.eligibleRecipients} due=${report.dueMembers} ownerDue=${report.ownerDue} sent=${report.sent} failed=${report.failed} uncertain=${report.uncertain}${report.blocked ? ` blocked=${report.blocked}` : ''}`
  );
  return report;
}

const globalForNewsletter = globalThis as unknown as {
  newsletterSchedulerStarted?: boolean;
  newsletterIntervalId?: ReturnType<typeof setInterval>;
};

export function startNewsletterScheduler() {
  if (process.env.NEWSLETTER_SCHEDULER_ENABLED === 'false') {
    console.log('[Newsletter] Scheduler disabled via NEWSLETTER_SCHEDULER_ENABLED=false.');
    return;
  }
  if (globalForNewsletter.newsletterSchedulerStarted) return;
  globalForNewsletter.newsletterSchedulerStarted = true;
  const intervalMs = Number(process.env.NEWSLETTER_SCHEDULER_INTERVAL_MS || 15 * 60 * 1000);
  const config = newsletterSenderConfig();
  console.log(
    `[Newsletter] Scheduler started (every ${Math.round(intervalMs / 1000)}s, sender ${config.from}, reply-to ${config.replyTo}, postal address ${config.postalAddress ? 'configured' : 'not set — member sends fail-closed, owner copy unaffected'}).`
  );
  const tick = () =>
    runNewsletterSchedulerTick().catch((err) =>
      console.error('[Newsletter] Scheduler tick error:', err)
    );
  // First tick shortly after boot (catches a 10:00 hour spanning a restart),
  // then on the regular interval.
  setTimeout(tick, 30 * 1000).unref?.();
  globalForNewsletter.newsletterIntervalId = setInterval(tick, intervalMs);
  globalForNewsletter.newsletterIntervalId.unref?.();
}

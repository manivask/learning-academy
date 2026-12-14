import { createHmac, timingSafeEqual } from 'node:crypto';
import { prisma } from './prisma';

/**
 * GenAI Sprout Daily newsletter helpers.
 *
 * Consent model: signup alone is NOT newsletter consent. A member receives
 * the daily newsletter only after an explicit opt-in (registration checkbox,
 * profile toggle, or a recorded YES reply), recorded with consent time and
 * source. Existing members default to NOT opted in.
 */

export const DEFAULT_NEWSLETTER_TIMEZONE = 'America/New_York';
export const NEWSLETTER_CHECKBOX_LABEL =
  'Email me the GenAI Sprout Daily — top 5 AI stories at 10:00 a.m. my time. Unsubscribe anytime.';

const TOKEN_PURPOSE = 'newsletter-unsubscribe';

/** Validate an IANA timezone name; fall back to America/New_York. */
export function validateTimezone(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) {
    return DEFAULT_NEWSLETTER_TIMEZONE;
  }
  const candidate = value.trim();
  try {
    // Throws RangeError for unknown timezone names.
    new Intl.DateTimeFormat('en-US', { timeZone: candidate });
    return candidate;
  } catch {
    return DEFAULT_NEWSLETTER_TIMEZONE;
  }
}

function signingSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('NEXTAUTH_SECRET must be configured with at least 32 characters.');
  }
  return secret;
}

/**
 * Signed, non-expiring unsubscribe token for a user. Unsubscribe links must
 * keep working long after an issue is sent, so there is no expiry; the HMAC
 * signature (keyed by the existing server secret) prevents forgery.
 */
export function signNewsletterToken(userId: string, secret: string = signingSecret()): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: userId, purpose: TOKEN_PURPOSE })
  ).toString('base64url');
  const signature = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

/** Returns the user id for a valid token, or null. */
export function verifyNewsletterToken(
  token: unknown,
  secret: string = signingSecret()
): string | null {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, signature] = token.split('.', 2);
  if (!payload || !signature) return null;
  const expected = createHmac('sha256', secret).update(payload).digest('base64url');
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: unknown;
      purpose?: unknown;
    };
    if (claims.purpose !== TOKEN_PURPOSE || typeof claims.sub !== 'string' || !claims.sub) {
      return null;
    }
    return claims.sub;
  } catch {
    return null;
  }
}

export function newsletterUnsubscribeUrl(userId: string, baseUrl: string): string {
  const base = baseUrl.replace(/\/$/, '');
  return `${base}/newsletter/unsubscribe?token=${encodeURIComponent(signNewsletterToken(userId))}`;
}

/**
 * RFC 8058 one-click unsubscribe headers for the sender. The POST target is
 * the API route (mail clients POST "List-Unsubscribe=One-Click" to it); the
 * footer link in the email body should point at newsletterUnsubscribeUrl().
 */
export function listUnsubscribeHeaders(
  userId: string,
  baseUrl: string
): Record<string, string> {
  const base = baseUrl.replace(/\/$/, '');
  const apiUrl = `${base}/api/newsletter/unsubscribe?token=${encodeURIComponent(
    signNewsletterToken(userId)
  )}`;
  return {
    'List-Unsubscribe': `<${apiUrl}>`,
    'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
  };
}

/** Record an explicit opt-in (registration checkbox, profile, or YES reply). */
export async function optInToNewsletter(
  userId: string,
  source: 'signup' | 'profile' | 'email-reply' | 'resubscribe',
  timezone?: unknown
) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      newsletterOptedIn: true,
      newsletterConsentAt: new Date(),
      newsletterConsentSource: source,
      newsletterUnsubscribedAt: null,
      ...(timezone !== undefined ? { timezone: validateTimezone(timezone) } : {}),
    },
    select: {
      id: true,
      email: true,
      timezone: true,
      newsletterOptedIn: true,
      newsletterConsentAt: true,
      newsletterConsentSource: true,
      newsletterUnsubscribedAt: true,
    },
  });
}

/** Immediate unsubscribe; does not affect transactional account email. */
export async function optOutOfNewsletter(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      newsletterOptedIn: false,
      newsletterUnsubscribedAt: new Date(),
    },
    select: {
      id: true,
      email: true,
      newsletterOptedIn: true,
      newsletterUnsubscribedAt: true,
    },
  });
}

/**
 * Members eligible for the daily newsletter send. The owner copy is tracked
 * and sent separately, so ADMIN accounts are excluded here, as are QA/test
 * accounts (@genaisprout.com addresses and isTest) and unverified members.
 */
export async function getEligibleNewsletterRecipients() {
  return prisma.user.findMany({
    where: {
      role: 'STUDENT',
      emailVerified: true,
      newsletterOptedIn: true,
      newsletterUnsubscribedAt: null,
      isTest: false,
      NOT: { email: { endsWith: '@genaisprout.com' } },
    },
    select: { id: true, name: true, email: true, timezone: true },
    orderBy: { createdAt: 'asc' },
  });
}

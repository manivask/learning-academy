import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { optOutOfNewsletter, verifyNewsletterToken } from '@/lib/newsletter';

/**
 * One-click unsubscribe (RFC 8058): mail clients POST here directly from the
 * List-Unsubscribe header. The human-facing footer link goes to
 * /newsletter/unsubscribe, which asks for a confirming click first (so mail
 * scanners prefetching links cannot unsubscribe anyone), then POSTs here.
 * No login required; the signed token is the authorization.
 */
export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    let token: string | null = url.searchParams.get('token');
    if (!token) {
      const body = await req.json().catch(() => null);
      token = typeof body?.token === 'string' ? body.token : null;
    }

    const userId = verifyNewsletterToken(token);
    if (!userId) {
      return NextResponse.json({ error: 'Invalid unsubscribe link.' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) {
      return NextResponse.json({ error: 'Invalid unsubscribe link.' }, { status: 400 });
    }

    await optOutOfNewsletter(userId);
    return NextResponse.json({ unsubscribed: true });
  } catch (err) {
    console.error('Newsletter unsubscribe error:', err);
    return NextResponse.json({ error: 'Unable to unsubscribe right now.' }, { status: 500 });
  }
}

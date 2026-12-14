import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { optInToNewsletter, verifyNewsletterToken } from '@/lib/newsletter';

/** Resubscribe from the unsubscribe confirmation page, using the same signed token. */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const userId = verifyNewsletterToken(body?.token);
    if (!userId) {
      return NextResponse.json({ error: 'Invalid link.' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) {
      return NextResponse.json({ error: 'Invalid link.' }, { status: 400 });
    }

    await optInToNewsletter(userId, 'resubscribe');
    return NextResponse.json({ subscribed: true });
  } catch (err) {
    console.error('Newsletter resubscribe error:', err);
    return NextResponse.json({ error: 'Unable to resubscribe right now.' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';
import { optInToNewsletter, optOutOfNewsletter, validateTimezone } from '@/lib/newsletter';

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      emailVerified: true,
      parentEmail: true,
      bio: true,
      timezone: true,
      newsletterOptedIn: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const action = body.action as string | undefined;

    if (action === 'newsletter_preferences') {
      const optedIn = body.newsletterOptedIn === true;
      const timezone = validateTimezone(body.timezone);
      if (optedIn) {
        await optInToNewsletter(session.user.id, 'profile', timezone);
      } else {
        await prisma.user.update({
          where: { id: session.user.id },
          data: { timezone },
        });
        await optOutOfNewsletter(session.user.id);
      }
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          emailVerified: true,
          parentEmail: true,
          bio: true,
          timezone: true,
          newsletterOptedIn: true,
        },
      });
      return NextResponse.json({ user });
    }

    if (action === 'resend_verification') {
      const token = crypto.randomBytes(24).toString('hex');
      const user = await prisma.user.update({
        where: { id: session.user.id },
        data: { verificationToken: token },
      });
      const verifyPath = `/verify-email?token=${token}`;
      console.log(
        `[Email Verification Log] From GenAI Sprout Learning Academy: resent verification link for ${user.email}: ${verifyPath}`
      );
      return NextResponse.json({ verificationUrl: verifyPath });
    }

    const name = String(body.name ?? '').trim();
    const bio = body.bio !== undefined ? String(body.bio).trim() : undefined;
    const parentEmail =
      body.parentEmail !== undefined ? String(body.parentEmail).trim().toLowerCase() || null : undefined;

    if (!name || name.length < 2) {
      return NextResponse.json({ error: 'Name must be at least 2 characters.' }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name,
        ...(bio !== undefined ? { bio } : {}),
        ...(parentEmail !== undefined ? { parentEmail } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        parentEmail: true,
        bio: true,
        timezone: true,
        newsletterOptedIn: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error('Profile update error:', err);
    return NextResponse.json({ error: 'Unable to update profile.' }, { status: 500 });
  }
}

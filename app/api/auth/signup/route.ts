import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { sendEmail, notifyAdmin } from '@/lib/email';
import { validateTimezone } from '@/lib/newsletter';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const parentEmail = body.parentEmail ? String(body.parentEmail).trim().toLowerCase() : null;
    // Newsletter consent is explicit opt-in only; anything but boolean true is no.
    const newsletterOptIn = body.newsletterOptIn === true;
    const timezone = validateTimezone(body.timezone);

    if (!name || name.length < 2) {
      return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please log in.' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(24).toString('hex');

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: 'STUDENT',
        emailVerified: false,
        verificationToken,
        parentEmail: parentEmail || null,
        timezone,
        newsletterOptedIn: newsletterOptIn,
        newsletterConsentAt: newsletterOptIn ? new Date() : null,
        newsletterConsentSource: newsletterOptIn ? 'signup' : null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        timezone: true,
        newsletterOptedIn: true,
      },
    });

    const verifyPath = `/verify-email?token=${verificationToken}`;
    const siteUrl = process.env.NEXTAUTH_URL || 'https://genaisprout.com';
    await sendEmail({
      to: email,
      subject: 'Verify your GenAI Sprout account',
      text: `Hi ${name},\n\nWelcome to GenAI Sprout Learning Academy. Please verify your email:\n${siteUrl}${verifyPath}\n\nLearn AI. Grow Like a Sprout.`,
    });
    await notifyAdmin(
      'New registration',
      `New user registered on genaisprout.com:\nName: ${name}\nEmail: ${email}\nTime: ${new Date().toISOString()}`
    );

    return NextResponse.json(
      {
        user,
        verificationUrl: verifyPath,
        message:
          'From GenAI Sprout Learning Academy: your account was created. Please verify your email using the verification link.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Signup error:', err);
    return NextResponse.json({ error: 'Unable to create account right now.' }, { status: 500 });
  }
}

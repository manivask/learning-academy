import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const token = String(body.token ?? '').trim();

    if (!token) {
      return NextResponse.json({ error: 'Verification token is required.' }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: { verificationToken: token },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or already used verification token.' },
        { status: 404 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        verificationToken: null,
      },
    });

    console.log(`[Email Verification Log] Verified email for ${user.email}`);
    return NextResponse.json({
      verified: true,
      email: user.email,
      message: 'From GenAI Sprout Learning Academy: your email was verified successfully.',
    });
  } catch (err) {
    console.error('Verify error:', err);
    return NextResponse.json({ error: 'Verification failed.' }, { status: 500 });
  }
}

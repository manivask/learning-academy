import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? '').trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Avoid account enumeration while keeping simulated dev clarity
      return NextResponse.json({
        message:
          'From GenAI Sprout Learning Academy: if an account matches that email, a password reset link has been generated.',
      });
    }

    const resetToken = crypto.randomBytes(24).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiry },
    });

    const resetPath = `/forgot-password?token=${resetToken}`;
    console.log(
      `[Password Reset Log] From GenAI Sprout Learning Academy: simulated reset email to ${email}: ${resetPath}`
    );

    return NextResponse.json({
      message:
        'From GenAI Sprout Learning Academy: a password reset link was generated (simulated email logged on server).',
      resetUrl: resetPath,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ error: 'Unable to process reset request.' }, { status: 500 });
  }
}

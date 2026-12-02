import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.user.id },
    include: { course: true },
    orderBy: { enrolledAt: 'desc' },
  });

  return NextResponse.json({ enrollments });
}

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Please log in to enroll.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const courseId = String(body.courseId ?? '').trim();
    if (!courseId) {
      return NextResponse.json({ error: 'courseId is required.' }, { status: 400 });
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    const existing = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId,
        },
      },
    });

    if (existing) {
      return NextResponse.json({ enrollment: existing, alreadyEnrolled: true });
    }

    const [enrollment] = await prisma.$transaction([
      prisma.enrollment.create({
        data: {
          userId: session.user.id,
          courseId,
          progress: 5,
        },
      }),
      prisma.course.update({
        where: { id: courseId },
        data: { studentsCount: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (err) {
    console.error('Enrollment error:', err);
    return NextResponse.json({ error: 'Could not enroll in course.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const enrollmentId = String(body.enrollmentId ?? '');
    const progress = Math.max(0, Math.min(100, Number(body.progress ?? 0)));

    const existing = await prisma.enrollment.findFirst({
      where: { id: enrollmentId, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Enrollment not found.' }, { status: 404 });
    }

    const updated = await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: { progress },
    });

    return NextResponse.json({ enrollment: updated });
  } catch (err) {
    console.error('Update progress error:', err);
    return NextResponse.json({ error: 'Could not update progress.' }, { status: 500 });
  }
}

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';
import { UserDashboardClient } from '@/components/UserDashboardClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'GenAI Sprout Learner Dashboard',
};

export default async function DashboardPage() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect('/login?callbackUrl=/dashboard');
  }

  const [user, enrollments, requests] = await Promise.all([
    prisma.user.findUnique({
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
    }),
    prisma.enrollment.findMany({
      where: { userId: session.user.id },
      include: {
        course: {
          select: {
            id: true,
            slug: true,
            title: true,
            category: true,
            level: true,
            duration: true,
            image: true,
            linkedApp: true,
          },
        },
      },
      orderBy: { enrolledAt: 'desc' },
    }),
    prisma.request.findMany({
      where: {
        OR: [{ userId: session.user.id }, { email: session.user.email ?? '' }],
      },
      include: {
        replies: {
          where: { isDraft: false },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  if (!user) {
    redirect('/login');
  }

  return (
    <UserDashboardClient
      initialProfile={user}
      initialEnrollments={enrollments.map((e) => ({
        id: e.id,
        progress: e.progress,
        enrolledAt: e.enrolledAt.toISOString(),
        course: e.course,
      }))}
      initialRequests={requests.map((r) => ({
        id: r.id,
        ticketId: r.ticketId,
        category: r.category,
        subject: r.subject,
        message: r.message,
        priority: r.priority,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
        replies: r.replies.map((rep) => ({
          id: rep.id,
          senderType: rep.senderType,
          senderName: rep.senderName,
          message: rep.message,
          createdAt: rep.createdAt.toISOString(),
        })),
      }))}
    />
  );
}

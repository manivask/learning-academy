import { redirect } from 'next/navigation';
import { getAuthSession } from '@/lib/auth';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'GenAI Sprout Admin Dashboard',
};

export default async function AdminPage() {
  const session = await getAuthSession();
  if (!session?.user) {
    redirect('/login?callbackUrl=/admin');
  }

  if (session.user.role !== 'ADMIN') {
    redirect('/dashboard');
  }

  return <AdminDashboardClient />;
}

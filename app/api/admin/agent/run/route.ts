import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { runAgentScan } from '@/lib/agent';

export async function POST() {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const result = await runAgentScan('MANUAL');
  return NextResponse.json(result);
}

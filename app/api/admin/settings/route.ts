import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { isAutoReplyEnabled, setAutoReplyEnabled } from '@/lib/agent';

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const autoReplyEnabled = await isAutoReplyEnabled();
  return NextResponse.json({ autoReplyEnabled });
}

export async function PATCH(req: Request) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const enabled = Boolean(body.autoReplyEnabled);
  await setAutoReplyEnabled(enabled);

  return NextResponse.json({ autoReplyEnabled: enabled });
}

import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { findDatabaseLab } from '@/lib/lab-registry';
import { signLabLaunchToken } from '@/lib/lab-launch-token';
import { getLabAvailability, parseLabConfiguration } from '@/lib/labs';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

function unavailableResponse() {
  return NextResponse.json(
    { error: 'Lab launch is temporarily unavailable.' },
    { status: 503, headers: NO_STORE_HEADERS },
  );
}

export async function GET(
  _request: Request,
  { params }: { params: { slug: string } },
) {
  const lab = findDatabaseLab(params.slug);
  if (!lab) {
    return NextResponse.json(
      { error: 'Lab not found.' },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  const session = await getAuthSession();
  if (!session?.user) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  const configuration = parseLabConfiguration(lab, process.env, process.env.NODE_ENV);
  if (
    !configuration.enabled ||
    !configuration.url ||
    !process.env.LAB_LAUNCH_SECRET ||
    process.env.LAB_LAUNCH_SECRET.length < 32
  ) {
    return unavailableResponse();
  }

  const availability = await getLabAvailability(lab);
  if (availability.status !== 'available') return unavailableResponse();

  const token = signLabLaunchToken(lab, {
    id: session.user.id,
    role: session.user.role,
  });
  const launchUrl = new URL('/auth/launch', configuration.url);
  launchUrl.searchParams.set('token', token);

  return NextResponse.json(
    { launchUrl: launchUrl.toString() },
    { headers: NO_STORE_HEADERS },
  );
}

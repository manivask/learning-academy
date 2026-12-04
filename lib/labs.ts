import type { DatabaseLab } from './lab-registry';
import { DATABASE_LABS } from './lab-registry';

export type LabAvailability =
  | { status: 'coming-soon' }
  | { status: 'unavailable' }
  | { status: 'available' };

export interface LabConfiguration {
  enabled: boolean;
  url: string | null;
}

export function parseLabConfiguration(
  lab: DatabaseLab,
  environment: Record<string, string | undefined>,
  nodeEnvironment: string | undefined,
): LabConfiguration {
  const enabled = environment[lab.env.enabled]?.trim().toLowerCase() === 'true';
  if (!enabled) return { enabled: false, url: null };

  const rawUrl = environment[lab.env.url]?.trim();
  if (!rawUrl) return { enabled: true, url: null };

  try {
    const url = new URL(rawUrl);
    const isLocalDevelopmentUrl =
      nodeEnvironment === 'development' &&
      url.protocol === 'http:' &&
      url.hostname === 'localhost';

    if (
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      (url.protocol !== 'https:' && !isLocalDevelopmentUrl)
    ) {
      return { enabled: true, url: null };
    }

    return { enabled: true, url: url.origin };
  } catch {
    return { enabled: true, url: null };
  }
}

export async function getLabAvailability(
  lab: DatabaseLab,
  environment: Record<string, string | undefined> = process.env,
  fetcher: typeof fetch = fetch,
  nodeEnvironment: string | undefined = process.env.NODE_ENV,
): Promise<LabAvailability> {
  const configuration = parseLabConfiguration(lab, environment, nodeEnvironment);
  if (!configuration.enabled) return { status: 'coming-soon' };
  if (!configuration.url) return { status: 'unavailable' };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const response = await fetcher(new URL('/api/health', configuration.url), {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      next: { revalidate: 45 },
    });
    return response.ok ? { status: 'available' } : { status: 'unavailable' };
  } catch {
    return { status: 'unavailable' };
  } finally {
    clearTimeout(timeout);
  }
}

export async function getAllLabAvailabilities(): Promise<Record<string, LabAvailability>> {
  const entries = await Promise.all(
    DATABASE_LABS.map(async (lab) => [
      lab.slug,
      await getLabAvailability(lab),
    ] as const),
  );
  return Object.fromEntries(entries);
}

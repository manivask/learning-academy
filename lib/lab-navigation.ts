import type { DatabaseLab } from './lab-registry';
import { LABS_INDEX_LINK } from './lab-registry';
import { safeInternalCallbackUrl } from './safe-redirect';

export function getLabDetailPath(lab: DatabaseLab): string {
  return `${LABS_INDEX_LINK.href}/${lab.slug}`;
}

export function getLabLoginPath(lab: DatabaseLab, destination: 'detail' | 'console'): string {
  const callbackUrl =
    destination === 'console'
      ? `${getLabDetailPath(lab)}/console`
      : getLabDetailPath(lab);
  return `/login?callbackUrl=${encodeURIComponent(safeInternalCallbackUrl(callbackUrl))}`;
}

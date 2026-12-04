import { createHmac, randomUUID } from 'node:crypto';
import type { DatabaseLab } from './lab-registry';

const TOKEN_ISSUER = 'genaisprout.com';
const TOKEN_LIFETIME_SECONDS = 300;
const MINIMUM_SECRET_LENGTH = 32;

export interface LabLaunchUser {
  id: string;
  role: 'STUDENT' | 'ADMIN';
}

interface LabLaunchClaims {
  iss: string;
  aud: string;
  sub: string;
  role: LabLaunchUser['role'];
  iat: number;
  exp: number;
  jti: string;
}

export function signLabLaunchToken(
  lab: DatabaseLab,
  user: LabLaunchUser,
  secret = process.env.LAB_LAUNCH_SECRET,
  issuedAt = Math.floor(Date.now() / 1000),
): string {
  if (!secret || secret.length < MINIMUM_SECRET_LENGTH) {
    throw new Error('LAB_LAUNCH_SECRET must be configured with at least 32 characters.');
  }

  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const claims: LabLaunchClaims = {
    iss: TOKEN_ISSUER,
    aud: `${lab.slug}-lab`,
    sub: user.id,
    role: user.role,
    iat: issuedAt,
    exp: issuedAt + TOKEN_LIFETIME_SECONDS,
    jti: randomUUID(),
  };
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const unsignedToken = `${header}.${payload}`;
  const signature = createHmac('sha256', secret).update(unsignedToken).digest('base64url');

  return `${unsignedToken}.${signature}`;
}

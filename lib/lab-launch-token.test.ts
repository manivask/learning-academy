import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { DATABASE_LABS } from './lab-registry';
import { signLabLaunchToken } from './lab-launch-token';

const TEST_SECRET = 'database-labs-test-secret-with-at-least-32-characters';
const ISSUED_AT = 1_800_000_000;

function decodeToken(token: string) {
  const [encodedHeader, encodedClaims, signature] = token.split('.');
  assert.ok(encodedHeader);
  assert.ok(encodedClaims);
  assert.ok(signature);
  return {
    header: JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8')) as Record<string, unknown>,
    claims: JSON.parse(Buffer.from(encodedClaims, 'base64url').toString('utf8')) as Record<string, unknown>,
    unsignedToken: `${encodedHeader}.${encodedClaims}`,
    signature,
  };
}

test('launch JWT contains the required HS256 header and session claims', () => {
  const user = { id: 'user-123', role: 'STUDENT' as const };
  const token = signLabLaunchToken(DATABASE_LABS[0], user, TEST_SECRET, ISSUED_AT);
  const decoded = decodeToken(token);

  assert.deepEqual(decoded.header, { alg: 'HS256', typ: 'JWT' });
  assert.equal(decoded.claims.iss, 'genaisprout.com');
  assert.equal(decoded.claims.aud, 'oracle-lab');
  assert.equal(decoded.claims.sub, user.id);
  assert.equal(decoded.claims.role, user.role);
  assert.equal(decoded.claims.iat, ISSUED_AT);
  assert.equal(decoded.claims.exp, ISSUED_AT + 300);
  assert.equal(typeof decoded.claims.jti, 'string');
  assert.match(decoded.claims.jti as string, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.ok(token.split('.').every((part) => !part.includes('=')));
});

test('launch JWT audience is specific to each lab', () => {
  const audiences = DATABASE_LABS.map((lab) => decodeToken(
    signLabLaunchToken(lab, { id: 'user-123', role: 'ADMIN' }, TEST_SECRET, ISSUED_AT),
  ).claims.aud);

  assert.deepEqual(audiences, ['oracle-lab', 'postgres-lab', 'mongodb-lab']);
});

test('each launch token gets a fresh token ID', () => {
  const first = decodeToken(
    signLabLaunchToken(DATABASE_LABS[0], { id: 'user-123', role: 'STUDENT' }, TEST_SECRET, ISSUED_AT),
  );
  const second = decodeToken(
    signLabLaunchToken(DATABASE_LABS[0], { id: 'user-123', role: 'STUDENT' }, TEST_SECRET, ISSUED_AT),
  );

  assert.notEqual(first.claims.jti, second.claims.jti);
});

test('launch JWT signature verifies with the configured secret only', () => {
  const token = signLabLaunchToken(
    DATABASE_LABS[1],
    { id: 'user-456', role: 'STUDENT' },
    TEST_SECRET,
    ISSUED_AT,
  );
  const decoded = decodeToken(token);
  const expectedSignature = createHmac('sha256', TEST_SECRET)
    .update(decoded.unsignedToken)
    .digest('base64url');
  const wrongSecretSignature = createHmac('sha256', `${TEST_SECRET}-wrong`)
    .update(decoded.unsignedToken)
    .digest('base64url');

  assert.equal(decoded.signature, expectedSignature);
  assert.notEqual(decoded.signature, wrongSecretSignature);
});

test('launch JWT issuance fails closed without a sufficiently long secret', () => {
  assert.throws(
    () => signLabLaunchToken(DATABASE_LABS[0], { id: 'user-123', role: 'STUDENT' }, undefined),
    /LAB_LAUNCH_SECRET/,
  );
  assert.throws(
    () => signLabLaunchToken(DATABASE_LABS[0], { id: 'user-123', role: 'STUDENT' }, 'too-short'),
    /LAB_LAUNCH_SECRET/,
  );
});

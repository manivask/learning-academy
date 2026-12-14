import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_NEWSLETTER_TIMEZONE,
  listUnsubscribeHeaders,
  signNewsletterToken,
  validateTimezone,
  verifyNewsletterToken,
} from './newsletter';

const TEST_SECRET = 'test-secret-that-is-at-least-32-characters-long';

test('validateTimezone accepts IANA names and falls back otherwise', () => {
  assert.equal(validateTimezone('Asia/Kolkata'), 'Asia/Kolkata');
  assert.equal(validateTimezone('America/Chicago'), 'America/Chicago');
  assert.equal(validateTimezone('Not/AZone'), DEFAULT_NEWSLETTER_TIMEZONE);
  assert.equal(validateTimezone(''), DEFAULT_NEWSLETTER_TIMEZONE);
  assert.equal(validateTimezone(undefined), DEFAULT_NEWSLETTER_TIMEZONE);
  assert.equal(validateTimezone(42), DEFAULT_NEWSLETTER_TIMEZONE);
});

test('unsubscribe token round-trips and rejects tampering', () => {
  const token = signNewsletterToken('user-123', TEST_SECRET);
  assert.equal(verifyNewsletterToken(token, TEST_SECRET), 'user-123');

  const [payload, signature] = token.split('.');
  const forgedPayload = Buffer.from(
    JSON.stringify({ sub: 'someone-else', purpose: 'newsletter-unsubscribe' })
  ).toString('base64url');
  assert.equal(verifyNewsletterToken(`${forgedPayload}.${signature}`, TEST_SECRET), null);
  assert.equal(verifyNewsletterToken(`${payload}.invalidsignature`, TEST_SECRET), null);
  assert.equal(verifyNewsletterToken(token, 'a-different-secret-that-is-long-enough'), null);
  assert.equal(verifyNewsletterToken('not-a-token', TEST_SECRET), null);
  assert.equal(verifyNewsletterToken(null, TEST_SECRET), null);
});

test('list-unsubscribe headers carry the one-click POST target', () => {
  process.env.NEXTAUTH_SECRET = TEST_SECRET;
  const headers = listUnsubscribeHeaders('user-123', 'https://genaisprout.com/');
  assert.match(headers['List-Unsubscribe'], /^<https:\/\/genaisprout\.com\/api\/newsletter\/unsubscribe\?token=.+>$/);
  assert.equal(headers['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click');
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { findDatabaseLab } from './lab-registry';
import { getLabAvailability, parseLabConfiguration } from './labs';
import { getLabLoginPath } from './lab-navigation';
import { safeInternalCallbackUrl } from './safe-redirect';

const oracle = findDatabaseLab('oracle');
assert.ok(oracle);

test('lab flags are off unless explicitly set to true', () => {
  assert.deepEqual(parseLabConfiguration(oracle, {}, 'development'), {
    enabled: false,
    url: null,
  });
  assert.equal(
    parseLabConfiguration(oracle, { ORACLE_LAB_ENABLED: ' TRUE ', ORACLE_LAB_URL: 'https://oracle.example' }, 'production').enabled,
    true,
  );
  assert.equal(
    parseLabConfiguration(oracle, { ORACLE_LAB_ENABLED: '1' }, 'development').enabled,
    false,
  );
});

test('invalid and non-HTTPS production URLs are unavailable', () => {
  assert.deepEqual(
    parseLabConfiguration(
      oracle,
      { ORACLE_LAB_ENABLED: 'true', ORACLE_LAB_URL: 'http://oracle.example' },
      'production',
    ),
    { enabled: true, url: null },
  );
  assert.deepEqual(
    parseLabConfiguration(
      oracle,
      { ORACLE_LAB_ENABLED: 'true', ORACLE_LAB_URL: 'not a URL' },
      'development',
    ),
    { enabled: true, url: null },
  );
  assert.equal(
    parseLabConfiguration(
      oracle,
      { ORACLE_LAB_ENABLED: 'true', ORACLE_LAB_URL: 'http://localhost:3000' },
      'development',
    ).url,
    'http://localhost:3000',
  );
});

test('a disabled lab is Coming Soon without making a health request', async () => {
  let fetchCalled = false;
  const availability = await getLabAvailability(oracle, {}, async () => {
    fetchCalled = true;
    return new Response(null, { status: 200 });
  }, 'development');

  assert.deepEqual(availability, { status: 'coming-soon' });
  assert.equal(fetchCalled, false);
});

test('failed health checks mark an enabled lab Temporarily Unavailable', async () => {
  const availability = await getLabAvailability(
    oracle,
    { ORACLE_LAB_ENABLED: 'true', ORACLE_LAB_URL: 'https://oracle.example' },
    async () => new Response(null, { status: 503 }),
    'production',
  );

  assert.deepEqual(availability, { status: 'unavailable' });
});

test('unknown lab slugs do not resolve', () => {
  assert.equal(findDatabaseLab('unknown'), undefined);
});

test('unauthenticated console access redirects to login with a safe internal callback', () => {
  assert.equal(
    getLabLoginPath(oracle, 'console'),
    '/login?callbackUrl=%2Flabs%2Foracle%2Fconsole',
  );
  assert.equal(safeInternalCallbackUrl('//outside.example/path'), '/dashboard');
  assert.equal(safeInternalCallbackUrl('https://outside.example/path'), '/dashboard');
});

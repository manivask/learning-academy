import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isDueAt,
  localDateTimeParts,
  newsletterSenderConfig,
  planDueRecipients,
  renderNewsletterEmail,
  validateNewsletterCards,
} from './newsletter-scheduler';

const CARDS = Array.from({ length: 5 }, (_, i) => ({
  category: 'Agents',
  headline: `Headline ${i + 1} <script>alert(1)</script>`,
  paragraph: `Paragraph ${i + 1} in plain words.`,
  sourceName: 'Example Source',
  sourceUrl: 'https://example.com/story',
  sourceDate: 'Dec 10, 2026',
  tryLearn: 'Try the related lab.',
}));

test('sender config defaults to newsletter@ with hello@ reply-to', () => {
  delete process.env.NEWSLETTER_FROM;
  delete process.env.NEWSLETTER_REPLY_TO;
  delete process.env.NEWSLETTER_POSTAL_ADDRESS;
  const config = newsletterSenderConfig();
  assert.equal(config.from, 'GenAI Sprout Daily <newsletter@genaisprout.com>');
  assert.equal(config.replyTo, 'hello@genaisprout.com');
  assert.equal(config.postalAddress, '');
});

test('validateNewsletterCards requires exactly 5 complete cards', () => {
  assert.equal(validateNewsletterCards(CARDS).length, 5);
  assert.throws(() => validateNewsletterCards(CARDS.slice(0, 4)), /exactly 5/);
  assert.throws(
    () => validateNewsletterCards([{ category: 'x' }, ...CARDS.slice(1)]),
    /headline/
  );
  assert.throws(
    () =>
      validateNewsletterCards([
        { ...CARDS[0], sourceUrl: 'http://insecure.example' },
        ...CARDS.slice(1),
      ]),
    /https/
  );
});

test('10:00 local batch: half-hour and 45-minute zones', () => {
  // Asia/Kolkata 10:00 IST = 04:30 UTC; due through 10:59 IST.
  assert.equal(isDueAt(new Date('2026-12-12T04:30:00Z'), 'Asia/Kolkata', '2026-12-12'), true);
  assert.equal(isDueAt(new Date('2026-12-12T05:29:00Z'), 'Asia/Kolkata', '2026-12-12'), true);
  assert.equal(isDueAt(new Date('2026-12-12T04:29:00Z'), 'Asia/Kolkata', '2026-12-12'), false);
  assert.equal(isDueAt(new Date('2026-12-12T05:30:00Z'), 'Asia/Kolkata', '2026-12-12'), false);
  // Asia/Kathmandu (+5:45) 10:00 = 04:15 UTC.
  assert.equal(isDueAt(new Date('2026-12-12T04:15:00Z'), 'Asia/Kathmandu', '2026-12-12'), true);
  // Wrong issue date never due.
  assert.equal(isDueAt(new Date('2026-12-12T04:30:00Z'), 'Asia/Kolkata', '2026-12-13'), false);
});

test('10:00 local batch across DST transitions (America/New_York)', () => {
  // Spring forward 2026-03-08: 10:00 EDT = 14:00 UTC.
  assert.equal(
    isDueAt(new Date('2026-03-08T14:00:00Z'), 'America/New_York', '2026-03-08'),
    true
  );
  assert.equal(
    isDueAt(new Date('2026-03-08T15:00:00Z'), 'America/New_York', '2026-03-08'),
    false
  );
  // Fall back 2026-11-01: 10:00 EST = 15:00 UTC.
  assert.equal(
    isDueAt(new Date('2026-11-01T15:00:00Z'), 'America/New_York', '2026-11-01'),
    true
  );
  assert.equal(
    isDueAt(new Date('2026-11-01T14:00:00Z'), 'America/New_York', '2026-11-01'),
    false
  );
  // Winter owner-copy hour: 10:00 EST = 15:00 UTC.
  assert.deepEqual(localDateTimeParts(new Date('2026-12-12T15:05:00Z'), 'America/New_York'), {
    date: '2026-12-12',
    hour: 10,
    minute: 5,
  });
});

test('planDueRecipients selects only the due timezone batch', () => {
  const recipients = [
    { id: '1', name: 'A', email: 'a@example.com', timezone: 'Asia/Kolkata' },
    { id: '2', name: 'B', email: 'b@example.com', timezone: 'America/New_York' },
    { id: '3', name: 'C', email: 'c@example.com', timezone: 'Not/AZone' },
  ];
  // 04:45 UTC = 10:15 IST, 23:45 previous day EST.
  const due = planDueRecipients(recipients, new Date('2026-12-12T04:45:00Z'), '2026-12-12');
  assert.deepEqual(
    due.map((r) => r.id),
    ['1']
  );
});

test('renderer: cards, footer postal, unsubscribe, escaping, plain text', () => {
  const rendered = renderNewsletterEmail(
    {
      issueNumber: 2,
      issueDate: '2026-12-12',
      subject: 'GenAI Sprout Daily #2',
      preheader: 'Five stories',
      cards: CARDS,
    },
    { name: 'Learner', unsubscribeUrl: 'https://genaisprout.com/newsletter/unsubscribe?token=abc' },
    { postalAddress: '123 Virtual Mailbox Way, Tampa, FL 33601', baseUrl: 'https://genaisprout.com' }
  );
  assert.equal(rendered.subject, 'GenAI Sprout Daily #2');
  assert.match(rendered.html, /max-width:600px/);
  assert.match(rendered.html, /1 · AGENTS/);
  assert.match(rendered.html, /123 Virtual Mailbox Way/);
  assert.match(rendered.html, /newsletter\/unsubscribe\?token=abc/);
  assert.match(rendered.html, /Manage preferences/);
  assert.match(rendered.html, /opted in at genaisprout\.com/);
  assert.doesNotMatch(rendered.html, /<script>alert/);
  assert.match(rendered.html, /&lt;script&gt;/);
  assert.match(rendered.text, /Unsubscribe \(one click, no login\): https:\/\/genaisprout\.com/);
  assert.match(rendered.text, /GenAI Sprout Learning Academy · 123 Virtual Mailbox Way/);
});

test('renderer without postal address omits the postal line entirely', () => {
  const rendered = renderNewsletterEmail(
    { issueNumber: 2, issueDate: '2026-12-12', subject: 'S', cards: CARDS },
    { unsubscribeUrl: 'https://genaisprout.com/newsletter/unsubscribe?token=abc' },
    { postalAddress: '', baseUrl: 'https://genaisprout.com' }
  );
  assert.doesNotMatch(rendered.html, /POSTAL|postal/i);
  assert.doesNotMatch(rendered.text, /POSTAL|postal/i);
  assert.match(rendered.html, /GenAI Sprout Learning Academy\s*<\/td>/);
  assert.match(rendered.text, /GenAI Sprout Learning Academy$/m);
});

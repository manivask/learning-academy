// Real email sending via Resend HTTP API. Fail-soft: email problems must
// never break signup/request flows. Without RESEND_API_KEY it logs only.
const RESEND_URL = 'https://api.resend.com/emails';

export function adminNotifyEmail(): string {
  return process.env.ADMIN_NOTIFICATION_EMAIL || 'manivask@gmail.com';
}

export async function sendEmail(opts: {
  to: string;
  subject: string;
  text: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'GenAI Sprout <hello@genaisprout.com>';
  if (!apiKey) {
    console.log(`[Email Log] (no RESEND_API_KEY) To ${opts.to}: ${opts.subject}`);
    return false;
  }
  try {
    const res = await fetch(RESEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [opts.to], subject: opts.subject, text: opts.text }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.error(`[Email] Resend failed ${res.status}: ${(await res.text()).slice(0, 300)}`);
      return false;
    }
    console.log(`[Email] Sent to ${opts.to}: ${opts.subject}`);
    return true;
  } catch (err) {
    console.error('[Email] Send error:', err);
    return false;
  }
}

export async function notifyAdmin(subject: string, text: string): Promise<void> {
  await sendEmail({ to: adminNotifyEmail(), subject: `[GenAI Sprout] ${subject}`, text });
}

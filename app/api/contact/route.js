// Server-side handler for the two Contact Form 7 forms that existed on WordPress
// (#3206 appointment request, #49 short appointment request).
// - Same fields and required rules as the original forms
// - Input validation, length limits, honeypot-free bot checks, per-IP rate limit
// - Optional Google reCAPTCHA v3 verification (RECAPTCHA_SECRET_KEY)
// - Delivery: FORM_WEBHOOK_URL (JSON POST, e.g. the practice's email/CRM relay).
//   Without it, or on any non-production deployment, the handler runs in SANDBOX
//   mode: it validates and answers like the real form but delivers and stores nothing.
// Form contents are never sent to analytics or advertising platforms.
import { NextResponse } from 'next/server';

const FORMS = {
  3206: {
    required: ['fullname', 'emailaddress', 'phonenum', 'appointmentdate', 'appointmenttime', 'location', 'reasonforvisit', 'hearabout'],
    optional: ['comments', 'consent'],
  },
  49: { required: ['fullname', 'emailaddress', 'phonenum'], optional: ['consent'] },
};
const MAX = { comments: 2000 };
const hits = new Map(); // best-effort per-instance rate limit
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  return list.length > LIMIT;
}

const reply = (status, body) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request) {
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return reply(429, { status: 'mail_failed', message: 'There was an error trying to send your message. Please try again later.' });

  let data;
  try {
    data = await request.json();
  } catch {
    return reply(400, { status: 'mail_failed' });
  }
  if (!data || typeof data !== 'object') return reply(400, { status: 'mail_failed' });
  const form = FORMS[Number(data._wpcf7)];
  if (!form) return reply(400, { status: 'mail_failed' });

  const clean = {};
  const invalid = [];
  for (const field of [...form.required, ...form.optional]) {
    const raw = typeof data[field] === 'string' ? data[field] : '';
    const v = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, MAX[field] || 400);
    clean[field] = v;
    if (form.required.includes(field) && !v) invalid.push({ field, message: 'Please fill out this field.' });
  }
  if (clean.emailaddress && !/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(clean.emailaddress)) {
    invalid.push({ field: 'emailaddress', message: 'Please enter an email address.' });
  }
  if (clean.phonenum && clean.phonenum.replace(/\D/g, '').length < 10) {
    invalid.push({ field: 'phonenum', message: 'Please fill out this field.' });
  }
  // Owner request: SMS consent and privacy/terms consent are both mandatory on every form.
  if (data.consent !== '1') {
    invalid.push({ field: 'consent', message: 'Please agree to receive text messages to continue.' });
  }
  if (data.privacy_consent !== '1') {
    invalid.push({ field: 'privacy_consent', message: 'Please accept the Privacy Policy and Terms of Use to continue.' });
  }
  clean.privacy_consent = data.privacy_consent === '1' ? 'yes' : 'no';
  if (invalid.length) {
    return reply(200, { status: 'validation_failed', message: 'One or more fields have an error. Please check and try again.', invalid_fields: invalid });
  }

  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (secret && data._wpcf7_recaptcha_response) {
    try {
      const r = await fetch('https://www.google.com/recaptcha/api/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ secret, response: String(data._wpcf7_recaptcha_response), remoteip: ip }),
      });
      const j = await r.json();
      if (!j.success || (typeof j.score === 'number' && j.score < 0.5)) return reply(200, { status: 'spam', message: 'There was an error trying to send your message. Please try again later.' });
    } catch {
      /* verification unavailable: fall through */
    }
  }

  const production = process.env.VERCEL_ENV === 'production' && process.env.FORM_DELIVERY_ENABLED === 'true';
  const webhook = process.env.FORM_WEBHOOK_URL;
  if (!production || !webhook) {
    // SANDBOX: nothing is delivered or stored. No personal data is logged.
    console.info(`[contact] sandbox submission accepted for form ${data._wpcf7}`); // eslint-disable-line no-console
    return reply(200, { status: 'mail_sent', message: 'Thank you for your message. It has been sent.', sandbox: true });
  }
  try {
    const r = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(process.env.FORM_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.FORM_WEBHOOK_TOKEN}` } : {}) },
      body: JSON.stringify({ form: Number(data._wpcf7), page: String(data._page || '').slice(0, 200), fields: clean, submittedAt: new Date().toISOString() }),
    });
    if (!r.ok) throw new Error(`webhook ${r.status}`);
  } catch {
    return reply(200, { status: 'mail_failed', message: 'There was an error trying to send your message. Please try again later.' });
  }
  return reply(200, { status: 'mail_sent', message: 'Thank you for your message. It has been sent.' });
}

export function GET() {
  return reply(405, { status: 'method_not_allowed' });
}

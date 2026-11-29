/**
 * VoltMind AI — lead intake endpoint (POST /api/lead)
 *
 * Receives every form on the site and forwards it to a Google Apps Script web
 * app (integrations/lead-email/Code.gs), which emails the lead to the inbox.
 *
 * Environment variables (Vercel → Settings → Environment Variables, set for
 * Production AND Preview):
 *   LEAD_RELAY_URL   the Apps Script web app URL (ends in /exec)
 *   LEAD_RELAY_KEY   shared secret; must match SHARED_KEY in the script
 *
 * If the relay is not configured or does not confirm delivery, this returns an
 * error and the visitor is told to email or call. It never reports success for
 * a lead that was not delivered.
 */

const FALLBACK_EMAIL = 'info@voltmindai.co';
const FALLBACK_PHONE = '(615) 549-7229';
const FALLBACK_MSG = `Please email ${FALLBACK_EMAIL} or call ${FALLBACK_PHONE}.`;

const FORM_TYPES = {
  contact: ['firstname', 'lastname', 'email', 'phone', 'company', 'industry', 'interest', 'budget', 'message'],
  'lead-magnet': ['name', 'email', 'company', 'employees'],
  newsletter: ['name', 'email'],
  assessment: ['email', 'score'],
};

const MAX_FIELD_LENGTH = 5000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RELAY_TIMEOUT_MS = 15000;

function clean(value) {
  if (typeof value === 'number') value = String(value);
  return typeof value === 'string' ? value.trim().slice(0, MAX_FIELD_LENGTH) : '';
}

async function sendToRelay(lead) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RELAY_TIMEOUT_MS);
  try {
    // Apps Script answers a POST with a 302 to googleusercontent.com; fetch
    // follows it and the final response carries the script's JSON.
    const res = await fetch(process.env.LEAD_RELAY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: process.env.LEAD_RELAY_KEY, lead }),
      signal: controller.signal,
    });
    const text = await res.text();
    let data = {};
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error(`Relay returned non-JSON (HTTP ${res.status}): ${text.slice(0, 200)}`);
    }
    if (!res.ok || data.ok !== true) {
      throw new Error(`Relay refused the lead (HTTP ${res.status}): ${data.error || 'no reason given'}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch (e) {
    return res.status(400).json({ success: false, error: 'Invalid request.' });
  }

  // Honeypot: real visitors never fill this hidden field; bots do.
  // Answer 200 so the bot thinks it worked and does not retry.
  if (clean(body.website)) {
    return res.status(200).json({ success: true });
  }

  const formType = clean(body.formType);
  if (!FORM_TYPES[formType]) {
    return res.status(400).json({ success: false, error: 'Unknown form type.' });
  }

  const email = clean(body.email);
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ success: false, error: 'A valid email address is required.' });
  }

  if (body.privacy !== true) {
    return res.status(400).json({ success: false, error: 'Consent is required to submit this form.' });
  }

  const lead = { formType, submittedAt: new Date().toISOString() };
  for (const field of FORM_TYPES[formType]) {
    lead[field] = clean(body[field]);
  }
  const page = clean(req.headers.referer);
  if (page) lead.page = page;

  if (!process.env.LEAD_RELAY_URL || !process.env.LEAD_RELAY_KEY) {
    console.error('[lead] LEAD_RELAY_URL / LEAD_RELAY_KEY not set; lead not delivered');
    return res.status(503).json({
      success: false,
      error: `Our form is temporarily unavailable. ${FALLBACK_MSG}`,
    });
  }

  try {
    await sendToRelay(lead);
  } catch (err) {
    console.error('[lead] delivery failed:', err.message);
    return res.status(502).json({
      success: false,
      error: `We could not submit your message. ${FALLBACK_MSG}`,
    });
  }

  return res.status(200).json({ success: true });
}

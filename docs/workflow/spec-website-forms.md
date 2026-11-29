---
status: in-progress
created: 2026-11-28
updated: 2026-11-28
---

# Spec: connect the website forms to a real inbox

## Problem

Every lead form on voltmindai.co shows a success message and then throws the submission away. The
handlers in `js/main.js` are `setTimeout` placeholders that only `console.log`. The `/api/contact`
and `/api/newsletter` endpoints they mention were never built. The footer Subscribe button does
nothing on 8 of 10 pages, and the "Get Roadmap" form on the AI assessment shows an `alert()` and
nothing else. No leads have ever arrived from the site.

A fix was half-built on 2026-07-17 but never committed: `api/lead.js`, a rewritten `js/main.js` and
form markup. It sent leads to Arc or Resend, and neither is configured (the Vercel project has no
environment variables). This spec ports the form parts of that work and changes the destination.

## Decision (Tony, 2026-11-28)

- **Destination:** a Google Apps Script web app in Tony's Workspace emails each lead to
  `info@voltmindai.co`. This is the same pattern as the phone-message relay in tony-va
  (`integrations/message-email/Code.gs`). No new accounts and no DNS changes.
- **No interim "honest mode" release.** Nothing ships until a real submission reaches the inbox.

## Design

- `api/lead.js` (Vercel function) validates the form, drops honeypot hits, and POSTs the lead plus a
  shared key to the Apps Script URL. Environment variables: `LEAD_RELAY_URL` and `LEAD_RELAY_KEY`,
  set for Production and Preview. If they're missing, it returns 503 and the form tells the visitor
  to email or call. It never reports success unless the relay confirmed `{ ok: true }`.
- `integrations/lead-email/Code.gs` (Apps Script): checks the key and emails the lead, with Reply-To
  set to the visitor's address.
- Forms covered: contact (`/contact`), lead magnet (home), newsletter (`/resources`), footer
  Subscribe (every page), and "Get Roadmap" (`/ai-readiness-assessment`).
- Ported from the July work: `api/lead.js` (destinations swapped), the form parts of `js/main.js`,
  the honeypot fields, and the message/honeypot CSS. **Not ported:** SEO meta and structured data
  (they still carry the wrong `info@voltmind.ai`), security headers in `vercel.json` (`"public": false`
  fails Vercel's schema), and the mobile header CSS.

## Acceptance criteria

1. Given the relay isn't configured, when any form is submitted, then the visitor sees "temporarily
   unavailable, email info@voltmindai.co or call (615) 549-7229" and never a success message.
2. Given the relay is configured, when each of the 5 forms is submitted on the preview, then an email
   arrives at info@voltmindai.co with the fields filled in and Reply-To set to the visitor's email.
3. Given the honeypot field is filled, then no email is sent and the response is 200.
4. Given an invalid email or missing consent, then the form shows an inline error. No `alert()`.
5. The honeypot field can't be seen on the page, and the contact form's consent label links to
   `/privacy`.
6. `POST /api/lead` on the preview returns JSON (503 before the relay is configured, 200 after), not
   404 or 500.

## Files

`api/lead.js` (new), `integrations/lead-email/Code.gs` (new), `js/main.js`, `js/ai-assessment.js`,
`css/styles.css`, `contact.html`, `index.html`, `resources.html`, plus the footer markup in every
page that has a footer. This is more than 5 files, but the HTML edits are mechanical footer fixes.

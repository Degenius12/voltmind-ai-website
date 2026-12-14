---
type: publish-check
status: go
deliverable: voltmindai.co production deploy of branch ux/scroll-cue-cta (2512316..eb4bc79)
sot: sources/business-contact.md
parent: null
created: 2026-11-30T23:31:59-06:00
---

=== Publish-Check Report ===
Deliverable: code-deploy, branch ux/scroll-cue-cta in voltmind-ai-website-release (commits db245f9, a994854, 7f8ea3a, eb4bc79 on top of live 2512316)
Audience: public
SoT: sources/business-contact.md
Parent spec: none
Run at: 2026-11-30T23:31:59-06:00

REVERSIBILITY
Bar: HIGH
Reach: public
Persistence: minutes (previous production deployment kept; rollback via promote/rollback)
Cost of error: client trust
Recovery: one-click revert, provided someone notices. Smoke-test the live URL right after deploy.
Follow-ups checked by the orchestrator: every new link resolves (booking URL, #roi, ai-readiness-assessment.html); rollback target p4mrean41 (current production) is listed as Ready.

TRUTH AUDIT (12 facts checked)
MATCH (10): business name, location, email, phone (formatting variants only), hours (CTA line, footer, contact page, JSON-LD), positioning, website, privacy URL, SMS terms URL, booking link.
Forbidden address info@voltmind.ai: 0 occurrences.
MISMATCH (0)
MISSING (1, intentional): legal name, which the SoT says is not shown on the site.
UNVERIFIABLE (2, low risk):
- JSON-LD "slogan": "The Intelligence Behind Your Growth" (brand tagline from BRAND-GUIDELINES.md, not in SoT)
- JSON-LD "areaServed": "US", "contactType": "sales"
Truth audit: 0 mismatches, 2 unverifiable.

ACCEPTANCE CRITERIA
Skipped: no parent spec in docs/workflow/.

BRAND AUDIT (guidelines v3.0 incl. Electric Wash rule of 2026-11-30)
LOGO: PASS. Header/footer SVGs byte-identical to the Hub masters.
COLORS: PASS. #2563EB, #1D4ED8, #EBF1FE, #475569, #CBD5E1, #0F172A; dark-surface tints from existing tokens; no new primaries.
TYPOGRAPHY: PASS. Inter stack unchanged, weights 500/600/700.
VOICE: PASS.
Advisory: the cue pulse and blur are a judgement call against "avoid trendy effects"; the footer Subscribe uses the site's dark-surface outline variant, not the light-background Secondary spec.
Brand audit: 0 fails, 0 unverifiable.

VERDICT: GO
Accepted knowingly: the 2 unverifiable JSON-LD items above (unchanged from the current live site).

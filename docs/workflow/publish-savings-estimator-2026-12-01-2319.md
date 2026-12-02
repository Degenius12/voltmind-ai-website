---
type: publish-check
status: go
deliverable: https://www.voltmindai.co (commit 053f668, branch feat/savings-estimator-v2)
sot: sources/business-contact.md
parent: null
created: 2026-12-01
---
# Publish-Check Report: savings estimator v2

Audience: public. No parent spec, so acceptance-criteria review skipped.

REVERSIBILITY: Bar HIGH. Public, minutes to retract, one-command alias rollback to 87e8fbf.

TRUTH AUDIT (11 facts): 10 MATCH, 0 MISMATCH. Unverifiable: "free call" offer (already live before this change), "nothing is stored on our side" (verified: no fetch/XHR/beacon/storage/analytics in js/estimator.js or js/estimate-core.js), "free, no sign-up" (true as built), contact FAQ "any size" (pre-existing).
Latent, not served: local-seo.html footer hours are stale, but the page is 301-redirected.

BRAND AUDIT: 0 fails. Logo, Inter, palette tokens (incl. Electric Wash) pass. Note: dark-surface tints #9DB9F6, #34B58A, #F08A8A, #3A4763 are not in the guidelines.

VERDICT: GO

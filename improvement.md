# Open Findings

Only unresolved bugs, technical debt and risks belong here. Remove findings when fixed; this is not a changelog.

## IMP-001 — Multilingual quality is unproven
- **Severity:** High
- **Where:** Planned NLP/model pipeline
- **Finding:** A model's advertised language coverage does not establish rewriting quality for each language, dialect or script. Afghanistan Dari (`prs-AF`) must be evaluated independently; Iranian Persian/Farsi performance is not a valid substitute.
- **Fix idea:** Apply `docs/EVALUATION_PROTOCOL.md`: per-language human-reviewed benchmark, source provenance and qualified Afghanistan Dari reviewers before enabling a language in production.
- **Status:** Open

## IMP-002 — Meaning drift during rewriting
- **Severity:** High
- **Where:** Candidate generation and evaluation
- **Finding:** Paraphrasing and translation can change named entities, numbers, dates, negation, quotations, modality or technical meaning.
- **Fix idea:** Protect critical spans, run factual/semantic checks, preserve source/output diffs, and reject low-confidence candidates.
- **Status:** Open

## IMP-003 — Model and dataset licensing/provenance
- **Severity:** High
- **Where:** Research and training pipeline
- **Finding:** Open-source code does not automatically grant rights to model weights or training data; language coverage and commercial terms vary.
- **Fix idea:** Maintain a model/data registry with SPDX license, model card, source, terms, language coverage and approval before adoption.
- **Status:** Open

## IMP-004 — Detector scores are unreliable product targets
- **Severity:** High
- **Where:** Product positioning and evaluation
- **Finding:** AI-text detectors are probabilistic and can produce false positives/negatives. Optimizing to evade them can harm quality and invite misuse.
- **Fix idea:** Optimize for clarity, fluency, author intent and preservation. Explain uncertainty and never guarantee detector outcomes.
- **Status:** Open

## IMP-005 — User text privacy and retention policy not implemented
- **Severity:** High
- **Where:** Future API, logs and persistence
- **Finding:** Drafts may contain sensitive or unpublished information.
- **Fix idea:** Avoid logging raw text, minimize retention, document deletion, and require explicit opt-in before any training use.
- **Status:** Open

## IMP-006 — Live auth/persistence/upload flows need a browser smoke test
- **Severity:** Medium
- **Where:** T-06 Neon integration, deployed at https://behuman-web.onrender.com
- **Finding:** The web app is deployed with the schema migration applied and `DATABASE_URL`, `NEON_AUTH_*` and `AWS_*` configured; the Render origin is a Neon Auth trusted origin. The end-to-end flows (sign-up, sign-in, session restoration, user-scoped drafts, private uploads) have not yet been exercised through the browser.
- **Fix idea:** Manually smoke-test sign-up → save document → upload file, and confirm rows land in `public.documents` / `public.user_files` and objects in the `behuman-user-files` bucket.
- **Status:** Open

- **Production SMTP gate:** Email verification is off and a shared Neon Auth email sender is in use. Configure a production SMTP provider and enable verification before a real public launch.

## IMP-007 — Rewrite baseline coverage is very narrow
- **Severity:** Medium
- **Where:** services/api rewrite baseline, exposed in the web funnel (T-09)
- **Finding:** The web app is now wired to the API (server-side via `BEHUMAN_API_URL`), but the deterministic rewrite baseline has only a few English phrase rules and returns most inputs unchanged. A visitor's first impression of "Humanize" will often be "no change", which undersells the product.
- **Fix idea:** Expand reviewed English rules and, after T-05/T-07, introduce a provider-neutral model-backed rewrite path with preservation gates. Keep the honest "kept original" note when no safe change is found.
- **Status:** Open

## IMP-008 — Existing Next.js frontend cannot be deployed directly to GitHub Pages
- **Severity:** High
- **Where:** `apps/web/src/app/page.tsx`, `apps/web/src/app/actions.ts`, `apps/web/src/lib/auth/server.ts`, `apps/web/src/lib/db.ts`, `apps/web/app/api`
- **Finding:** The current frontend depends on an async Next.js server component, Server Actions, server-side Neon Auth/session handling, direct Postgres access and server-side file operations. GitHub Pages only serves static assets; enabling static export or adding a Pages workflow alone would break sign-in, saved documents, uploads and the server-side NLP proxy.
- **Fix idea:** Move trusted server behavior to a Render-hosted application backend, migrate the UI to a static React/TypeScript SPA, and make the browser use typed HTTPS APIs. Keep Neon credentials and private storage access exclusively on the backend. Preserve the existing Render web deployment until the replacement passes end-to-end tests.
- **Status:** Resolved in the migration architecture and implementation (PRs #16–#19); legacy Next.js app retained for rollback.

## IMP-009 — Browser authentication across GitHub Pages and Render needs explicit origin design
- **Severity:** High
- **Where:** Proposed GitHub Pages frontend and Render application backend
- **Finding:** Browser requests from a Pages origin to a Render API are cross-origin. Cookie-based sessions may be blocked or behave differently depending on the final custom domains, cookie `SameSite`/ `Secure` attributes, CORS credential settings and browser privacy controls. A wildcard CORS policy is not safe for credentialed requests.
- **Fix idea:** Decide the final frontend and API hostnames before implementation. Prefer an API hostname under the same registrable domain as the Pages custom domain where possible. Allow only the exact production and approved preview origins, enable credentials only where required, add CSRF protection, and verify sign-in/session refresh/logout in supported browsers.
- **Status:** Partially addressed in T-11: static frontend uses bearer-token API requests and exact-origin CORS; live browser/origin validation remains open.


## IMP-010 — Browser-to-application API security contract needs implementation
- **Severity:** High
- **Where:** Proposed static frontend and Render application API
- **Finding:** Moving the current server actions to a separate Render service changes the trust boundary. The browser must not be trusted to provide a user ID, document ownership, storage object key or file metadata. The current Next.js implementation obtains the session server-side; that behavior must be replaced with server-side verification of Neon Managed Auth bearer JWTs.
- **Fix idea:** Implement the contract in `docs/APP_API_CONTRACT.md`: use the official Neon browser SDK, validate JWT signatures against the matching Neon Auth JWKS and issuer, derive user identity only from verified claims, enforce owner-scoped SQL/object access, exact-origin CORS and server-side rate limits. Add adversarial cross-user tests before cutover.
- **Status:** Implemented in code in PRs #17–#19; additional adversarial/integration coverage tracked in IMP-011.

## IMP-011 — Application API needs adversarial and integration test coverage
- **Severity:** High
- **Where:** `services/app-api`
- **Finding:** The first Render API implementation has route-level authentication and ownership predicates, but CI currently only typechecks and builds it. JWT edge cases, cross-user access, CORS rejection, upload rollback, file deletion consistency, rate-limit behavior and NLP failure modes are not yet covered by automated integration tests.
- **Fix idea:** Add isolated route tests with mocked Neon, JWKS and S3 dependencies; verify invalid/expired/wrong-issuer tokens and cross-user resource IDs; test multipart limits and compensating cleanup; run browser auth and file-flow smoke tests before cutover.
- **Status:** Open · T-11b

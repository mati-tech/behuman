# Application API Contract — T-11a

**Status:** Approved implementation baseline (T-11a merged via PR #17; initial API implementation merged via PR #18). Security/integration verification remains in progress.
**Owner:** mati-tech
**Related task:** T-11 — GitHub Pages static frontend and Render application backend.

This contract separates the static browser application, Neon Managed Auth and the trusted application API. It is the implementation target for the Render application backend. It does not change the existing production service.

## 1. Trust boundaries

- The static frontend is untrusted browser code. It may contain only public configuration: the Render API origin and the Neon Auth public base URL.
- Neon Managed Auth remains the identity provider. The Vite frontend uses the supported `@neon/auth` React adapter and talks to the configured Neon Auth endpoint.
- For protected application API calls, the browser obtains a short-lived access token using the Neon Auth client `authClient.token()` and sends it as `Authorization: Bearer <token>`.
- The Render application API verifies the token signature against the configured Neon Auth JWKS, verifies issuer and expiry, and derives the user ID only from verified claims. Never accept a caller-supplied `user_id`.
- Render alone holds Postgres and Object Storage credentials. All SQL queries and object keys are scoped to the verified user ID.
- The application API calls the existing FastAPI NLP service server-to-server. The browser does not need direct access to the NLP service.
- Because protected calls use bearer tokens rather than ambient cross-origin cookies, CSRF is not the primary request-authentication control. Keep exact-origin CORS, reject unexpected content types, and never enable wildcard credentialed CORS. Protect browser token handling against XSS.

## 2. Authentication lifecycle

The browser uses Neon Managed Auth's official React adapter:

```ts
import { createAuthClient } from "@neon/auth";
import { BetterAuthReactAdapter } from "@neon/auth/react/adapters";

export const authClient = createAuthClient(import.meta.env.VITE_NEON_AUTH_URL, {
  adapter: BetterAuthReactAdapter(),
});
```

Supported UI methods include `signUp.email`, `signIn.email`, `signOut`, `getSession` and `token`. Do not reimplement the Managed Auth protocol or use a bare Better Auth client in place of Neon's wrapper.

- Sign-up/sign-in/out and session restoration are handled by Neon Auth.
- After sign-in, call `authClient.token()` and pass the returned token to the Render API.
- If the API returns 401, refresh the token once and retry only idempotent requests; otherwise return the user to sign-in.
- The API must validate tokens on every protected request. A frontend route guard is UX only, not authorization.
- Add the final Pages origin and local development origin to the Neon Auth trusted-domain allowlist through an owner-approved configuration change before browser testing. Do not change hosted trusted domains as part of this contract-only task.

## 3. Base URL and common rules

- Base path: `/v1`
- JSON request/response encoding: UTF-8.
- Browser origin: exact configured origin(s), not `*`.
- Request ID: accept or generate `X-Request-ID`; return it in the response. Do not log request bodies or raw draft text.
- Text size: max 20,000 characters for humanize requests and 100,000 characters for saved documents.
- Language codes: `en`, `zh`, `hi`, `es`, `ar`, `fr`, `bn`, `pt`, `id`, `ur`, `prs-AF`.
- Rewrite styles: `neutral`, `clear`, `concise`, `formal`, `friendly`.

## 4. Endpoints

### Operations

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Liveness response; no secrets or infrastructure details. |

### Humanize / analysis

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/v1/humanize` | Public, rate-limited | Validate input, call FastAPI rewrite and analysis endpoints, return the existing UI result shape. |

Request:

```json
{ "text": "Draft text", "language": "en", "style": "clear" }
```

Response:

```json
{
  "ok": true,
  "originalText": "Draft text",
  "rewrittenText": "Draft text",
  "changed": false,
  "status": "unchanged",
  "language": "en",
  "style": "clear",
  "notes": ["No safe change was found; the original was kept."],
  "analysis": {
    "wordCount": 2,
    "sentenceCount": 1,
    "languageLabel": "English",
    "languageNote": "",
    "needsReview": false
  }
}
```

The public endpoint must enforce per-IP and global rate limits server-side. The existing one-free-try localStorage gate is only a UX mechanism. Never log the submitted text.

### Current user

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/v1/me` | Bearer | Return the verified user ID and safe profile fields only. |

### Documents

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/v1/documents` | Bearer | List the caller's latest 50 documents. |
| POST | `/v1/documents` | Bearer | Create a document. |
| GET | `/v1/documents/{id}` | Bearer | Read one owned document. |
| PATCH | `/v1/documents/{id}` | Bearer | Update title/content/language for an owned document. |
| DELETE | `/v1/documents/{id}` | Bearer | Delete an owned document. |

Create/update request:

```json
{ "title": "Untitled draft", "content": "Draft text", "language": "en" }
```

- Title is trimmed and limited to 120 characters.
- Content is limited to 100,000 characters.
- IDs must be valid UUIDs.
- Every SQL statement includes the verified user ID in its ownership predicate.
- Return 404 for a missing or non-owned document; do not reveal whether another user's ID exists.
- Sort list results by `updated_at DESC`, maximum 50 records.

### Private files

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/v1/files` | Bearer | List metadata for the caller's files. |
| POST | `/v1/files` | Bearer | Upload one file (multipart field `file`). |
| GET | `/v1/files/{id}/download` | Bearer | Authorize and stream or issue a short-lived download URL. |
| DELETE | `/v1/files/{id}` | Bearer | Delete an owned object and metadata. |

- Maximum file size: 10 MiB.
- Store objects under a server-generated key prefixed by the verified user ID. Never accept a raw object key from the browser.
- Treat original filename and MIME type as untrusted metadata. Sanitize display names, validate size and allowed types, and do not trust browser-provided content type as proof of file safety.
- Upload object first, insert metadata second; if metadata insertion fails, delete the newly uploaded object.
- Downloads and deletes require an ownership check against `public.user_files`.
- Do not expose bucket credentials or permanent object URLs to the browser.

## 5. Error shape

All application API errors use:

```json
{ "error": { "code": "unauthorized", "message": "Please sign in again.", "requestId": "..." } }
```

Expected statuses:
- 400 invalid input
- 401 missing, invalid or expired token
- 404 resource not found or not owned by caller
- 413 request/file too large
- 415 unsupported content type
- 429 rate limited
- 502 upstream NLP service unavailable
- 500 unexpected server error (generic message only)

Never include stack traces, SQL, tokens, object keys or secret values in responses.

## 6. Environment variables

Render application API (server-only):
- `DATABASE_URL`
- `NEON_AUTH_ISSUER` — exact issuer value documented by the configured Neon Auth branch.
- `NEON_AUTH_JWKS_URL` — JWKS endpoint for that same branch.
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_ENDPOINT_URL_S3`
- `AWS_REGION`
- `BEHUMAN_FILES_BUCKET` (defaults to `behuman-user-files`)
- `BEHUMAN_NLP_API_URL` (defaults to the current FastAPI Render service)
- `BEHUMAN_CORS_ORIGINS` — comma-separated exact browser origins.
- `PORT` — supplied by Render.

Static frontend (public build-time configuration only):
- `VITE_API_BASE_URL`
- `VITE_NEON_AUTH_URL`
- `VITE_BASE_PATH` (default `/behuman/` for the repository's GitHub Pages project URL; use `/` when a custom domain is configured).

Do not put `DATABASE_URL`, JWKS signing secrets, AWS credentials or any private key in Vite variables.

## 7. Data model compatibility

Reuse the existing `public.documents` and `public.user_files` tables. This migration does not require a schema migration. The existing columns are sufficient for the initial contract:
- `documents(id, user_id, title, content, language, created_at, updated_at)`
- `user_files(id, user_id, object_key, file_name, content_type, size_bytes, created_at)`

If later implementation requires schema changes, add a new versioned SQL migration and request separate owner approval before applying it to hosted Neon.

## 8. Required tests before cutover

- Reject missing, malformed, expired and wrong-issuer tokens.
- Reject untrusted browser origins; allow only configured exact origins.
- A user cannot read, update, download or delete another user's document/file, even with a guessed UUID.
- Document limits and language validation are enforced server-side.
- Upload limits, object-key generation, metadata rollback and file ownership are tested.
- Public humanize endpoint rate limits work without logging text.
- NLP timeout, upstream 5xx and malformed response produce safe 502 errors.
- Sign-up, sign-in, sign-out, session restoration and token refresh are exercised in real browsers.
- Anonymous try, editor rewrite, saved drafts and private uploads are regression-tested before cutover.

## 9. Explicitly out of scope for this contract

- Production DNS or custom-domain changes.
- Neon trusted-domain changes or hosted schema migrations.
- Render service creation, modification or deployment.
- Billing, payment processing, or detector-evasion features.

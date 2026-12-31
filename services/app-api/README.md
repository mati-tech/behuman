# BeHuman application API

Node.js + TypeScript API for the GitHub Pages frontend. It verifies Neon Managed Auth bearer JWTs, scopes Postgres and private Object Storage operations to the verified subject, and proxies public humanize requests to the existing FastAPI NLP service.

## Local development

```bash
cd services/app-api
npm install
npm run dev
```

Required server-only environment variables: `DATABASE_URL`, `NEON_AUTH_ISSUER`, `NEON_AUTH_JWKS_URL`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, and `AWS_REGION`. Optional: `BEHUMAN_FILES_BUCKET`, `BEHUMAN_NLP_API_URL`, `BEHUMAN_CORS_ORIGINS`, and `PORT`.

Never expose these values as frontend build variables. Set `BEHUMAN_CORS_ORIGINS` to comma-separated exact origins before browser use. The API does not perform migrations; it reuses the existing `public.documents` and `public.user_files` tables.

## Routes

- `GET /health`
- `POST /v1/humanize` (public, rate-limited)
- `GET /v1/me`
- `GET|POST /v1/documents`
- `GET|PATCH|DELETE /v1/documents/:id`
- `GET|POST /v1/files`
- `GET|DELETE /v1/files/:id`
- `GET /v1/files/:id/download`

This service is not deployed by this change. Configure the Render service and secrets only through a separately approved deployment step.

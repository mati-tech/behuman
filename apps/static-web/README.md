# BeHuman static frontend

This is the browser-only React + TypeScript frontend for BeHuman. It is built with Vite and deployed to GitHub Pages at **https://behuman.azizlabs.tech/**.

The previous Next.js application in `apps/web` is intentionally retained as a separate rollback path. This static app does not run server components, server actions, API routes or database queries.

## Requirements

- Node.js 22 recommended (Node.js 20.19+ minimum).
- npm.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Vite normally serves the app at http://localhost:5173.

## Public environment configuration

Set these values in `.env.local` for local development or as GitHub Actions repository variables for the Pages build:

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Public base URL of the BeHuman application API |
| `VITE_NEON_AUTH_URL` | Public Neon Managed Auth base URL |
| `VITE_BASE_PATH` | Asset base path; use `/` for the custom domain |

The production Pages workflow sets `VITE_BASE_PATH=/`. The project-site path `/behuman/` is not a supported deployment target.

**Security:** Vite embeds every `VITE_*` value in browser assets. Only public URLs and non-sensitive configuration belong here. Never place database URLs, Neon secrets, S3 credentials, API keys or private tokens in frontend variables.

The API/Auth URL variables may remain empty in preview builds. In that state, connected features are not available; a successful static deployment does not mean auth, persistence, uploads or humanization are live.

## Available scripts

- `npm run dev` — start the local Vite development server.
- `npm run typecheck` — TypeScript project checks.
- `npm test` — run Vitest tests.
- `npm run build` — typecheck and create the production bundle in `dist/`.
- `npm run preview` — serve the built bundle locally.

## Application features

The current UI includes:
- Landing page and writing editor.
- Eleven launch language choices, including Afghanistan Dari.
- Five writing styles.
- Anonymous try counter (a client-side experience gate only; not a security control).
- Neon email sign-up/sign-in integration.
- Saved document and private file user interfaces backed by the application API.

The authenticated and persistence flows require a deployed application API, correctly configured Neon Auth, database and private storage, and browser end-to-end validation.

## Deployment

GitHub Actions workflow: `.github/workflows/pages.yml`.

It builds this directory and publishes `dist/` to GitHub Pages using the custom-domain root path. The supported site is https://behuman.azizlabs.tech/.

Before enabling live integration:
1. Deploy the application API to Render through an explicitly approved deployment.
2. Configure server-only API environment variables and exact-origin CORS.
3. Set the public API/Auth repository variables for the Pages workflow.
4. Configure and verify the custom frontend origin in Neon Auth.
5. Test sign-up, sign-in, session refresh, document CRUD, private file operations and humanize requests in a real browser.

See the root [README](../../README.md), [API contract](../../docs/APP_API_CONTRACT.md), and [project status](../../PROJECT_STATUS.md).

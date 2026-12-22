# Local Setup and Configuration

This guide explains how to run the PharmaWell frontend independently against the deployed Railway API or an isolated local ASP.NET Core backend.

## 1. Prerequisites

- Node.js 22.22 or newer.
- npm 10 or newer.
- Git.
- A Google OAuth Web Client ID only if Google sign-in is needed.

The resolved Vite and React Router packages require Node 22.22+. This is the recommended project version.

## 2. Clone the frontend

```bash
git clone https://github.com/Joe-V/pharmawell-frontend.git
cd pharmawell-frontend
```

## 3. Install dependencies

Use the committed lockfile:

```bash
npm ci
```

## 4. Configure environment variables

Create a local environment file:

```powershell
Copy-Item .env.example .env.local
```

Or:

```bash
cp .env.example .env.local
```

The frontend reads:

| Variable | Purpose | Example |
| --- | --- | --- |
| VITE_API_BASE_URL | Axios base URL for the ASP.NET Core API | https://online-pharmacy-healthcare-store-api-production.up.railway.app/api |
| VITE_GOOGLE_CLIENT_ID | Browser OAuth client ID | YOUR_GOOGLE_CLIENT_ID |

Vite exposes VITE_ values to browser code. Never put Google client secrets, JWT signing keys, database credentials, access tokens, or refresh tokens in them. .env.local is ignored by the repository's *.local rule; commit only .env.example with placeholders.

## 5. Run with the deployed Railway backend

Use:

```env
VITE_API_BASE_URL=https://online-pharmacy-healthcare-store-api-production.up.railway.app/api
```

Then run:

```bash
npm run dev
```

This connects your local browser to the deployed demo backend. Avoid write operations against demo/production data unless explicitly authorized.

## 6. Run against a local ASP.NET Core backend

Start the backend using its own instructions and use the address it reports. Do not assume a port.

Set .env.local to the reported API URL, including /api when required:

```env
VITE_API_BASE_URL=https://<reported-local-backend-host-and-port>/api
```

Use an isolated local backend/database for write-operation testing.

## 7. Google OAuth configuration

1. Create or select a Google OAuth Web application client.
2. Add http://localhost:5173 to authorized JavaScript origins.
3. Add https://pharmawell-frontend.vercel.app for production.
4. Put only the client ID in VITE_GOOGLE_CLIENT_ID.
5. Ensure the backend validates the same client ID.

Without this variable, the app runs but shows Google Sign-In as not configured.

## 8. Backend CORS requirements

The ASP.NET Core API must allow:

- http://localhost:5173
- https://pharmawell-frontend.vercel.app

It must permit the required API methods and headers, including Authorization and JSON content headers. CORS is configured by the backend; the frontend does not bypass it.

## 9. Start the frontend

```bash
npm run dev
```

Open the local URL printed by Vite, normally http://localhost:5173/.

## 10. Lint

```bash
npm run lint
```

## 11. Build and preview

```bash
npm run build
npm run preview
```

The production build is written to dist/.

## 12. Vercel deployment

The existing vercel.json supplies the SPA fallback rewrite:

- Install command: npm ci.
- Build command: npm run build.
- Output directory: dist.
- Environment variables: VITE_API_BASE_URL and, if enabled, VITE_GOOGLE_CLIENT_ID.
- Backend: allow the Vercel origin through ASP.NET Core CORS.
- Google OAuth: authorize the Vercel origin.

Medication list routes use the same SPA fallback and API base URL. They require a verified Customer session; no additional environment variable is needed. The public crawler rules disallow `/medication-lists`, and the private routes are intentionally absent from `public/sitemap.xml`.

After deployment, verify:

- https://pharmawell-frontend.vercel.app/robots.txt
- https://pharmawell-frontend.vercel.app/sitemap.xml

For a customer-session smoke check, verify `/medication-lists`, `/medication-lists/:listId`, and `/medication-lists/:listId/checkout` after login. Confirm that saving from a product, saving the cart, editing, deleting, and ordering a list use the medication-list API paths documented in [MEDICATION_LISTS.md](MEDICATION_LISTS.md). Also verify that a delayed cart request shows a skeleton, an initial cart/list failure offers Retry, a background cart refresh keeps existing items visible, and a duplicate quantity that would exceed 100 is rejected without changing the list. Do not place a real order against the deployed backend without explicit authorization.

## 13. Troubleshooting

### API base URL misconfiguration

Check .env.local for the exact API host and /api suffix, then restart Vite. Inspect the browser Network tab to confirm the request host.

### CORS errors

Allow the exact browser origin. localhost and 127.0.0.1 are different origins, as are HTTP and HTTPS.

### Google login origin mismatch

Add the exact origin from the browser address bar to Google OAuth. Add an origin, not a /login path.

### Invalid or expired authentication

The client attempts refresh-token rotation after eligible 401 responses. If refresh fails, the local session is cleared and the user must log in again.

### 401 and 403 responses

401 usually means a missing, expired, or invalid session. 403 means the authenticated user lacks server permission. Frontend guards do not replace backend authorization.

### Missing environment variables

Copy .env.example to .env.local, fill values, and restart Vite. Google sign-in is optional; the API variable has a deployed fallback but should be configured explicitly.

### Production route refresh returns 404

Confirm the Vercel deployment uses the committed vercel.json rewrite. Static files should still be served directly.

If a medication-list deep link returns 404, check the same rewrite first; the route is handled by the existing React SPA and does not require a separate Vercel function.

### Incorrect Node.js or dependency versions

Use Node 22.22+:

```bash
node --version
npm --version
npm ci
```

If dependencies are inconsistent, remove node_modules and rerun npm ci. Do not edit package-lock.json manually.

## Package inspection

```bash
npm ls --depth=0
npm ls --all
```

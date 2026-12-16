# Netlify deployment (frontend + separate backend)

This repository is configured for a split deployment:

- **Netlify** serves the static browser assets (`/public/**`, `/bootstrap-icons/**`) and the site URL.
- A **separate Node host** runs the existing Express application, PostgreSQL connections, API routes, EJS page rendering, and Socket.IO server.
- Netlify proxies application and API requests to that backend, so browser code continues to use same-origin paths such as `/api/...`.

## 1. Deploy the backend first

Deploy `src/server.js` on a long-running Node host such as Render, Railway, or Fly.io. Keep the existing backend environment variables there, including database and JWT configuration. Do **not** put backend secrets in this repository.

Verify these URLs on the backend before connecting Netlify:

- `GET /login` renders the login page.
- `GET /dashboard` renders the dashboard.
- `GET /api/...` responds as expected.
- `GET /public/css/admin.css` is not required on the backend because Netlify serves it.

## 2. Set the Netlify environment variable

In the Netlify site settings, add:

```text
BACKEND_URL=https://your-backend.example.com
```

Use the backend origin only, with no path and no trailing slash. The build script generates `dist-netlify/_redirects` from this value; never commit backend credentials to the repository.

## 3. Connect the GitHub repository

1. In Netlify, choose **Add new site → Import an existing project → GitHub**.
2. Select `https://github.com/this-sunil/vehicle-repair-service.git`.
3. Production branch: `main`.
4. Netlify reads `netlify.toml`, so build settings should be populated automatically:
   - Base directory: `/`
   - Build command: CSS build, static bundle creation, and proxy generation
   - Publish directory: `dist-netlify`
   - Node version: `24`
5. Trigger the first deploy.

## 4. What is served where

| Path | Location |
|---|---|
| `/public/css/admin.css` | Netlify static bundle |
| `/public/js/**` | Netlify static bundle |
| `/bootstrap-icons/**` | Netlify static bundle copied from `node_modules` |
| `/api/**` | Proxied to `BACKEND_URL` |
| `/auth/**` | Proxied to `BACKEND_URL` |
| `/upload/**` | Proxied to `BACKEND_URL` |
| `/socket.io/**` | Proxied to `BACKEND_URL` |
| `/`, `/dashboard`, and other page routes | Proxied to `BACKEND_URL` for EJS rendering |

Static files take precedence over the catch-all proxy because the redirects do not use `force = true`.

## Important limitations

- Netlify proxy rewrites time out after 26 seconds. Long-running API work should be moved to an asynchronous backend job.
- WebSocket upgrade support through Netlify proxy redirects is not guaranteed. If the real-time chat loses its Socket.IO connection, host the site’s real-time layer on a platform with native WebSocket support or use a dedicated real-time service.
- API routes that depend on `req.ip` will see Netlify proxy addresses unless the backend is configured to trust the appropriate forwarded headers.
- The current EJS pages are rendered by the backend. Netlify is not converting them into pre-rendered static HTML.

## Local validation

```bash
npm ci
BACKEND_URL=https://example.com npm run build:netlify
```

This regenerates the Tailwind CSS and creates `dist-netlify/` without contacting Netlify or deploying anything.

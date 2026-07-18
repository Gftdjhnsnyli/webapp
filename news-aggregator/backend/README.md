# NewsReader Backend

Express API for the NewsReader web app. It requires Node 18 or newer and stores application data as JSON files in `data/`; the files are created on first start.

## Run

```powershell
cd backend
npm install
Copy-Item .env.example .env
# Set GNEWS_API_KEY, JWT_SECRET, and optionally ADMIN_EMAIL/ADMIN_PASSWORD in .env
npm start
```

The API listens on `http://localhost:4000` by default. The browser only calls this API; the GNews credential is read by the server and is never returned to clients.

For Firebase, `index.js` exports the same Express app as the public `api` HTTPS Function. Firebase injects `GNEWS_API_KEY` and `JWT_SECRET` from Secret Manager at request time.

## Endpoint groups

- Public: `/api/health`, `/api/news/top-headlines`, `/api/news/search`, `/api/articles`, `/api/articles/:slug`, `/api/categories`, `/api/newsletter`
- Authentication: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/auth/forgot-password`
- Authenticated: `/api/bookmarks`, `/api/history`, `/api/profile`
- Authenticated: `/api/articles/:slug/comments`, `/api/reports`
- Admin: `/api/admin/stats` and CRUD resources under `/api/admin/articles`, `/api/admin/categories`, `/api/admin/users`, `/api/admin/comments`, `/api/admin/sources`, `/api/admin/newsletter`, `/api/admin/reports`, `/api/admin/advertisements`, and `/api/admin/settings`

Send authenticated requests with `Authorization: Bearer <token>`. Admin seeding is deliberately skipped when either admin environment value is absent, and it never replaces an existing admin.

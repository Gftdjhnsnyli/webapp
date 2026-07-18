# NewsReader Web

NewsReader is a responsive React and Tailwind news reader backed by an Express API. GNews is called only by the backend, while the frontend provides the reading experience, accounts, saved articles, history, newsletter, and admin surfaces.

## Requirements

- Node.js 18 or newer
- npm 9 or newer
- A GNews API key

## Setup

Install both workspaces:

```powershell
npm install
npm --prefix backend install
Copy-Item backend/.env.example backend/.env
```

Configure `backend/.env`:

```dotenv
PORT=4000
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
GNEWS_API_KEY=your_gnews_api_key_here
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-strong-password
```

The first backend start creates the configured admin only when no admin exists. Never commit `backend/.env` or a real key.

## Run

Run frontend and backend together:

```powershell
npm run dev
```

Or run them separately:

```powershell
npm run dev:web
npm run dev:api
```

To preview the production build locally with the API running:

```powershell
npm run build
npm run preview:all
```

Do not run `npm run preview` alone when using API-backed pages; preview mode serves the frontend but does not start the backend.

Frontend: `http://localhost:5173`

Backend: `http://localhost:4000`

## Routes

Public routes include `/`, `/latest`, `/trending`, `/search`, `/category/:category`, `/article/:slug`, `/login`, `/register`, `/forgot-password`, `/newsletter`, `/about`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`, and `/copyright`.

Authenticated routes include `/profile`, `/bookmarks`, and `/history`.

Admin routes include `/admin`, `/admin/articles`, `/admin/categories`, `/admin/users`, `/admin/comments`, `/admin/sources`, `/admin/newsletter`, `/admin/reports`, `/admin/advertisements`, and `/admin/settings`.

## Backend API

- `GET /api/health`
- `GET /api/news/top-headlines?category=technology&country=us`
- `GET /api/news/search?q=artificial%20intelligence&country=us`
- `GET /api/articles`
- `GET /api/articles/:slug`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET|POST|DELETE /api/bookmarks`
- `GET|POST|DELETE /api/history`

Admin endpoints require `Authorization: Bearer <token>`. GNews requests are cached for 60 seconds and concurrent duplicate requests are coalesced to protect provider limits.

## Project Structure

```text
news-aggregator/
|-- src/                    React frontend, routes, components, hooks
|-- public/                 robots.txt and sitemap.xml
|-- backend/
|   |-- src/controllers/    Request handlers
|   |-- src/middleware/     Auth, validation, errors
|   |-- src/models/         JSON persistence and serializers
|   |-- src/routes/         Public, user, auth, and admin routes
|   |-- src/services/       GNews and seed services
|   `-- data/               Local runtime data, ignored by Git
|-- vite.config.js
`-- package.json
```

## Deployment

### Firebase Hosting + Functions

The Firebase layout is already configured:

```text
dist/       Firebase Hosting static output
backend/    Firebase HTTPS Function source
firebase.json
.firebaserc
```

1. Install and authenticate the Firebase CLI:

```powershell
npm install -g firebase-tools
firebase login
```

2. Copy `.firebaserc.example` to `.firebaserc` and replace `your-firebase-project-id` with the Firebase project ID.

3. Store production secrets in Firebase Secret Manager. Do not commit them:

```powershell
firebase functions:secrets:set GNEWS_API_KEY
firebase functions:secrets:set JWT_SECRET
```

4. Build and deploy Hosting plus the API function:

```powershell
npm run firebase:deploy
```

Firebase Hosting serves the Vite application and rewrites `/api/**` to the `api` function in `us-central1`, so the frontend can continue using `/api` without a separate public API URL.

The frontend can also be deployed alone with:

```powershell
npm run firebase:deploy:hosting
```

### Persistence warning

The current backend JSON store is appropriate for local development and demos, but Firebase Functions instances have ephemeral filesystems. Before production use, migrate `backend/src/models/store.js` to Firestore and add Firestore security rules. Hosting and Functions deployment are configured now; JSON-backed user, bookmark, history, and admin data should not be treated as durable production data.

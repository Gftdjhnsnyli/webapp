
# NewsReader Frontend Specification

## Overview
NewsReader is a modern, responsive news aggregator with dark/light mode, user authentication, article reading, bookmarks, history, comments, admin dashboard, and an about page. The stack is **React + Vite + Tailwind CSS + Lucide Icons + React Router**.

## Design System

### Colors
- **Brand**: Cyan (`#22d3ee`, `#06b6d4`, `#0891b2`)
- **Dark bg**: `#020617` (slate-950)
- **Light bg**: `#f7f8fa`
- **Ink (dark text/button)**: `#14212b`
- **Paper (card bg)**: White in light, `#020617` in dark

### Typography
- Font: Inter, system-ui, sans-serif
- Weights: Bold, Black used heavily
- Sizes: xs, sm, base, lg, xl, 2xl, 3xl, 4xl, 5xl, 7xl
- Tracking: tight, wide, wider, widest (tracking-[0.18em], tracking-[0.2em])

### Spacing & Layout
- Max width container: `max-w-7xl`
- Border radius: 2xl, 3xl, full
- Shadows: `shadow-card`, `shadow-xl`, `shadow-2xl`
- Backdrop blur: `backdrop-blur-xl`, `backdrop-blur-md`
- Grid: 1, 2, 3, 4, 5 columns; responsive

### Interactive Elements
- Buttons: Full width or inline, rounded-full/rounded-xl, disabled state
- Links: Cyan text, hover effect
- Inputs: Rounded-xl, focus ring 2px cyan

---

## File Structure
```
news-aggregator/
├── src/
│   ├── components/
│   │   ├── about/
│   │   │   ├── AboutFooter.jsx
│   │   │   ├── ContactLink.jsx
│   │   │   ├── LegalAccordion.jsx
│   │   │   ├── MissionCard.jsx
│   │   │   └── SocialContactGrid.jsx
│   │   ├── ArticleReader.jsx
│   │   ├── BreakingTicker.jsx
│   │   ├── CategoryBar.jsx
│   │   ├── CommentsSection.jsx
│   │   ├── Dashboard.jsx
│   │   ├── NewsCard.jsx
│   │   ├── PageLayout.jsx
│   │   ├── ShareMenu.jsx
│   │   ├── SignUp.jsx
│   │   ├── SiteFooter.jsx
│   │   ├── SiteHeader.jsx
│   │   └── ThemeToggle.jsx
│   ├── config/
│   │   └── contactLinks.js
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   │   ├── useNews.js
│   │   ├── useRemoteBookmarks.js
│   │   └── useSavedArticles.js
│   ├── lib/
│   │   └── api.js
│   ├── pages/
│   │   ├── AboutPage.jsx
│   │   ├── AdminPages.jsx
│   │   └── Pages.jsx
│   ├── App.js
│   ├── AppRouter.jsx
│   ├── index.css
│   └── main.jsx
```

---

## Core Components

### 1. `App.js`
- Manages theme state (light/dark) using localStorage
- Wraps `AppRouter` in `BrowserRouter`
- Toggles `html.dark` class on theme change

### 2. `AppRouter.jsx`
- Wraps everything in `AuthProvider`
- `PageLayout` is the root route (contains `Outlet`)
- Routes:
  - `/` → `HomePage`
  - `/latest` → `ListingPage` (title="Latest news", eyebrow="The latest")
  - `/trending` → `ListingPage` (mode="trending")
  - `/category/:category` → `ListingPage` (category mode)
  - `/search` → `SearchPage`
  - `/article/:slug` → `ArticlePage`
  - `/login` → `LoginPage`
  - `/register` → `RegisterPage`
  - `/forgot-password` → `ForgotPasswordPage`
  - `/profile` → Protected → `ProfilePage`
  - `/bookmarks` → Protected → `BookmarksPage`
  - `/history` → Protected → `HistoryPage`
  - `/newsletter` → `NewsletterPage`
  - `/about` → `AboutPage`
  - `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`, `/copyright` → `StaticPage`
  - `/admin` → AdminOnly → `AdminHome`
  - `/admin/:resource` → AdminOnly → `AdminResource`
  - `*` → 404 page
- `Protected` component: Checks `useAuth.user`, redirects to login if not present
- `AdminOnly` component: Checks `user.role === 'admin'`

### 3. `AuthContext.jsx`
- Stores `user`, `token`, `checking` in state
- Persists to localStorage (`newsreader.user`, `newsreader.token`)
- Exports `AuthProvider` and `useAuth`
- Methods:
  - `login(email, password)`
  - `register(name, email, password)`
  - `logout()`
- On mount: Verifies token with `/api/auth/me`

### 4. `SiteHeader.jsx`
- Sticky top, backdrop blur, border bottom
- Logo: "N" in rounded-2xl cyan box, plus "NewsReader" + "Your daily signal"
- Desktop nav: Home, Latest, Trending, Categories (hover dropdown with 10 categories)
- Actions: Search, Theme toggle, User (profile/logout) or Login button
- Mobile nav: Hamburger menu, grid of links

### 5. `SiteFooter.jsx`
- 4-column grid (md breakpoint)
- Columns:
  - Branding + description
  - Explore links
  - Legal links
- Bottom copyright line

### 6. `NewsCard.jsx`
- Card with hover lift (translate-y-1), shadow increase
- Aspect-[16/10] image area, gradient overlay
- Source + title over image
- Description, date, "Read here" (with BookOpen icon)
- Bookmark button (top right, cyan when saved, lock if not logged in)

### 7. `ArticleReader.jsx`
- Full-screen modal (fixed inset-0)
- Backdrop blur, dark background
- Sticky header with close button
- Image, source, title, date, description
- Paragraphs of content
- Truncated warning if GNews shortens it
- Link to original publisher

### 8. `BreakingTicker.jsx`
- Dark ink background
- "Breaking" label with Radio icon
- Horizontal scrolling (whitespace-nowrap) headlines

---

## Pages (from `Pages.jsx`)

### `HomePage`
- Breaking ticker
- Hero section: "The world, clearly.", call to action, featured story card
- Top stories grid (6 cards)
- Category buttons (10 categories)
- Newsletter card

### `ListingPage`
- Heading with eyebrow, title, refine search link
- Loading grid (pulse skeleton)
- Article grid
- Error state with retry

### `SearchPage`
- Search input (border rounded-2xl, bg white)
- Shows results as `ListingPage` if query exists

### `ArticlePage`
- "Back" button (ArrowLeft icon)
- Full article view (similar to ArticleReader but not modal)
- Share menu
- Comments section

### `LoginPage` / `RegisterPage`
- Centered card (rounded-3xl)
- Form: name (register only), email, password
- Error message, submit button
- Link to switch between login/register

### `ForgotPasswordPage`
- Simple form, email input
- Success message

### `ProfilePage`
- Display name edit form
- Email shown
- Logout button

### `BookmarksPage` / `HistoryPage`
- Authenticated collection: Loads items from API
- Shows article grid

### `NewsletterPage`
- Centered, Mail icon
- Form, subscribe button

### `StaticPage`
- Eyebrow, title, children content

---

## Admin Pages (`AdminPages.jsx`)

### `AdminHome`
- Stats grid (users, articles, comments, reports)
- Protected operations banner
- Sidebar (lg screens only) with all resource links

### `AdminResource`
- Two-column (xl): Left form (JSON textarea to create), right list
- Each item has title/name/email/id, JSON preview, delete button

---

## About Page (`AboutPage.jsx`)
- Dark theme only (`bg-[#07111f]`)
- Logo badge, title, version
- Mission card
- Social/contact grid
- Phone/WhatsApp buttons
- Legal accordion (privacy, terms, disclaimer, copyright)
- Corrections/content concerns section
- Custom AboutFooter

---

## Hooks

### `useNews.js`
- `articles`: Array of news
- `loading`, `error`
- `fetchTopHeadlines(country)`: `/api/news/top-headlines`
- `searchNews(query)`: `/api/news/search`

---

## API (`api.js`)
- Base URL: `import.meta.env.VITE_API_BASE_URL || '/api'`
- `apiRequest` function handles fetch, token auth, JSON body

---

## Styling (`index.css`)
- Tailwind base, components, utilities
- Custom base styles (font, colors, selection, focus-visible)
- Scrollbar-hide utility

---

## Categories List
```javascript
const categories = ['general', 'world', 'local', 'politics', 'business', 'technology', 'sports', 'entertainment', 'health', 'science'];
```

---

## Icons (Lucide)
Uses: ArrowLeft, Bookmark, BookOpen, CheckCircle2, Clock3, ExternalLink, FileText, Mail, Search, ShieldAlert, Sparkles, TrendingUp, Menu, Moon, Sun, UserCircle, X, Radio, MessageCircle, Send, BarChart3, Database, FileCog, LogOut, Settings, ShieldCheck, Users, Phone, Smartphone

---

## Key Behaviors
1. Theme persists across reloads
2. Auth persists across reloads
3. Article reader modal traps body scroll
4. All interactive elements have hover states
5. Responsive from sm to xl breakpoints
6. Dark mode fully supported

---

## Deployment Notes
Frontend is static, built with `npm run build` (outputs to `dist/`). Deployable to Cloudflare Pages, Vercel, Netlify, etc.

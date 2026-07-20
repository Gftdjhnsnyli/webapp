
# NewsReader Cloudflare Deployment Guide

This guide will walk you through deploying NewsReader to Cloudflare Pages (frontend) and Cloudflare Workers + D1 (backend).

## Prerequisites

1. **Install Wrangler CLI**:
   ```powershell
   npm install -g wrangler
   ```
2. **Authenticate Wrangler**:
   ```powershell
   wrangler login
   ```
   Follow the prompts to log in with your Cloudflare account.

---

## Step 1: Set Up Cloudflare D1 Database

1. **Create a D1 Database**:
   ```powershell
   cd worker
   wrangler d1 create newsreader-db
   ```
   This will output your database ID. Save it!

2. **Update Worker Configuration**:
   Open [worker/wrangler.toml](file:///d:\academics\third year\sem 2\mobile application development\webapp\news-aggregator\worker\wrangler.toml) and replace `your-database-id-here` with your actual D1 database ID from the previous step:
   ```toml
   [[d1_databases]]
   binding = "NEWSREADER_DB"
   database_name = "newsreader-db"
   database_id = "your-actual-database-id-here"
   ```

3. **Apply Database Migrations**:
   ```powershell
   # Apply migrations locally (for testing)
   wrangler d1 migrations apply NEWSREADER_DB --local
   
   # Apply migrations to production
   wrangler d1 migrations apply NEWSREADER_DB --remote
   ```

---

## Step 2: Set Up Cloudflare KV Namespace (for News Caching)

1. **Create a KV Namespace**:
   ```powershell
   wrangler kv:namespace create NEWSREADER_KV
   ```
   Save the namespace ID from the output!

2. **Update Worker Configuration**:
   In [worker/wrangler.toml](file:///d:\academics\third year\sem 2\mobile application development\webapp\news-aggregator\worker\wrangler.toml), replace `your-kv-namespace-id-here` with your KV namespace ID:
   ```toml
   [[kv_namespaces]]
   binding = "NEWSREADER_KV"
   id = "your-actual-kv-namespace-id-here"
   ```

---

## Step 3: Deploy the Worker Backend

1. **Set Worker Secrets**:
   First, get a free API key from [GNews](https://gnews.io/). Then set the secrets:
   ```powershell
   cd worker
   
   # Set GNews API key
   wrangler secret put GNEWS_API_KEY
   # When prompted, enter your GNews API key
   
   # Set JWT secret (generate a long, random string—you can use a password generator)
   wrangler secret put JWT_SECRET
   
   # Optional: Set admin credentials
   wrangler secret put ADMIN_EMAIL
   wrangler secret put ADMIN_PASSWORD
   ```

2. **Deploy the Worker**:
   ```powershell
   npm run deploy
   ```
   This will deploy your worker to Cloudflare! Save the worker URL (e.g., `https://newsreader-api.your-subdomain.workers.dev`)

---

## Step 4: Deploy Frontend to Cloudflare Pages

1. **Build the Frontend**:
   ```powershell
   cd ..  # Go back to news-aggregator root directory
   npm run build
   ```
   This creates a `dist/` directory with production-ready files.

2. **Deploy to Cloudflare Pages**:
   You have two options:
   
   **Option A: Use Wrangler CLI (Recommended)**
   ```powershell
   # Make sure you're in the project root
   wrangler pages deploy dist --project-name=newsreader-web
   ```
   
   **Option B: Use Cloudflare Dashboard**
   1. Go to [Cloudflare Pages Dashboard](https://dash.cloudflare.com/?to=/:account/pages)
   2. Click "Create application" → "Pages"
   3. Choose "Upload assets"
   4. Name your project (e.g., "newsreader-web")
   5. Upload the entire `dist/` folder
   6. Click "Deploy site"

---

## Step 5: Connect Frontend to Backend

If you want your Pages frontend to call the Worker backend at a clean path (like `/api` instead of the full worker URL), you can set up a custom domain or a Pages Function proxy. For simplicity, we'll update the frontend's API base URL:

1. **Optional: Update Frontend API Base URL**
   Open [src/lib/api.js](file:///d:\academics\third year\sem 2\mobile application development\webapp\news-aggregator\src\lib\api.js) and set the base URL to your worker URL if needed:
   ```javascript
   // Example:
   const API_BASE_URL = import.meta.env.PROD 
     ? 'https://newsreader-api.your-subdomain.workers.dev' 
     : '/api';
   ```

---

## Local Development

To run locally:
1. **Start Backend Worker**:
   ```powershell
   cd worker
   npm run dev
   ```
2. **Start Frontend (in separate terminal)**:
   ```powershell
   cd ..
   npm run dev
   ```
   The frontend will be at `http://localhost:5173`, and the backend API at `http://localhost:8787`.

---

## Next Steps

- **Custom Domain**: Set up a custom domain in Cloudflare Pages and Workers for a professional look
- **Analytics**: Enable Cloudflare Web Analytics for your Pages site
- **Monitoring**: Check your Worker logs in the Cloudflare Dashboard

That's it! Your NewsReader app is now live on Cloudflare! 🎉

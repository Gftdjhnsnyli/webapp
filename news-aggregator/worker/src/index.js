import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { sign, verify } from 'hono/jwt';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

const app = new Hono();
const newsInFlight = new Map();
let adminSeedPromise = null;

const emailSchema = z.string().trim().email().transform((value) => value.toLowerCase());
const passwordSchema = z.string().min(8).max(72);
const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
const registerSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  fullName: z.string().trim().min(1).max(100).optional(),
  email: emailSchema,
  password: passwordSchema,
}).refine((value) => value.name || value.fullName, {
  message: 'Name is required.',
  path: ['name'],
});
const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(72),
});
const forgotPasswordSchema = z.object({ email: emailSchema });
const profileSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  fullName: z.string().trim().min(1).max(100).optional(),
  avatarUrl: z.string().url().max(500).nullable().optional(),
  preferences: z.record(z.any()).optional(),
});
const newsTopHeadlinesSchema = z.object({
  country: z.string().trim().regex(/^[a-z]{2}$/i).default('us'),
  category: z.enum(['general', 'world', 'nation', 'business', 'technology', 'entertainment', 'sports', 'science', 'health']).default('general'),
  lang: z.string().trim().regex(/^[a-z]{2}$/i).default('en'),
  max: z.coerce.number().int().min(1).max(100).default(10),
});
const newsSearchSchema = z.object({
  q: z.string().trim().min(1).max(200),
  lang: z.string().trim().regex(/^[a-z]{2}$/i).default('en'),
  max: z.coerce.number().int().min(1).max(100).default(10),
  sortby: z.enum(['publishedAt', 'relevance']).default('publishedAt'),
});
const newsletterSchema = z.object({
  email: emailSchema,
  name: z.string().trim().max(100).optional(),
  preferences: z.record(z.any()).optional(),
});
const articleListSchema = paginationSchema.extend({
  q: z.string().trim().max(200).optional(),
  category: z.string().trim().max(80).optional(),
  source: z.string().trim().max(120).optional(),
});
const commentSchema = z.object({
  body: z.string().trim().min(1).max(1000),
});
const reportSchema = z.object({
  articleSlug: z.string().trim().max(240).optional(),
  articleUrl: z.string().trim().max(1000).optional(),
  reason: z.string().trim().min(1).max(500),
});

const defaultSettings = {
  siteName: 'NewsReader',
  tagline: 'Your daily signal',
  maintenanceMode: false,
};

const resourceTables = {
  categories: 'categories',
  users: 'users',
  comments: 'comments',
  sources: 'sources',
  newsletter: 'newsletter',
  reports: 'reports',
  advertisements: 'advertisements',
  articles: 'articles',
};

class HttpError extends Error {
  constructor(status, message, code = 'APP_ERROR', details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function nowIso() {
  return new Date().toISOString();
}

function jsonValue(value, fallback) {
  if (value === null || value === undefined || value === '') return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function sendSuccess(c, data, status = 200) {
  return c.json({ success: true, data }, status);
}

function sendError(c, status, message, code = 'APP_ERROR', details) {
  return c.json({ success: false, error: { message, code, details } }, status);
}

function assertQuery(c, schema) {
  const parsed = schema.safeParse(c.req.query());
  if (!parsed.success) {
    throw new HttpError(400, 'Invalid query parameters.', 'VALIDATION_ERROR', parsed.error.flatten());
  }
  return parsed.data;
}

async function assertJson(c, schema) {
  const payload = await c.req.json().catch(() => ({}));
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new HttpError(400, 'Invalid request body.', 'VALIDATION_ERROR', parsed.error.flatten());
  }
  return parsed.data;
}

function getPagination(query = {}) {
  const page = Math.max(1, Number.parseInt(String(query.page || '1'), 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(String(query.limit || '20'), 10) || 20));
  return { page, limit, start: (page - 1) * limit };
}

function paginationMeta(total, page, limit) {
  return {
    page,
    limit,
    total,
    pages: total ? Math.ceil(total / limit) : 0,
  };
}

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 200);
}

function articleKey(article) {
  return String(article.id || article.url || article.slug || article.title || 'article');
}

function articleSnapshot(value) {
  const article = value && typeof value === 'object' ? value : {};
  if (!article.title || (!article.id && !article.url && !article.slug)) {
    throw new HttpError(400, 'A titled article with an id, URL, or slug is required.', 'VALIDATION_ERROR');
  }
  return {
    id: article.id || null,
    title: String(article.title),
    description: article.description || '',
    content: article.content || '',
    image: article.image || null,
    url: article.url || null,
    source: article.source || null,
    category: article.category || null,
    publishedAt: article.publishedAt || null,
    slug: article.slug || null,
    author: article.author || null,
  };
}

function normalizeArticle(input, existing = {}) {
  const source = input.source ?? existing.source ?? { name: 'NewsReader' };
  const sourceValue = typeof source === 'string' ? { name: source } : source;
  const title = String(input.title ?? existing.title ?? '').trim();
  return {
    ...existing,
    title,
    slug: slugify(input.slug || existing.slug || title),
    description: String(input.description ?? existing.description ?? '').trim(),
    content: String(input.content ?? existing.content ?? '').trim(),
    image: input.image ?? existing.image ?? null,
    url: input.url ?? existing.url ?? null,
    source: sourceValue,
    category: input.category ?? existing.category ?? 'general',
    author: input.author ?? existing.author ?? null,
    publishedAt: input.publishedAt ?? existing.publishedAt ?? nowIso(),
    status: input.status ?? existing.status ?? 'published',
  };
}

function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    avatarUrl: row.avatar_url || null,
    preferences: jsonValue(row.preferences_json, {}),
    createdAt: row.created_at,
    updatedAt: row.updated_at || null,
  };
}

function articleFromRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description || '',
    content: row.content || '',
    image: row.image || null,
    url: row.url || null,
    source: jsonValue(row.source_json, row.source_name ? { name: row.source_name } : { name: 'NewsReader' }),
    category: row.category || 'general',
    author: row.author || null,
    publishedAt: row.published_at || row.created_at,
    status: row.status || 'published',
    createdAt: row.created_at,
    updatedAt: row.updated_at || null,
  };
}

function bookmarkFromRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    articleKey: row.article_key,
    article: jsonValue(row.article_json, {}),
    createdAt: row.created_at,
  };
}

function historyFromRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    articleKey: row.article_key,
    article: jsonValue(row.article_json, {}),
    viewedAt: row.viewed_at || row.created_at,
    createdAt: row.created_at,
  };
}

function commentFromRow(row) {
  return {
    id: row.id,
    articleSlug: row.article_slug,
    userId: row.user_id,
    userName: row.user_name,
    body: row.body,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at || null,
  };
}

function newsletterFromRow(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name || '',
    status: row.status,
    preferences: jsonValue(row.preferences_json, {}),
    createdAt: row.created_at,
    updatedAt: row.updated_at || null,
  };
}

function reportFromRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    articleSlug: row.article_slug || '',
    articleUrl: row.article_url || '',
    reason: row.reason,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at || null,
  };
}

function categoryFromRow(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    active: Boolean(row.active),
    order: row.sort_order || 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at || null,
  };
}

function sourceFromRow(row) {
  const payload = jsonValue(row.data_json, {});
  return {
    ...payload,
    id: row.id,
    name: row.name || payload.name || '',
    slug: row.slug || payload.slug || '',
    siteUrl: row.site_url || payload.siteUrl || null,
    apiUrl: row.api_url || payload.apiUrl || null,
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at || null,
  };
}

function advertisementFromRow(row) {
  const payload = jsonValue(row.data_json, {});
  return {
    ...payload,
    id: row.id,
    name: row.name || payload.name || payload.title || '',
    status: row.status || payload.status || 'draft',
    createdAt: row.created_at,
    updatedAt: row.updated_at || null,
  };
}

function sanitizeManagedFields(value) {
  const result = { ...(value || {}) };
  delete result.id;
  delete result.createdAt;
  delete result.updatedAt;
  delete result.passwordHash;
  return result;
}

async function countValue(stmt) {
  const row = await stmt.first();
  return Number(row?.count || 0);
}

async function seedAdmin(env) {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) return;
  const email = String(env.ADMIN_EMAIL).trim().toLowerCase();
  if (!email) return;
  const existing = await env.NEWSREADER_DB.prepare('SELECT id FROM users WHERE email = ?1').bind(email).first();
  if (existing) return;
  const timestamp = nowIso();
  const passwordHash = await bcrypt.hash(String(env.ADMIN_PASSWORD), 12);
  await env.NEWSREADER_DB.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, status, preferences_json, created_at)
    VALUES (?1, ?2, ?3, ?4, 'admin', 'active', ?5, ?6)
  `).bind(
    crypto.randomUUID(),
    email.split('@')[0],
    email,
    passwordHash,
    JSON.stringify({}),
    timestamp
  ).run();
}

async function ensureAdminSeed(env) {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) return;
  if (!adminSeedPromise) {
    adminSeedPromise = seedAdmin(env).catch((error) => {
      adminSeedPromise = null;
      throw error;
    });
  }
  await adminSeedPromise;
}

async function authenticate(c, requireAdmin = false) {
  await ensureAdminSeed(c.env);
  const header = c.req.header('Authorization') || '';
  if (!header.startsWith('Bearer ')) {
    throw new HttpError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }
  const token = header.slice(7);
  let payload;
  try {
    payload = await verify(token, c.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Invalid or expired token.', 'INVALID_TOKEN');
  }
  const userId = String(payload.sub || payload.id || '');
  const user = await c.env.NEWSREADER_DB.prepare('SELECT * FROM users WHERE id = ?1').bind(userId).first();
  if (!user || user.status === 'suspended' || user.status === 'deleted') {
    throw new HttpError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }
  if (requireAdmin && user.role !== 'admin') {
    throw new HttpError(403, 'Administrator access is required.', 'ADMIN_REQUIRED');
  }
  c.set('user', user);
  return user;
}

async function requestNews(env, endpoint, params) {
  if (!env.GNEWS_API_KEY) {
    throw new HttpError(503, 'News provider is not configured.', 'NEWS_PROVIDER_UNAVAILABLE');
  }
  const normalized = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([left], [right]) => left.localeCompare(right));
  const cacheKey = `news:${endpoint}:${JSON.stringify(normalized)}`;
  const cached = await env.NEWSREADER_KV.get(cacheKey, 'json');
  if (cached) {
    return { ...cached, cached: true };
  }
  if (newsInFlight.has(cacheKey)) {
    return newsInFlight.get(cacheKey);
  }
  const pending = (async () => {
    const url = new URL(`https://gnews.io/api/v4/${endpoint}`);
    for (const [key, value] of normalized) {
      url.searchParams.set(key, String(value));
    }
    url.searchParams.set('apikey', env.GNEWS_API_KEY);
    const response = await fetch(url.toString(), { headers: { accept: 'application/json' } });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new HttpError(response.status === 429 ? 429 : 502, 'News provider request failed.', 'NEWS_PROVIDER_ERROR');
    }
    const value = {
      articles: Array.isArray(payload?.articles) ? payload.articles : [],
      totalArticles: Number(payload?.totalArticles) || 0,
    };
    await env.NEWSREADER_KV.put(cacheKey, JSON.stringify(value), { expirationTtl: 60 });
    return { ...value, cached: false };
  })().finally(() => {
    newsInFlight.delete(cacheKey);
  });
  newsInFlight.set(cacheKey, pending);
  return pending;
}

async function listRows(c, sqlCount, sqlItems, params, mapRow) {
  const { page, limit, start } = getPagination(c.req.query());
  const total = await countValue(c.env.NEWSREADER_DB.prepare(sqlCount).bind(...params));
  const rows = await c.env.NEWSREADER_DB.prepare(sqlItems).bind(...params, limit, start).all();
  return {
    items: (rows.results || []).map(mapRow),
    pagination: paginationMeta(total, page, limit),
  };
}

async function getAdminResourceRow(db, resource, id) {
  switch (resource) {
    case 'users': {
      const row = await db.prepare('SELECT * FROM users WHERE id = ?1').bind(id).first();
      return row ? publicUser(row) : null;
    }
    case 'categories': {
      const row = await db.prepare('SELECT * FROM categories WHERE id = ?1').bind(id).first();
      return row ? categoryFromRow(row) : null;
    }
    case 'comments': {
      const row = await db.prepare('SELECT * FROM comments WHERE id = ?1').bind(id).first();
      return row ? commentFromRow(row) : null;
    }
    case 'sources': {
      const row = await db.prepare('SELECT * FROM sources WHERE id = ?1').bind(id).first();
      return row ? sourceFromRow(row) : null;
    }
    case 'newsletter': {
      const row = await db.prepare('SELECT * FROM newsletter WHERE id = ?1').bind(id).first();
      return row ? newsletterFromRow(row) : null;
    }
    case 'reports': {
      const row = await db.prepare('SELECT * FROM reports WHERE id = ?1').bind(id).first();
      return row ? reportFromRow(row) : null;
    }
    case 'advertisements': {
      const row = await db.prepare('SELECT * FROM advertisements WHERE id = ?1').bind(id).first();
      return row ? advertisementFromRow(row) : null;
    }
    case 'articles': {
      const row = await db.prepare('SELECT * FROM articles WHERE id = ?1').bind(id).first();
      return row ? articleFromRow(row) : null;
    }
    default:
      return null;
  }
}

async function createAdminResource(c, resource, body) {
  const db = c.env.NEWSREADER_DB;
  const value = sanitizeManagedFields(body);
  const id = crypto.randomUUID();
  const timestamp = nowIso();

  switch (resource) {
    case 'users': {
      if (!value.email || !value.password) {
        throw new HttpError(400, 'User email and password are required.', 'VALIDATION_ERROR');
      }
      const email = String(value.email).trim().toLowerCase();
      const duplicate = await db.prepare('SELECT id FROM users WHERE email = ?1').bind(email).first();
      if (duplicate) {
        throw new HttpError(409, 'An account with that email already exists.', 'EMAIL_IN_USE');
      }
      const passwordHash = await bcrypt.hash(String(value.password), 12);
      await db.prepare(`
        INSERT INTO users (id, name, email, password_hash, role, status, avatar_url, preferences_json, created_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
      `).bind(
        id,
        String(value.name || value.fullName || email).trim(),
        email,
        passwordHash,
        String(value.role || 'user'),
        String(value.status || 'active'),
        value.avatarUrl || null,
        JSON.stringify(value.preferences || {}),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'categories': {
      const name = String(value.name || '').trim();
      const slug = slugify(value.slug || name);
      if (!name || !slug) {
        throw new HttpError(400, 'Category name is required.', 'VALIDATION_ERROR');
      }
      const duplicate = await db.prepare('SELECT id FROM categories WHERE slug = ?1').bind(slug).first();
      if (duplicate) {
        throw new HttpError(409, 'A category with that slug already exists.', 'SLUG_IN_USE');
      }
      await db.prepare(`
        INSERT INTO categories (id, name, slug, active, sort_order, created_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6)
      `).bind(id, name, slug, value.active === false ? 0 : 1, Number(value.order || value.sortOrder || 0), timestamp).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'comments': {
      const comment = commentSchema.safeParse({ body: value.body });
      if (!comment.success) {
        throw new HttpError(400, 'Comment must contain between 1 and 1000 characters.', 'INVALID_COMMENT');
      }
      await db.prepare(`
        INSERT INTO comments (id, article_slug, user_id, user_name, body, status, created_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
      `).bind(
        id,
        String(value.articleSlug || '').trim(),
        value.userId || null,
        String(value.userName || 'Moderator').trim(),
        comment.data.body,
        String(value.status || 'published'),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'sources': {
      const name = String(value.name || '').trim();
      const slug = slugify(value.slug || name);
      await db.prepare(`
        INSERT INTO sources (id, name, slug, site_url, api_url, active, data_json, created_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
      `).bind(
        id,
        name,
        slug,
        value.siteUrl || null,
        value.apiUrl || null,
        value.active === false ? 0 : 1,
        JSON.stringify(value),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'newsletter': {
      if (!value.email) {
        throw new HttpError(400, 'Subscriber email is required.', 'VALIDATION_ERROR');
      }
      await db.prepare(`
        INSERT INTO newsletter (id, email, name, status, preferences_json, created_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6)
      `).bind(
        id,
        String(value.email).trim().toLowerCase(),
        String(value.name || '').trim(),
        String(value.status || 'active'),
        JSON.stringify(value.preferences || {}),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'reports': {
      if (!value.reason) {
        throw new HttpError(400, 'A report reason is required.', 'INVALID_REPORT');
      }
      await db.prepare(`
        INSERT INTO reports (id, user_id, article_slug, article_url, reason, status, created_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
      `).bind(
        id,
        value.userId || null,
        String(value.articleSlug || '').slice(0, 240),
        String(value.articleUrl || '').slice(0, 1000),
        String(value.reason).trim().slice(0, 500),
        String(value.status || 'open'),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'advertisements': {
      await db.prepare(`
        INSERT INTO advertisements (id, name, status, data_json, created_at)
        VALUES (?1, ?2, ?3, ?4, ?5)
      `).bind(
        id,
        String(value.name || value.title || '').trim(),
        String(value.status || 'draft'),
        JSON.stringify(value),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'articles': {
      const article = normalizeArticle(value);
      if (!article.title) {
        throw new HttpError(400, 'Article title is required.', 'VALIDATION_ERROR');
      }
      const duplicate = await db.prepare('SELECT id FROM articles WHERE slug = ?1').bind(article.slug).first();
      if (duplicate) {
        throw new HttpError(409, 'An article with that slug already exists.', 'SLUG_IN_USE');
      }
      await db.prepare(`
        INSERT INTO articles (id, title, slug, description, content, image, url, source_name, source_json, category, author, published_at, status, created_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)
      `).bind(
        id,
        article.title,
        article.slug,
        article.description,
        article.content,
        article.image,
        article.url,
        article.source?.name || 'NewsReader',
        JSON.stringify(article.source || { name: 'NewsReader' }),
        article.category,
        article.author,
        article.publishedAt,
        article.status,
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    default:
      throw new HttpError(404, 'Resource not found.', 'RESOURCE_NOT_FOUND');
  }
}

async function updateAdminResource(c, resource, id, body) {
  const db = c.env.NEWSREADER_DB;
  const current = await getAdminResourceRow(db, resource, id);
  if (!current) {
    throw new HttpError(404, `${resource} record not found.`, 'RESOURCE_NOT_FOUND');
  }
  const value = sanitizeManagedFields(body);
  const timestamp = nowIso();

  switch (resource) {
    case 'users': {
      const row = await db.prepare('SELECT * FROM users WHERE id = ?1').bind(id).first();
      const email = value.email ? String(value.email).trim().toLowerCase() : row.email;
      if (value.email) {
        const duplicate = await db.prepare('SELECT id FROM users WHERE email = ?1 AND id <> ?2').bind(email, id).first();
        if (duplicate) {
          throw new HttpError(409, 'An account with that email already exists.', 'EMAIL_IN_USE');
        }
      }
      const passwordHash = value.password ? await bcrypt.hash(String(value.password), 12) : row.password_hash;
      await db.prepare(`
        UPDATE users
        SET name = ?2, email = ?3, password_hash = ?4, role = ?5, status = ?6, avatar_url = ?7, preferences_json = ?8, updated_at = ?9
        WHERE id = ?1
      `).bind(
        id,
        String(value.name || value.fullName || row.name).trim(),
        email,
        passwordHash,
        String(value.role || row.role),
        String(value.status || row.status),
        value.avatarUrl !== undefined ? value.avatarUrl : row.avatar_url,
        JSON.stringify(value.preferences !== undefined ? value.preferences : jsonValue(row.preferences_json, {})),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'categories': {
      const slug = value.slug || value.name ? slugify(value.slug || value.name) : current.slug;
      if (slug !== current.slug) {
        const duplicate = await db.prepare('SELECT id FROM categories WHERE slug = ?1 AND id <> ?2').bind(slug, id).first();
        if (duplicate) {
          throw new HttpError(409, 'A category with that slug already exists.', 'SLUG_IN_USE');
        }
      }
      await db.prepare(`
        UPDATE categories
        SET name = ?2, slug = ?3, active = ?4, sort_order = ?5, updated_at = ?6
        WHERE id = ?1
      `).bind(
        id,
        String(value.name || current.name).trim(),
        slug,
        value.active === undefined ? (current.active ? 1 : 0) : value.active ? 1 : 0,
        Number(value.order ?? value.sortOrder ?? current.order ?? 0),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'comments': {
      await db.prepare(`
        UPDATE comments
        SET article_slug = ?2, user_name = ?3, body = ?4, status = ?5, updated_at = ?6
        WHERE id = ?1
      `).bind(
        id,
        String(value.articleSlug || current.articleSlug).trim(),
        String(value.userName || current.userName).trim(),
        String(value.body || current.body).trim(),
        String(value.status || current.status),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'sources': {
      const payload = { ...current, ...value };
      await db.prepare(`
        UPDATE sources
        SET name = ?2, slug = ?3, site_url = ?4, api_url = ?5, active = ?6, data_json = ?7, updated_at = ?8
        WHERE id = ?1
      `).bind(
        id,
        String(payload.name || '').trim(),
        slugify(payload.slug || payload.name),
        payload.siteUrl || null,
        payload.apiUrl || null,
        payload.active === false ? 0 : 1,
        JSON.stringify(payload),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'newsletter': {
      const email = String(value.email || current.email).trim().toLowerCase();
      if (email !== current.email) {
        const duplicate = await db.prepare('SELECT id FROM newsletter WHERE email = ?1 AND id <> ?2').bind(email, id).first();
        if (duplicate) {
          throw new HttpError(409, 'Subscriber email already exists.', 'EMAIL_IN_USE');
        }
      }
      await db.prepare(`
        UPDATE newsletter
        SET email = ?2, name = ?3, status = ?4, preferences_json = ?5, updated_at = ?6
        WHERE id = ?1
      `).bind(
        id,
        email,
        String(value.name ?? current.name ?? '').trim(),
        String(value.status || current.status),
        JSON.stringify(value.preferences !== undefined ? value.preferences : current.preferences),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'reports': {
      await db.prepare(`
        UPDATE reports
        SET article_slug = ?2, article_url = ?3, reason = ?4, status = ?5, updated_at = ?6
        WHERE id = ?1
      `).bind(
        id,
        String(value.articleSlug ?? current.articleSlug ?? '').slice(0, 240),
        String(value.articleUrl ?? current.articleUrl ?? '').slice(0, 1000),
        String(value.reason || current.reason).trim().slice(0, 500),
        String(value.status || current.status),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'advertisements': {
      const payload = { ...current, ...value };
      await db.prepare(`
        UPDATE advertisements
        SET name = ?2, status = ?3, data_json = ?4, updated_at = ?5
        WHERE id = ?1
      `).bind(
        id,
        String(payload.name || payload.title || '').trim(),
        String(payload.status || 'draft'),
        JSON.stringify(payload),
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    case 'articles': {
      const row = await db.prepare('SELECT * FROM articles WHERE id = ?1').bind(id).first();
      const article = normalizeArticle(value, articleFromRow(row));
      const duplicate = await db.prepare('SELECT id FROM articles WHERE slug = ?1 AND id <> ?2').bind(article.slug, id).first();
      if (duplicate) {
        throw new HttpError(409, 'An article with that slug already exists.', 'SLUG_IN_USE');
      }
      await db.prepare(`
        UPDATE articles
        SET title = ?2, slug = ?3, description = ?4, content = ?5, image = ?6, url = ?7, source_name = ?8, source_json = ?9,
            category = ?10, author = ?11, published_at = ?12, status = ?13, updated_at = ?14
        WHERE id = ?1
      `).bind(
        id,
        article.title,
        article.slug,
        article.description,
        article.content,
        article.image,
        article.url,
        article.source?.name || 'NewsReader',
        JSON.stringify(article.source || { name: 'NewsReader' }),
        article.category,
        article.author,
        article.publishedAt,
        article.status,
        timestamp
      ).run();
      return getAdminResourceRow(db, resource, id);
    }
    default:
      throw new HttpError(404, 'Resource not found.', 'RESOURCE_NOT_FOUND');
  }
}

async function deleteAdminResource(c, resource, id) {
  const db = c.env.NEWSREADER_DB;
  if (resource === 'users') {
    const currentUser = c.get('user');
    if (currentUser?.id === id) {
      throw new HttpError(400, 'You cannot delete your own administrator account.', 'SELF_DELETE_FORBIDDEN');
    }
  }
  const table = resourceTables[resource];
  if (!table) {
    throw new HttpError(404, 'Resource not found.', 'RESOURCE_NOT_FOUND');
  }
  const result = await db.prepare(`DELETE FROM ${table} WHERE id = ?1`).bind(id).run();
  if (!result.success || Number(result.meta?.changes || 0) === 0) {
    throw new HttpError(404, `${resource} record not found.`, 'RESOURCE_NOT_FOUND');
  }
}

app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
}));

app.onError((error, c) => {
  if (error instanceof HttpError) {
    return sendError(c, error.status, error.message, error.code, error.details);
  }
  return sendError(c, 500, 'The request could not be completed.');
});

app.notFound((c) => sendError(c, 404, 'Route not found.', 'NOT_FOUND'));

app.get('/api/health', async (c) => {
  await ensureAdminSeed(c.env);
  return sendSuccess(c, { status: 'ok' });
});

app.get('/api/news/top-headlines', async (c) => {
  const query = assertQuery(c, newsTopHeadlinesSchema);
  const data = await requestNews(c.env, 'top-headlines', query);
  return c.json({ success: true, ...data });
});

app.get('/api/news/search', async (c) => {
  const query = assertQuery(c, newsSearchSchema);
  const data = await requestNews(c.env, 'search', query);
  return c.json({ success: true, ...data });
});

app.get('/api/categories', async (c) => {
  await ensureAdminSeed(c.env);
  const rows = await c.env.NEWSREADER_DB.prepare(`
    SELECT * FROM categories
    WHERE active <> 0
    ORDER BY sort_order ASC, name ASC
  `).all();
  return sendSuccess(c, { categories: (rows.results || []).map(categoryFromRow) });
});

app.post('/api/newsletter', async (c) => {
  const payload = await assertJson(c, newsletterSchema);
  const existing = await c.env.NEWSREADER_DB.prepare('SELECT * FROM newsletter WHERE email = ?1').bind(payload.email).first();
  const timestamp = nowIso();
  if (existing) {
    await c.env.NEWSREADER_DB.prepare(`
      UPDATE newsletter
      SET name = ?2, status = 'active', preferences_json = ?3, updated_at = ?4
      WHERE id = ?1
    `).bind(
      existing.id,
      payload.name || existing.name || '',
      JSON.stringify(payload.preferences || jsonValue(existing.preferences_json, {})),
      timestamp
    ).run();
    return sendSuccess(c, { message: 'Subscription is active.', subscriber: { email: payload.email, status: 'active' } });
  }
  await c.env.NEWSREADER_DB.prepare(`
    INSERT INTO newsletter (id, email, name, status, preferences_json, created_at)
    VALUES (?1, ?2, ?3, 'active', ?4, ?5)
  `).bind(
    crypto.randomUUID(),
    payload.email,
    payload.name || '',
    JSON.stringify(payload.preferences || {}),
    timestamp
  ).run();
  return sendSuccess(c, { message: 'Subscribed successfully.', subscriber: { email: payload.email, status: 'active' } }, 201);
});

app.post('/api/auth/register', async (c) => {
  const payload = await assertJson(c, registerSchema);
  await ensureAdminSeed(c.env);
  const existing = await c.env.NEWSREADER_DB.prepare('SELECT id FROM users WHERE email = ?1').bind(payload.email).first();
  if (existing) {
    throw new HttpError(409, 'An account with that email already exists.', 'EMAIL_IN_USE');
  }
  const timestamp = nowIso();
  const id = crypto.randomUUID();
  const passwordHash = await bcrypt.hash(payload.password, 12);
  await c.env.NEWSREADER_DB.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, status, preferences_json, created_at)
    VALUES (?1, ?2, ?3, ?4, 'user', 'active', ?5, ?6)
  `).bind(
    id,
    String(payload.name || payload.fullName).trim(),
    payload.email,
    passwordHash,
    JSON.stringify({}),
    timestamp
  ).run();
  const user = await c.env.NEWSREADER_DB.prepare('SELECT * FROM users WHERE id = ?1').bind(id).first();
  const token = await sign({ sub: id, email: payload.email, role: 'user', exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 }, c.env.JWT_SECRET);
  return sendSuccess(c, { user: publicUser(user), token }, 201);
});

app.post('/api/auth/login', async (c) => {
  const payload = await assertJson(c, loginSchema);
  await ensureAdminSeed(c.env);
  const user = await c.env.NEWSREADER_DB.prepare('SELECT * FROM users WHERE email = ?1').bind(payload.email).first();
  const valid = user && user.status !== 'suspended' && user.status !== 'deleted'
    ? await bcrypt.compare(payload.password, user.password_hash)
    : false;
  if (!valid) {
    throw new HttpError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }
  const token = await sign({ sub: user.id, email: user.email, role: user.role, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 }, c.env.JWT_SECRET);
  return sendSuccess(c, { user: publicUser(user), token });
});

app.post('/api/auth/forgot-password', async (c) => {
  await assertJson(c, forgotPasswordSchema);
  return sendSuccess(c, { message: 'If an account exists for that email, password reset instructions will be sent.' });
});

app.get('/api/auth/me', async (c) => {
  const user = await authenticate(c);
  return sendSuccess(c, { user: publicUser(user) });
});

app.get('/api/articles', async (c) => {
  const query = assertQuery(c, articleListSchema);
  const params = [];
  const conditions = [`status = 'published'`];
  if (query.q) {
    const needle = `%${query.q.toLowerCase()}%`;
    conditions.push('(lower(title) LIKE ? OR lower(description) LIKE ? OR lower(content) LIKE ?)');
    params.push(needle, needle, needle);
  }
  if (query.category) {
    conditions.push('lower(category) = ?');
    params.push(query.category.toLowerCase());
  }
  if (query.source) {
    conditions.push('lower(source_name) = ?');
    params.push(query.source.toLowerCase());
  }
  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { page, limit, start } = getPagination(query);
  const total = await countValue(c.env.NEWSREADER_DB.prepare(`SELECT COUNT(*) AS count FROM articles ${whereClause}`).bind(...params));
  const rows = await c.env.NEWSREADER_DB.prepare(`
    SELECT * FROM articles
    ${whereClause}
    ORDER BY COALESCE(published_at, created_at) DESC
    LIMIT ? OFFSET ?
  `).bind(...params, limit, start).all();
  return sendSuccess(c, {
    articles: (rows.results || []).map(articleFromRow),
    pagination: paginationMeta(total, page, limit),
  });
});

app.get('/api/articles/:slug', async (c) => {
  const row = await c.env.NEWSREADER_DB.prepare(`
    SELECT * FROM articles
    WHERE slug = ?1 AND status = 'published'
  `).bind(c.req.param('slug')).first();
  if (!row) {
    throw new HttpError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
  }
  return sendSuccess(c, { article: articleFromRow(row) });
});

app.get('/api/articles/:slug/comments', async (c) => {
  const rows = await c.env.NEWSREADER_DB.prepare(`
    SELECT * FROM comments
    WHERE article_slug = ?1 AND status <> 'hidden'
    ORDER BY created_at ASC
  `).bind(c.req.param('slug')).all();
  return sendSuccess(c, { comments: (rows.results || []).map(commentFromRow) });
});

app.post('/api/articles/:slug/comments', async (c) => {
  const user = await authenticate(c);
  const payload = await assertJson(c, commentSchema);
  const id = crypto.randomUUID();
  const timestamp = nowIso();
  await c.env.NEWSREADER_DB.prepare(`
    INSERT INTO comments (id, article_slug, user_id, user_name, body, status, created_at)
    VALUES (?1, ?2, ?3, ?4, ?5, 'published', ?6)
  `).bind(id, c.req.param('slug'), user.id, user.name, payload.body, timestamp).run();
  const row = await c.env.NEWSREADER_DB.prepare('SELECT * FROM comments WHERE id = ?1').bind(id).first();
  return sendSuccess(c, { comment: commentFromRow(row) }, 201);
});

app.get('/api/bookmarks', async (c) => {
  const user = await authenticate(c);
  const result = await listRows(
    c,
    'SELECT COUNT(*) AS count FROM bookmarks WHERE user_id = ?1',
    'SELECT * FROM bookmarks WHERE user_id = ?1 ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [user.id],
    bookmarkFromRow
  );
  return sendSuccess(c, {
    bookmarks: result.items.map((record) => record.article),
    items: result.items,
    pagination: result.pagination,
  });
});

app.post('/api/bookmarks', async (c) => {
  const user = await authenticate(c);
  const body = await c.req.json().catch(() => ({}));
  const article = articleSnapshot(body.article || body);
  const key = articleKey(article);
  const existing = await c.env.NEWSREADER_DB.prepare(`
    SELECT * FROM bookmarks
    WHERE user_id = ?1 AND article_key = ?2
  `).bind(user.id, key).first();
  if (existing) {
    const bookmark = bookmarkFromRow(existing);
    return sendSuccess(c, { bookmark, article: bookmark.article });
  }
  const id = crypto.randomUUID();
  const timestamp = nowIso();
  await c.env.NEWSREADER_DB.prepare(`
    INSERT INTO bookmarks (id, user_id, article_key, article_json, created_at)
    VALUES (?1, ?2, ?3, ?4, ?5)
  `).bind(id, user.id, key, JSON.stringify(article), timestamp).run();
  const row = await c.env.NEWSREADER_DB.prepare('SELECT * FROM bookmarks WHERE id = ?1').bind(id).first();
  const bookmark = bookmarkFromRow(row);
  return sendSuccess(c, { bookmark, article }, 201);
});

app.delete('/api/bookmarks/:id', async (c) => {
  const user = await authenticate(c);
  const key = decodeURIComponent(c.req.param('id'));
  const record = await c.env.NEWSREADER_DB.prepare(`
    SELECT * FROM bookmarks
    WHERE user_id = ?1 AND (id = ?2 OR article_key = ?2)
  `).bind(user.id, key).first();
  if (!record) {
    throw new HttpError(404, 'Bookmark not found.', 'BOOKMARK_NOT_FOUND');
  }
  await c.env.NEWSREADER_DB.prepare('DELETE FROM bookmarks WHERE id = ?1').bind(record.id).run();
  return sendSuccess(c, { message: 'Bookmark removed.' });
});

app.get('/api/history', async (c) => {
  const user = await authenticate(c);
  const result = await listRows(
    c,
    'SELECT COUNT(*) AS count FROM history WHERE user_id = ?1',
    'SELECT * FROM history WHERE user_id = ?1 ORDER BY COALESCE(viewed_at, created_at) DESC LIMIT ? OFFSET ?',
    [user.id],
    historyFromRow
  );
  return sendSuccess(c, { history: result.items, pagination: result.pagination });
});

app.post('/api/history', async (c) => {
  const user = await authenticate(c);
  const body = await c.req.json().catch(() => ({}));
  const article = articleSnapshot(body.article || body);
  const id = crypto.randomUUID();
  const timestamp = nowIso();
  await c.env.NEWSREADER_DB.prepare(`
    INSERT INTO history (id, user_id, article_key, article_json, viewed_at, created_at)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6)
  `).bind(id, user.id, articleKey(article), JSON.stringify(article), timestamp, timestamp).run();
  const row = await c.env.NEWSREADER_DB.prepare('SELECT * FROM history WHERE id = ?1').bind(id).first();
  return sendSuccess(c, { history: historyFromRow(row) }, 201);
});

app.delete('/api/history', async (c) => {
  const user = await authenticate(c);
  await c.env.NEWSREADER_DB.prepare('DELETE FROM history WHERE user_id = ?1').bind(user.id).run();
  return sendSuccess(c, { message: 'Reading history cleared.' });
});

app.delete('/api/history/:id', async (c) => {
  const user = await authenticate(c);
  const record = await c.env.NEWSREADER_DB.prepare('SELECT id FROM history WHERE user_id = ?1 AND id = ?2').bind(user.id, c.req.param('id')).first();
  if (!record) {
    throw new HttpError(404, 'History item not found.', 'HISTORY_NOT_FOUND');
  }
  await c.env.NEWSREADER_DB.prepare('DELETE FROM history WHERE id = ?1').bind(record.id).run();
  return sendSuccess(c, { message: 'History item deleted.' });
});

app.get('/api/profile', async (c) => {
  const user = await authenticate(c);
  return sendSuccess(c, { user: publicUser(user) });
});

app.patch('/api/profile', async (c) => {
  const user = await authenticate(c);
  const payload = await assertJson(c, profileSchema);
  const name = payload.name || payload.fullName || user.name;
  const avatarUrl = payload.avatarUrl !== undefined ? payload.avatarUrl : user.avatar_url;
  const preferences = payload.preferences !== undefined ? payload.preferences : jsonValue(user.preferences_json, {});
  const timestamp = nowIso();
  await c.env.NEWSREADER_DB.prepare(`
    UPDATE users
    SET name = ?2, avatar_url = ?3, preferences_json = ?4, updated_at = ?5
    WHERE id = ?1
  `).bind(user.id, name.trim(), avatarUrl, JSON.stringify(preferences), timestamp).run();
  const updated = await c.env.NEWSREADER_DB.prepare('SELECT * FROM users WHERE id = ?1').bind(user.id).first();
  return sendSuccess(c, { user: publicUser(updated) });
});

app.post('/api/reports', async (c) => {
  const user = await authenticate(c);
  const payload = await assertJson(c, reportSchema);
  const id = crypto.randomUUID();
  const timestamp = nowIso();
  await c.env.NEWSREADER_DB.prepare(`
    INSERT INTO reports (id, user_id, article_slug, article_url, reason, status, created_at)
    VALUES (?1, ?2, ?3, ?4, ?5, 'open', ?6)
  `).bind(
    id,
    user.id,
    String(payload.articleSlug || '').slice(0, 240),
    String(payload.articleUrl || '').slice(0, 1000),
    payload.reason,
    timestamp
  ).run();
  const row = await c.env.NEWSREADER_DB.prepare('SELECT * FROM reports WHERE id = ?1').bind(id).first();
  return sendSuccess(c, { report: reportFromRow(row) }, 201);
});

app.get('/api/admin/stats', async (c) => {
  await authenticate(c, true);
  const db = c.env.NEWSREADER_DB;
  const counts = {
    users: await countValue(db.prepare('SELECT COUNT(*) AS count FROM users')),
    articles: await countValue(db.prepare('SELECT COUNT(*) AS count FROM articles')),
    categories: await countValue(db.prepare('SELECT COUNT(*) AS count FROM categories')),
    bookmarks: await countValue(db.prepare('SELECT COUNT(*) AS count FROM bookmarks')),
    history: await countValue(db.prepare('SELECT COUNT(*) AS count FROM history')),
    comments: await countValue(db.prepare('SELECT COUNT(*) AS count FROM comments')),
    sources: await countValue(db.prepare('SELECT COUNT(*) AS count FROM sources')),
    newsletter: await countValue(db.prepare('SELECT COUNT(*) AS count FROM newsletter')),
    reports: await countValue(db.prepare('SELECT COUNT(*) AS count FROM reports')),
    advertisements: await countValue(db.prepare('SELECT COUNT(*) AS count FROM advertisements')),
    settings: 1,
    publishedArticles: await countValue(db.prepare(`SELECT COUNT(*) AS count FROM articles WHERE status = 'published'`)),
    activeNewsletterSubscribers: await countValue(db.prepare(`SELECT COUNT(*) AS count FROM newsletter WHERE status = 'active'`)),
  };
  return sendSuccess(c, { counts, generatedAt: nowIso() });
});

app.get('/api/admin/settings', async (c) => {
  await authenticate(c, true);
  const row = await c.env.NEWSREADER_DB.prepare(`SELECT value_json FROM settings WHERE key = 'site'`).first();
  return sendSuccess(c, { settings: jsonValue(row?.value_json, defaultSettings) });
});

app.patch('/api/admin/settings', async (c) => {
  await authenticate(c, true);
  const payload = sanitizeManagedFields(await c.req.json().catch(() => ({})));
  const currentRow = await c.env.NEWSREADER_DB.prepare(`SELECT value_json FROM settings WHERE key = 'site'`).first();
  const settings = { ...jsonValue(currentRow?.value_json, defaultSettings), ...payload };
  await c.env.NEWSREADER_DB.prepare(`
    INSERT INTO settings (key, value_json, updated_at)
    VALUES ('site', ?1, ?2)
    ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
  `).bind(JSON.stringify(settings), nowIso()).run();
  return sendSuccess(c, { settings });
});

app.get('/api/admin/:resource', async (c) => {
  await authenticate(c, true);
  const resource = c.req.param('resource');
  switch (resource) {
    case 'users': {
      const result = await listRows(
        c,
        'SELECT COUNT(*) AS count FROM users',
        'SELECT * FROM users ORDER BY COALESCE(updated_at, created_at) DESC LIMIT ? OFFSET ?',
        [],
        publicUser
      );
      return sendSuccess(c, { items: result.items, pagination: result.pagination });
    }
    case 'categories': {
      const result = await listRows(
        c,
        'SELECT COUNT(*) AS count FROM categories',
        'SELECT * FROM categories ORDER BY COALESCE(updated_at, created_at) DESC LIMIT ? OFFSET ?',
        [],
        categoryFromRow
      );
      return sendSuccess(c, { items: result.items, pagination: result.pagination });
    }
    case 'comments': {
      const result = await listRows(
        c,
        'SELECT COUNT(*) AS count FROM comments',
        'SELECT * FROM comments ORDER BY COALESCE(updated_at, created_at) DESC LIMIT ? OFFSET ?',
        [],
        commentFromRow
      );
      return sendSuccess(c, { items: result.items, pagination: result.pagination });
    }
    case 'sources': {
      const result = await listRows(
        c,
        'SELECT COUNT(*) AS count FROM sources',
        'SELECT * FROM sources ORDER BY COALESCE(updated_at, created_at) DESC LIMIT ? OFFSET ?',
        [],
        sourceFromRow
      );
      return sendSuccess(c, { items: result.items, pagination: result.pagination });
    }
    case 'newsletter': {
      const result = await listRows(
        c,
        'SELECT COUNT(*) AS count FROM newsletter',
        'SELECT * FROM newsletter ORDER BY COALESCE(updated_at, created_at) DESC LIMIT ? OFFSET ?',
        [],
        newsletterFromRow
      );
      return sendSuccess(c, { items: result.items, pagination: result.pagination });
    }
    case 'reports': {
      const result = await listRows(
        c,
        'SELECT COUNT(*) AS count FROM reports',
        'SELECT * FROM reports ORDER BY COALESCE(updated_at, created_at) DESC LIMIT ? OFFSET ?',
        [],
        reportFromRow
      );
      return sendSuccess(c, { items: result.items, pagination: result.pagination });
    }
    case 'advertisements': {
      const result = await listRows(
        c,
        'SELECT COUNT(*) AS count FROM advertisements',
        'SELECT * FROM advertisements ORDER BY COALESCE(updated_at, created_at) DESC LIMIT ? OFFSET ?',
        [],
        advertisementFromRow
      );
      return sendSuccess(c, { items: result.items, pagination: result.pagination });
    }
    case 'articles': {
      const result = await listRows(
        c,
        'SELECT COUNT(*) AS count FROM articles',
        'SELECT * FROM articles ORDER BY COALESCE(updated_at, created_at) DESC LIMIT ? OFFSET ?',
        [],
        articleFromRow
      );
      return sendSuccess(c, { items: result.items, pagination: result.pagination });
    }
    default:
      throw new HttpError(404, 'Resource not found.', 'RESOURCE_NOT_FOUND');
  }
});

app.post('/api/admin/:resource', async (c) => {
  await authenticate(c, true);
  const resource = c.req.param('resource');
  const body = await c.req.json().catch(() => ({}));
  const item = await createAdminResource(c, resource, body);
  return sendSuccess(c, { item }, 201);
});

app.get('/api/admin/:resource/:id', async (c) => {
  await authenticate(c, true);
  const item = await getAdminResourceRow(c.env.NEWSREADER_DB, c.req.param('resource'), c.req.param('id'));
  if (!item) {
    throw new HttpError(404, `${c.req.param('resource')} record not found.`, 'RESOURCE_NOT_FOUND');
  }
  return sendSuccess(c, { item });
});

app.patch('/api/admin/:resource/:id', async (c) => {
  await authenticate(c, true);
  const item = await updateAdminResource(c, c.req.param('resource'), c.req.param('id'), await c.req.json().catch(() => ({})));
  return sendSuccess(c, { item });
});

app.delete('/api/admin/:resource/:id', async (c) => {
  await authenticate(c, true);
  await deleteAdminResource(c, c.req.param('resource'), c.req.param('id'));
  return sendSuccess(c, { message: `${c.req.param('resource')} record deleted.` });
});

export default app;

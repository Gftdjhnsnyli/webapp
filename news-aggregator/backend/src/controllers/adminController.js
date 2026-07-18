const bcrypt = require('bcryptjs');
const { store } = require('../models/store');
const { publicUser } = require('../models/serializers');
const { normalizeArticle } = require('../utils/articles');
const { AppError, sendSuccess } = require('../utils/http');
const { paginate } = require('../utils/pagination');
const slugify = require('../utils/slugify');

function safeResourceRecords(resource, records) {
  return resource === 'users' ? records.map(publicUser) : records;
}

function list(req, res, resource) {
  const records = store.read(resource).sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
  const page = paginate(safeResourceRecords(resource, records), req.query);
  return sendSuccess(res, { items: page.items, pagination: page.pagination });
}

function get(req, res, resource) {
  const record = store.read(resource).find((item) => item.id === req.params.id);
  if (!record) throw new AppError(404, `${resource} record not found.`, 'RESOURCE_NOT_FOUND');
  return sendSuccess(res, { item: resource === 'users' ? publicUser(record) : record });
}

function withoutManagedFields(value) {
  const result = { ...value };
  delete result.id;
  delete result.createdAt;
  delete result.updatedAt;
  delete result.passwordHash;
  return result;
}

async function prepareCreate(resource, body) {
  const value = withoutManagedFields(body);
  if (resource === 'articles') {
    const article = normalizeArticle(value);
    if (!article.title) throw new AppError(400, 'Article title is required.', 'VALIDATION_ERROR');
    if (store.read('articles').some((item) => item.slug === article.slug)) throw new AppError(409, 'An article with that slug already exists.', 'SLUG_IN_USE');
    return article;
  }
  if (resource === 'users') {
    if (!value.email || !value.password) throw new AppError(400, 'User email and password are required.', 'VALIDATION_ERROR');
    const email = String(value.email).trim().toLowerCase();
    if (store.read('users').some((item) => item.email === email)) throw new AppError(409, 'An account with that email already exists.', 'EMAIL_IN_USE');
    const { password, ...user } = value;
    return { ...user, email, name: user.name || user.fullName || email, passwordHash: await bcrypt.hash(String(password), 12), role: user.role || 'user', status: user.status || 'active' };
  }
  if (resource === 'categories') {
    value.slug = slugify(value.slug || value.name);
    if (!value.name || !value.slug) throw new AppError(400, 'Category name is required.', 'VALIDATION_ERROR');
  }
  if (resource === 'newsletter' && value.email) value.email = String(value.email).trim().toLowerCase();
  return value;
}

async function create(req, res, resource) {
  const record = store.create(resource, await prepareCreate(resource, req.body));
  return sendSuccess(res, { item: resource === 'users' ? publicUser(record) : record }, 201);
}

async function update(req, res, resource) {
  const current = store.read(resource).find((item) => item.id === req.params.id);
  if (!current) throw new AppError(404, `${resource} record not found.`, 'RESOURCE_NOT_FOUND');
  const value = withoutManagedFields(req.body);
  if (resource === 'users') {
    if (value.email) value.email = String(value.email).trim().toLowerCase();
    if (value.password) {
      value.passwordHash = await bcrypt.hash(String(value.password), 12);
      delete value.password;
    }
  }
  if (resource === 'articles') {
    const article = normalizeArticle(value, current);
    const duplicate = store.read('articles').some((item) => item.id !== current.id && item.slug === article.slug);
    if (duplicate) throw new AppError(409, 'An article with that slug already exists.', 'SLUG_IN_USE');
    Object.assign(value, article);
  }
  if (resource === 'categories' && (value.slug || value.name)) value.slug = slugify(value.slug || value.name);
  const record = store.update(resource, current.id, value);
  return sendSuccess(res, { item: resource === 'users' ? publicUser(record) : record });
}

function remove(req, res, resource) {
  if (resource === 'users' && req.params.id === req.user.id) throw new AppError(400, 'You cannot delete your own administrator account.', 'SELF_DELETE_FORBIDDEN');
  if (!store.remove(resource, req.params.id)) throw new AppError(404, `${resource} record not found.`, 'RESOURCE_NOT_FOUND');
  return sendSuccess(res, { message: `${resource} record deleted.` });
}

function getSettings(req, res) {
  return sendSuccess(res, { settings: store.read('settings') });
}

function updateSettings(req, res) {
  const current = store.read('settings');
  const settings = store.write('settings', { ...current, ...withoutManagedFields(req.body), updatedAt: new Date().toISOString() });
  return sendSuccess(res, { settings });
}

function stats(req, res) {
  const counts = {};
  for (const resource of ['users', 'articles', 'categories', 'bookmarks', 'history', 'comments', 'sources', 'newsletter', 'reports', 'advertisements']) {
    counts[resource] = store.read(resource).length;
  }
  counts.settings = 1;
  counts.publishedArticles = store.read('articles').filter((article) => article.status === 'published').length;
  counts.activeNewsletterSubscribers = store.read('newsletter').filter((subscriber) => subscriber.status === 'active').length;
  return sendSuccess(res, { counts, generatedAt: new Date().toISOString() });
}

module.exports = { create, get, getSettings, list, remove, stats, update, updateSettings };

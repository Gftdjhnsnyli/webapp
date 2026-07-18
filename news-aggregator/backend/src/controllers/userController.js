const { store } = require('../models/store');
const { publicUser } = require('../models/serializers');
const { articleKey } = require('../utils/articles');
const { AppError, sendSuccess } = require('../utils/http');
const { paginate } = require('../utils/pagination');

function articleSnapshot(value) {
  const article = value && typeof value === 'object' ? value : {};
  if (!article.title || (!article.id && !article.url && !article.slug)) {
    throw new AppError(400, 'A titled article with an id, URL, or slug is required.', 'VALIDATION_ERROR');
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
  };
}

function getBookmarks(req, res) {
  const records = store.read('bookmarks').filter((record) => record.userId === req.user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const page = paginate(records, req.query);
  return sendSuccess(res, { bookmarks: page.items.map((record) => record.article), items: page.items, pagination: page.pagination });
}

function addBookmark(req, res) {
  const article = articleSnapshot(req.body.article || req.body);
  const key = articleKey(article);
  const existing = store.read('bookmarks').find((record) => record.userId === req.user.id && record.articleKey === key);
  if (existing) return sendSuccess(res, { bookmark: existing, article: existing.article });
  const bookmark = store.create('bookmarks', { userId: req.user.id, articleKey: key, article });
  return sendSuccess(res, { bookmark, article }, 201);
}

function removeBookmark(req, res) {
  const key = decodeURIComponent(req.params.id);
  const records = store.read('bookmarks');
  const record = records.find((item) => item.userId === req.user.id && (item.id === key || item.articleKey === key));
  if (!record) throw new AppError(404, 'Bookmark not found.', 'BOOKMARK_NOT_FOUND');
  store.remove('bookmarks', record.id);
  return sendSuccess(res, { message: 'Bookmark removed.' });
}

function getHistory(req, res) {
  const records = store.read('history').filter((record) => record.userId === req.user.id).sort((a, b) => new Date(b.viewedAt || b.createdAt) - new Date(a.viewedAt || a.createdAt));
  const page = paginate(records, req.query);
  return sendSuccess(res, { history: page.items, pagination: page.pagination });
}

function addHistory(req, res) {
  const article = articleSnapshot(req.body.article || req.body);
  const record = store.create('history', { userId: req.user.id, articleKey: articleKey(article), article, viewedAt: new Date().toISOString() });
  return sendSuccess(res, { history: record }, 201);
}

function clearHistory(req, res) {
  const records = store.read('history');
  store.write('history', records.filter((record) => record.userId !== req.user.id));
  return sendSuccess(res, { message: 'Reading history cleared.' });
}

function deleteHistoryItem(req, res) {
  const record = store.read('history').find((item) => item.userId === req.user.id && item.id === req.params.id);
  if (!record) throw new AppError(404, 'History item not found.', 'HISTORY_NOT_FOUND');
  store.remove('history', record.id);
  return sendSuccess(res, { message: 'History item deleted.' });
}

function getProfile(req, res) {
  return sendSuccess(res, { user: publicUser(req.user) });
}

function updateProfile(req, res) {
  const changes = {};
  if (req.body.name || req.body.fullName) changes.name = (req.body.name || req.body.fullName).trim();
  if (req.body.avatarUrl !== undefined) changes.avatarUrl = req.body.avatarUrl;
  if (req.body.preferences !== undefined) changes.preferences = req.body.preferences;
  const updated = store.update('users', req.user.id, changes);
  return sendSuccess(res, { user: publicUser(updated) });
}

module.exports = { addBookmark, addHistory, clearHistory, deleteHistoryItem, getBookmarks, getHistory, getProfile, removeBookmark, updateProfile };

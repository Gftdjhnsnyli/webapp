const { store } = require('../models/store');
const { AppError, sendSuccess } = require('../utils/http');
const { paginate } = require('../utils/pagination');
const { normalizeArticle } = require('../utils/articles');

function articleInput(body) {
  const value = { ...body };
  delete value.id;
  delete value.createdAt;
  delete value.updatedAt;
  return value;
}

function publicArticles(req, res) {
  const query = req.query;
  let articles = store.read('articles').filter((article) => article.status === 'published');
  if (query.q) {
    const needle = query.q.toLowerCase();
    articles = articles.filter((article) => `${article.title} ${article.description} ${article.content}`.toLowerCase().includes(needle));
  }
  if (query.category) articles = articles.filter((article) => String(article.category).toLowerCase() === query.category.toLowerCase());
  if (query.source) articles = articles.filter((article) => String(article.source?.name || '').toLowerCase() === query.source.toLowerCase());
  articles.sort((left, right) => new Date(right.publishedAt || right.createdAt) - new Date(left.publishedAt || left.createdAt));
  const page = paginate(articles, query);
  return sendSuccess(res, { articles: page.items, pagination: page.pagination });
}

function publicArticle(req, res) {
  const article = store.read('articles').find((candidate) => candidate.slug === req.params.slug && candidate.status === 'published');
  if (!article) throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
  return sendSuccess(res, { article });
}

function createAdminArticle(req, res) {
  const article = normalizeArticle(articleInput(req.body));
  if (!article.title) throw new AppError(400, 'Article title is required.', 'VALIDATION_ERROR');
  if (store.read('articles').some((candidate) => candidate.slug === article.slug)) {
    throw new AppError(409, 'An article with that slug already exists.', 'SLUG_IN_USE');
  }
  const created = store.create('articles', article);
  return sendSuccess(res, { article: created }, 201);
}

function updateAdminArticle(req, res) {
  const current = store.read('articles').find((article) => article.id === req.params.id);
  if (!current) throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
  const article = normalizeArticle(req.body, current);
  const duplicate = store.read('articles').some((candidate) => candidate.id !== current.id && candidate.slug === article.slug);
  if (duplicate) throw new AppError(409, 'An article with that slug already exists.', 'SLUG_IN_USE');
  const updated = store.update('articles', current.id, article);
  return sendSuccess(res, { article: updated });
}

function deleteAdminArticle(req, res) {
  if (!store.remove('articles', req.params.id)) throw new AppError(404, 'Article not found.', 'ARTICLE_NOT_FOUND');
  return sendSuccess(res, { message: 'Article deleted.' });
}

module.exports = { createAdminArticle, deleteAdminArticle, publicArticle, publicArticles, updateAdminArticle };

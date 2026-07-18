const slugify = require('./slugify');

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
    publishedAt: input.publishedAt ?? existing.publishedAt ?? new Date().toISOString(),
    status: input.status ?? existing.status ?? 'published',
  };
}

function articleKey(article) {
  return String(article.id || article.url || article.slug || article.title || 'article');
}

module.exports = { articleKey, normalizeArticle };

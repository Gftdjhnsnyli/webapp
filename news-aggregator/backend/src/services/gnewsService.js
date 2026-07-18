const config = require('../config');
const { AppError } = require('../utils/http');

const CACHE_TTL_MS = 60 * 1000;

class GNewsService {
  constructor() {
    this.cache = new Map();
    this.inFlight = new Map();
  }

  cacheKey(endpoint, params) {
    const normalized = Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .sort(([left], [right]) => left.localeCompare(right));
    return `${endpoint}:${JSON.stringify(normalized)}`;
  }

  async request(endpoint, params) {
    if (!config.gnewsApiKey) {
      throw new AppError(503, 'News provider is not configured.', 'NEWS_PROVIDER_UNAVAILABLE');
    }

    const key = this.cacheKey(endpoint, params);
    const cached = this.cache.get(key);
    if (cached && cached.expiresAt > Date.now()) return { ...cached.value, cached: true };
    if (cached) this.cache.delete(key);

    if (this.inFlight.has(key)) return this.inFlight.get(key);

    const requestPromise = this.fetchFromProvider(endpoint, params)
      .then((value) => {
        this.cache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, value });
        return { ...value, cached: false };
      })
      .finally(() => this.inFlight.delete(key));

    this.inFlight.set(key, requestPromise);
    return requestPromise;
  }

  async fetchFromProvider(endpoint, params) {
    const query = new URLSearchParams({ ...params, apikey: config.gnewsApiKey });
    const response = await fetch(`${config.gnewsBaseUrl}/${endpoint}?${query.toString()}`, {
      headers: { accept: 'application/json' },
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new AppError(response.status === 429 ? 429 : 502, 'News provider request failed.', 'NEWS_PROVIDER_ERROR');
    }
    return {
      articles: Array.isArray(payload?.articles) ? payload.articles : [],
      totalArticles: Number(payload?.totalArticles) || 0,
    };
  }

  topHeadlines(params) {
    return this.request('top-headlines', params);
  }

  search(params) {
    return this.request('search', params);
  }
}

module.exports = new GNewsService();

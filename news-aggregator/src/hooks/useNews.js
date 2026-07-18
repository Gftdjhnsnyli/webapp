import { useCallback, useState } from 'react';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

async function readResponse(response) {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.error?.message || 'News could not complete the request.');
  }
  return Array.isArray(payload?.articles) ? payload.articles : payload?.data?.articles || [];
}

export default function useNews() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const request = useCallback(async (endpoint, params) => {
    setLoading(true);
    setError('');

    try {
      const search = new URLSearchParams(params);
      const response = await fetch(`${API_BASE_URL}/news/${endpoint}?${search.toString()}`);
      const nextArticles = await readResponse(response);
      setArticles(nextArticles);
      return nextArticles;
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Unable to load news.';
      setArticles([]);
      setError(message);
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTopHeadlines = useCallback(
    (country = 'us') =>
      request('top-headlines', {
        category: 'general',
        lang: 'en',
        country: country.toLowerCase(),
        max: '10',
      }),
    [request]
  );

  const searchNews = useCallback(
    (query) => {
      const cleanQuery = typeof query === 'string' ? query.trim() : '';
      if (!cleanQuery) return fetchTopHeadlines('us');

      return request('search', {
        q: cleanQuery,
        lang: 'en',
        max: '10',
        sortby: 'publishedAt',
      });
    },
    [fetchTopHeadlines, request]
  );

  return { articles, loading, error, fetchTopHeadlines, searchNews };
}

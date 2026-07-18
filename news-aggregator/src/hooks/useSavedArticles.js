import { useEffect, useState } from 'react';

function articleKey(article) {
  return article?.id || article?.url;
}

export default function useSavedArticles(userId) {
  const [savedArticles, setSavedArticles] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const storageKey = userId ? `newsreader.saved-articles.${userId}` : null;

  useEffect(() => {
    setLoaded(false);
    if (!storageKey) {
      setSavedArticles([]);
      setLoaded(true);
      return undefined;
    }

    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
      setSavedArticles(Array.isArray(stored) ? stored : []);
    } catch {
      setSavedArticles([]);
    } finally {
      setLoaded(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (loaded && storageKey) localStorage.setItem(storageKey, JSON.stringify(savedArticles));
  }, [loaded, savedArticles, storageKey]);

  function isSaved(article) {
    const key = articleKey(article);
    return savedArticles.some((savedArticle) => articleKey(savedArticle) === key);
  }

  function toggleSaved(article) {
    if (!storageKey) return;
    const key = articleKey(article);
    setSavedArticles((current) =>
      current.some((savedArticle) => articleKey(savedArticle) === key)
        ? current.filter((savedArticle) => articleKey(savedArticle) !== key)
        : [article, ...current]
    );
  }

  return { savedArticles, isSaved, toggleSaved };
}

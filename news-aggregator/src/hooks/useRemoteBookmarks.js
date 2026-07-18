import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';

function key(article) {
  return article?.id || article?.url;
}

export default function useRemoteBookmarks() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);

  useEffect(() => {
    if (!token) {
      setRecords([]);
      return;
    }
    apiRequest('/bookmarks', { token }).then((data) => setRecords(data.items || [])).catch(() => setRecords([]));
  }, [token]);

  function isSaved(article) {
    return records.some((record) => key(record.article) === key(article));
  }

  async function toggle(article) {
    if (!user || !token) {
      navigate('/login', { state: { message: 'Sign in to save articles.' } });
      return;
    }
    const record = records.find((item) => key(item.article) === key(article));
    if (record) {
      await apiRequest(`/bookmarks/${record.id}`, { method: 'DELETE', token });
      setRecords((current) => current.filter((item) => item.id !== record.id));
    } else {
      const data = await apiRequest('/bookmarks', { method: 'POST', token, body: { article } });
      setRecords((current) => [data.bookmark, ...current]);
    }
  }

  return { isSaved, toggle };
}

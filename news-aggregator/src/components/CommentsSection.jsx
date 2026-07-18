import { MessageCircle, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

export default function CommentsSection({ slug, article }) {
  const { user, token } = useAuth();
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => { apiRequest(`/articles/${encodeURIComponent(slug)}/comments`).then((data) => setComments(data.comments || [])).catch(() => undefined); }, [slug]);
  async function submit(event) { event.preventDefault(); if (!token) return; try { const data = await apiRequest(`/articles/${encodeURIComponent(slug)}/comments`, { method: 'POST', token, body: { body } }); setComments((current) => [...current, data.comment]); setBody(''); } catch (error) { setMessage(error.message); } }
  async function report() { if (!token) { setMessage('Sign in to report content.'); return; } try { await apiRequest('/reports', { method: 'POST', token, body: { articleSlug: slug, articleUrl: article.url, reason: 'Reader report' } }); setMessage('Report submitted for review.'); } catch (error) { setMessage(error.message); } }
  return <section className="mt-14 border-t border-slate-200 pt-10 dark:border-slate-800"><div className="flex items-center gap-2"><MessageCircle size={20} className="text-cyan-600" /><h2 className="text-2xl font-black dark:text-white">Comments</h2></div>{user ? <form onSubmit={submit} className="mt-5 flex gap-2"><label htmlFor="comment" className="sr-only">Write a comment</label><input id="comment" required maxLength={1000} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Add a thoughtful comment" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white" /><button className="rounded-xl bg-ink px-4 text-white dark:bg-cyan-500 dark:text-slate-950"><Send size={17} /></button></form> : <p className="mt-4 text-sm text-slate-500"> <Link className="font-bold text-cyan-700" to="/login">Sign in</Link> to join the conversation.</p>}{message && <p className="mt-3 text-sm font-semibold text-cyan-700 dark:text-cyan-300">{message}</p>}<div className="mt-6 space-y-4">{comments.length ? comments.map((comment) => <div key={comment.id} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-900"><p className="text-xs font-black uppercase tracking-wider text-slate-400">{comment.userName}</p><p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{comment.body}</p></div>) : <p className="text-sm text-slate-400">No comments yet.</p>}</div><button type="button" onClick={report} className="mt-7 text-xs font-bold text-slate-400 hover:text-red-600">Report content</button></section>;
}

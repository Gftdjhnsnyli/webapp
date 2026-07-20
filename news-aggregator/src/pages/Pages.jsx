import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Clock3, ExternalLink, FileText, Mail, Search, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react';
import ArticleReader from '../components/ArticleReader';
import BreakingTicker from '../components/BreakingTicker';
import NewsCard from '../components/NewsCard';
import useNews from '../hooks/useNews';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import useRemoteBookmarks from '../hooks/useRemoteBookmarks';
import ShareMenu from '../components/ShareMenu';
import CommentsSection from '../components/CommentsSection';

function LoadingGrid() {
  return <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-96 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />)}</div>;
}

function ArticleGrid({ articles }) {
  const [selected, setSelected] = useState(null);
  const { isSaved, toggle } = useRemoteBookmarks();
  if (!articles.length) return <EmptyState title="No stories found" message="Try another topic, source, or search term." />;
  return <><div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">{articles.map((article) => <NewsCard key={article.id || article.url} article={article} onSelect={setSelected} isSaved={isSaved(article)} canSave onToggleSaved={(item) => toggle(item).catch(() => undefined)} />)}</div><ArticleReader article={selected} onClose={() => setSelected(null)} /></>;
}

function EmptyState({ title, message }) {
  return <div className="rounded-3xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900/50"><FileText className="mx-auto text-slate-300 dark:text-slate-600" size={34} /><h2 className="mt-4 text-xl font-black dark:text-white">{title}</h2><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{message}</p></div>;
}

function SectionHeading({ eyebrow, title, link }) {
  return <div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">{eyebrow}</p><h2 className="mt-1 text-2xl font-black tracking-tight dark:text-white">{title}</h2></div>{link && <Link to={link.to} className="text-sm font-bold text-cyan-700 hover:text-cyan-500 dark:text-cyan-300">{link.label} →</Link>}</div>;
}

export function HomePage() {
  const { articles, loading, error, fetchTopHeadlines, searchNews } = useNews();
  const [selected, setSelected] = useState(null);
  useEffect(() => { fetchTopHeadlines('us').catch(() => undefined); }, [fetchTopHeadlines]);
  return <div><BreakingTicker articles={articles} /><section className="relative overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"><div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"><div className="grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]"><div><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-black uppercase tracking-widest text-cyan-700 dark:border-cyan-900 dark:bg-cyan-950/50 dark:text-cyan-300"><Sparkles size={14} /> The daily signal</div><h1 className="max-w-3xl text-5xl font-black leading-[.98] tracking-[-.05em] text-ink dark:text-white sm:text-7xl">The world, <span className="text-cyan-600 dark:text-cyan-400">clearly.</span></h1><p className="mt-6 max-w-xl text-lg leading-8 text-slate-500 dark:text-slate-400">A professional news reader for the stories shaping business, technology, culture, and life.</p><Link to="/latest" className="mt-8 inline-flex rounded-full bg-ink px-6 py-3.5 text-sm font-bold text-white transition hover:bg-cyan-700 dark:bg-cyan-500 dark:text-slate-950">Explore latest news →</Link></div><div className="rounded-3xl bg-slate-100 p-2 dark:bg-slate-900">{articles[0] ? <NewsCard article={articles[0]} onSelect={setSelected} /> : <div className="flex h-80 items-center justify-center text-sm font-bold text-slate-400">Featured story loading...</div>}</div></div></div></section><main className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">{error ? <ErrorState message={error} onRetry={() => fetchTopHeadlines('us')} /> : loading ? <LoadingGrid /> : <><section><SectionHeading eyebrow="The front page" title="Top stories" link={{ label: 'See latest', to: '/latest' }} /><ArticleGrid articles={articles.slice(0, 6)} /></section><section><SectionHeading eyebrow="Across the wire" title="Explore by category" /><div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{['general', 'world', 'politics', 'business', 'technology', 'sports', 'entertainment', 'health', 'science', 'local'].map((category) => <Link key={category} to={`/category/${category}`} className="rounded-2xl border border-slate-200 bg-white p-5 text-sm font-black capitalize text-slate-600 transition hover:-translate-y-0.5 hover:border-cyan-400 hover:text-cyan-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">{category}<span className="mt-3 block text-cyan-600">→</span></Link>)}</div></section><NewsletterCard /></>}</main><ArticleReader article={selected} onClose={() => setSelected(null)} /></div>;
}

export function ListingPage({ title, eyebrow, mode = 'latest', category, query }) {
  const { articles, loading, error, fetchTopHeadlines, searchNews } = useNews();
  useEffect(() => { const request = mode === 'latest' ? fetchTopHeadlines('us') : searchNews(query || category || 'trending news'); request.catch(() => undefined); }, [category, fetchTopHeadlines, mode, query, searchNews]);
  return <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><div className="mb-10 flex flex-col justify-between gap-5 border-b border-slate-200 pb-8 dark:border-slate-800 sm:flex-row sm:items-end"><div><p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">{eyebrow}</p><h1 className="mt-2 text-4xl font-black tracking-tight dark:text-white sm:text-5xl">{title}</h1><p className="mt-3 max-w-2xl text-slate-500 dark:text-slate-400">Fresh reporting, carefully organized for a faster read.</p></div><Link to="/search" className="inline-flex items-center gap-2 text-sm font-bold text-cyan-700 dark:text-cyan-300"><Search size={16} /> Refine search</Link></div>{loading ? <LoadingGrid /> : error ? <ErrorState message={error} onRetry={() => (mode === 'latest' ? fetchTopHeadlines('us') : searchNews(query || category || 'trending news'))} /> : <ArticleGrid articles={articles} />}</main>;
}

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  return <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><form onSubmit={(event) => { event.preventDefault(); setParams(query ? { q: query } : {}); }} className="mb-10 flex gap-2 rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"><input aria-label="Search news" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search headlines, publishers, or topics" className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none dark:text-white" /><button className="rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white dark:bg-cyan-500 dark:text-slate-950">Search</button></form>{query ? <ListingPage title={`Results for “${query}”`} eyebrow="Search results" mode="search" query={query} /> : <EmptyState title="Search the news" message="Enter a keyword to find relevant stories." />}</main>;
}

export function ArticlePage() {
  const { slug } = useParams();
  const location = useLocation();
  const { user, token } = useAuth();
  const [article, setArticle] = useState(location.state?.article || null);
  const [error, setError] = useState('');
  useEffect(() => { if (!article) apiRequest(`/articles/${encodeURIComponent(slug)}`).then((data) => setArticle(data.article)).catch((requestError) => setError(requestError.message)); }, [article, slug]);
  useEffect(() => { if (article && token) apiRequest('/history', { method: 'POST', token, body: { article } }).catch(() => undefined); }, [article, token]);
  if (error) return <main className="mx-auto max-w-3xl px-4 py-20"><ErrorState message={error} onRetry={() => window.location.reload()} /></main>;
  if (!article) return <main className="mx-auto max-w-3xl px-4 py-20"><LoadingGrid /></main>;
  return <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8"><Link to="-1" onClick={(event) => { event.preventDefault(); window.history.back(); }} className="inline-flex items-center gap-2 text-sm font-bold text-cyan-700 dark:text-cyan-300"><ArrowLeft size={16} /> Back</Link><article className="mt-8"><p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">{article.source?.name || 'NewsReader'}</p><h1 className="mt-3 text-4xl font-black leading-tight tracking-tight dark:text-white sm:text-6xl">{article.title}</h1><div className="mt-4 flex gap-3 text-sm font-semibold text-slate-500"><span>{article.author || 'Staff reporter'}</span><span>/</span><time>{new Date(article.publishedAt || Date.now()).toLocaleString()}</time><span>/</span><span><Clock3 className="inline" size={14} /> 4 min read</span></div>{article.image && <img src={article.image} alt="" className="mt-8 max-h-[520px] w-full rounded-3xl object-cover" />}<p className="mt-8 border-l-4 border-cyan-500 pl-5 text-xl font-semibold leading-9 text-slate-700 dark:text-slate-300">{article.description}</p><div className="mt-8 space-y-6 text-lg leading-9 text-slate-700 dark:text-slate-300">{(article.content || article.description || 'No full article body is available.').split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph.replace(/\s*\[\+?\d+ chars\]\s*$/i, '')}</p>)}</div><div className="mt-10 flex flex-wrap gap-3"><a href={article.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white dark:bg-cyan-500 dark:text-slate-950">Read Original Article <ExternalLink size={16} /></a><ShareMenu article={article} /></div><CommentsSection slug={slug} article={article} /></article></main>;
}

export function LoginPage() { return <GuestLoginPage />; }
export function RegisterPage() { return <AuthPage mode="register" />; }

function GuestLoginPage() {
  const navigate = useNavigate();
  const { login, continueAsGuest } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form.email, form.password);
      navigate('/profile');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function enterGuestMode() {
    continueAsGuest();
    navigate('/');
  }

  return <main className="flex min-h-[70vh] items-center justify-center px-4 py-12"><section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-9"><p className="text-xs font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300">NewsReader account</p><h1 className="mt-2 text-3xl font-black dark:text-white">Welcome back.</h1><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">Sign in to access your saved stories and history.</p><form onSubmit={submit} className="mt-8 space-y-4"><label className="block text-sm font-bold dark:text-white">Email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500 dark:border-slate-700 dark:bg-slate-950" /></label><label className="block text-sm font-bold dark:text-white">Password<input required minLength={8} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500 dark:border-slate-700 dark:bg-slate-950" /></label><Link to="/forgot-password" className="block text-right text-sm font-bold text-cyan-700 dark:text-cyan-300">Forgot password?</Link>{error && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}<button disabled={loading} className="w-full rounded-xl bg-ink px-4 py-3 font-bold text-white disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950">{loading ? 'Signing in...' : 'Sign in'}</button></form><div className="my-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />or<span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div><button type="button" onClick={enterGuestMode} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-cyan-500 hover:text-cyan-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-cyan-400 dark:hover:text-cyan-300">Continue as guest <ArrowRight size={16} /></button><p className="mt-3 text-center text-xs leading-5 text-slate-400">Browse headlines and read articles without an account. Sign in when you want to save stories or manage your profile.</p><p className="mt-6 text-center text-sm text-slate-500">New to NewsReader? <Link to="/register" className="font-bold text-cyan-700 dark:text-cyan-300">Create an account</Link></p></section></main>;
}

function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function submit(event) { event.preventDefault(); setLoading(true); setError(''); try { if (isRegister) await register(form.name, form.email, form.password); else await login(form.email, form.password); navigate('/profile'); } catch (requestError) { setError(requestError.message); } finally { setLoading(false); } }
  return <main className="flex min-h-[70vh] items-center justify-center px-4 py-12"><section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-9"><p className="text-xs font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300">NewsReader account</p><h1 className="mt-2 text-3xl font-black dark:text-white">{isRegister ? 'Join the brief.' : 'Welcome back.'}</h1><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{isRegister ? 'Save stories and personalize your reading experience.' : 'Sign in to access your saved stories and history.'}</p><form onSubmit={submit} className="mt-8 space-y-4">{isRegister && <label className="block text-sm font-bold dark:text-white">Full name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500 dark:border-slate-700 dark:bg-slate-950" /></label>}<label className="block text-sm font-bold dark:text-white">Email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500 dark:border-slate-700 dark:bg-slate-950" /></label><label className="block text-sm font-bold dark:text-white">Password<input required minLength={8} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500 dark:border-slate-700 dark:bg-slate-950" /></label>{!isRegister && <Link to="/forgot-password" className="block text-right text-sm font-bold text-cyan-700 dark:text-cyan-300">Forgot password?</Link>}{error && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}<button disabled={loading} className="w-full rounded-xl bg-ink px-4 py-3.5 font-bold text-white disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950">{loading ? 'Please wait...' : isRegister ? 'Create account' : 'Log in'}</button></form><p className="mt-6 text-center text-sm text-slate-500">{isRegister ? 'Already have an account?' : 'New to NewsReader?'} <Link className="font-bold text-cyan-700" to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Register'}</Link></p></section></main>;
}

export function ForgotPasswordPage() { const [email, setEmail] = useState(''); const [message, setMessage] = useState(''); async function submit(event) { event.preventDefault(); const data = await apiRequest('/auth/forgot-password', { method: 'POST', body: { email } }); setMessage(data.message); } return <main className="mx-auto max-w-md px-4 py-20"><section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-800 dark:bg-slate-900"><h1 className="text-3xl font-black dark:text-white">Reset your password</h1><p className="mt-2 text-sm leading-6 text-slate-500">Enter your email and we will show a safe reset confirmation.</p><form onSubmit={submit} className="mt-6 space-y-4"><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white" /><button className="w-full rounded-xl bg-ink px-4 py-3 font-bold text-white dark:bg-cyan-500 dark:text-slate-950">Send instructions</button></form>{message && <p className="mt-4 rounded-xl bg-cyan-50 p-3 text-sm font-semibold text-cyan-800">{message}</p>}</section></main>; }

export function ProfilePage() { const { user, token, logout } = useAuth(); const [name, setName] = useState(user?.name || ''); const [message, setMessage] = useState(''); async function save(event) { event.preventDefault(); const data = await apiRequest('/profile', { method: 'PATCH', token, body: { name } }); setMessage('Profile updated.'); } return <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8"><div className="rounded-3xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300">Your account</p><h1 className="mt-2 text-4xl font-black dark:text-white">Profile settings</h1><form onSubmit={save} className="mt-8 max-w-lg space-y-4"><label className="block text-sm font-bold dark:text-white">Display name<input value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white" /></label><p className="text-sm text-slate-500">{user?.email}</p><button className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white dark:bg-cyan-500 dark:text-slate-950">Save changes</button>{message && <span className="ml-3 text-sm font-bold text-emerald-600">{message}</span>}</form><button type="button" onClick={logout} className="mt-10 text-sm font-bold text-red-600">Log out</button></div></main>; }

export function BookmarksPage() { return <AuthenticatedCollection title="Saved articles" endpoint="/bookmarks" keyName="bookmarks" empty="No saved articles yet." />; }
export function HistoryPage() { return <AuthenticatedCollection title="Reading history" endpoint="/history" keyName="history" empty="Your reading history is empty." />; }

function AuthenticatedCollection({ title, endpoint, keyName, empty }) { const { token } = useAuth(); const [items, setItems] = useState([]); const [loading, setLoading] = useState(true); useEffect(() => { apiRequest(endpoint, { token }).then((data) => setItems(data[keyName] || [])).finally(() => setLoading(false)); }, [endpoint, keyName, token]); return <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><SectionHeading eyebrow="Your library" title={title} />{loading ? <LoadingGrid /> : items.length ? <ArticleGrid articles={items.map((item) => item.article || item)} /> : <EmptyState title={empty} message="Stories you save or read will appear here." />}</main>; }

export function NewsletterPage() { const [email, setEmail] = useState(''); const [message, setMessage] = useState(''); async function submit(event) { event.preventDefault(); const data = await apiRequest('/newsletter', { method: 'POST', body: { email } }); setMessage(data.message || 'You are subscribed.'); } return <main className="mx-auto max-w-3xl px-4 py-16 text-center"><Mail className="mx-auto text-cyan-600" size={38} /><h1 className="mt-5 text-5xl font-black dark:text-white">The weekly brief.</h1><p className="mx-auto mt-4 max-w-xl leading-7 text-slate-500">The most important stories, delivered once a week. No noise, no spam.</p><form onSubmit={submit} className="mx-auto mt-8 flex max-w-lg gap-2 rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="min-w-0 flex-1 bg-transparent px-3 outline-none dark:text-white" /><button className="rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white dark:bg-cyan-500 dark:text-slate-950">Subscribe</button></form>{message && <p className="mt-4 text-sm font-bold text-emerald-600">{message}</p>}</main>; }

export function StaticPage({ title, eyebrow, children }) { return <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8"><p className="text-xs font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300">{eyebrow || 'NewsReader'}</p><h1 className="mt-3 text-5xl font-black tracking-tight dark:text-white">{title}</h1><div className="mt-8 space-y-6 text-base leading-8 text-slate-600 dark:text-slate-300">{children}</div></main>; }
export function ErrorState({ message, onRetry }) { return <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"><p className="font-semibold">{message}</p>{onRetry && <button type="button" onClick={onRetry} className="mt-4 rounded-full bg-red-700 px-4 py-2 text-xs font-bold text-white">Try again</button>}</div>; }
export function NewsletterCard() { return <div className="rounded-3xl bg-ink p-8 text-white sm:p-10"><p className="text-xs font-black uppercase tracking-widest text-cyan-300">Stay informed</p><div className="mt-3 flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><h2 className="text-3xl font-black">A better inbox.</h2><p className="mt-2 max-w-lg text-sm leading-6 text-slate-300">A concise weekly selection of stories worth your attention.</p></div><Link to="/newsletter" className="shrink-0 rounded-full bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950">Join the newsletter</Link></div></div>; }

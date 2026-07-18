import { useEffect, useState } from 'react';
import { Bookmark, Check, ChevronRight, Home, RefreshCw, Search, UserRound } from 'lucide-react';
import ArticleReader from './ArticleReader';
import CategoryBar from './CategoryBar';
import NewsCard from './NewsCard';
import ThemeToggle from './ThemeToggle';
import useNews from '../hooks/useNews';
import useSavedArticles from '../hooks/useSavedArticles';

const browseCategories = ['All', 'Technology', 'Business', 'Science', 'Sports', 'Health', 'World'];

export default function Dashboard({ currentUser, onOpenSignUp, onSignOut, theme, onToggleTheme }) {
  const { articles, loading, error, fetchTopHeadlines, searchNews } = useNews();
  const { savedArticles, isSaved, toggleSaved } = useSavedArticles(currentUser?.email);
  const [activeCategory, setActiveCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    fetchTopHeadlines('us').catch(() => undefined);
  }, [fetchTopHeadlines]);

  function handleSearch(event) {
    event.preventDefault();
    setShowSaved(false);
    setActiveCategory('All');
    searchNews(query).catch(() => undefined);
  }

  function handleCategory(category) {
    setActiveCategory(category);
    setQuery('');
    setShowSaved(false);
    const request = category === 'All' ? fetchTopHeadlines('us') : searchNews(category);
    request.catch(() => undefined);
  }

  function showSavedArticles() {
    if (!currentUser) {
      onOpenSignUp();
      return;
    }
    setShowSaved(true);
    setActiveCategory('Saved');
    setSelectedArticle(null);
  }

  function handleToggleSaved(article) {
    if (!currentUser) {
      onOpenSignUp();
      return;
    }
    toggleSaved(article);
  }

  const visibleArticles = showSaved ? savedArticles : articles;

  return (
    <div className="min-h-screen bg-paper pb-24 text-ink transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-[4.5rem] items-center justify-between gap-4">
            <button type="button" onClick={() => handleCategory('All')} className="group flex items-center gap-3 text-left">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink text-lg font-black text-white shadow-lg shadow-cyan-900/10 transition group-hover:bg-cyan-700 dark:bg-cyan-500 dark:text-slate-950">
                N
              </span>
              <span>
                <span className="block text-sm font-black tracking-tight text-ink dark:text-white">NewsReader</span>
                <span className="hidden text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 sm:block">Your daily signal</span>
              </span>
            </button>
            <div className="flex items-center gap-2">
              <button type="button" onClick={showSavedArticles} className="relative hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-bold text-slate-500 transition hover:bg-slate-100 hover:text-cyan-700 dark:text-slate-300 dark:hover:bg-slate-900 sm:inline-flex">
                <Bookmark size={17} aria-hidden="true" /> {currentUser ? 'Saved' : 'Sign in to save'}
                {savedArticles.length > 0 && <span className="rounded-full bg-cyan-600 px-1.5 py-0.5 text-[10px] leading-none text-white">{savedArticles.length}</span>}
              </button>
              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
              <button type="button" onClick={currentUser ? onSignOut : onOpenSignUp} className="hidden rounded-full bg-ink px-4 py-2.5 text-sm font-bold text-white transition hover:bg-cyan-700 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 sm:inline-flex">
                {currentUser ? 'Sign out' : 'Sign up'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-cyan-100/70 blur-3xl dark:bg-cyan-950/50" />
        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-72 w-72 rounded-full bg-blue-100/60 blur-3xl dark:bg-blue-950/30" />
        <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pb-12 lg:pt-14">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-black uppercase tracking-[0.16em] text-cyan-700 dark:border-cyan-900 dark:bg-cyan-950/60 dark:text-cyan-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-500" /> Live briefing
              </div>
              <h1 className="max-w-3xl text-4xl font-black leading-[1.02] tracking-[-0.04em] text-ink dark:text-white sm:text-6xl">
                Know what matters
                <span className="text-cyan-600 dark:text-cyan-400"> today.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-500 dark:text-slate-400">
                A calm, focused stream of current stories from trusted sources around the world.
              </p>
            </div>
            <div className="w-full max-w-xl">
              <form onSubmit={handleSearch} className="flex w-full gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <label htmlFor="news-search" className="sr-only">Search news</label>
                <div className="relative min-w-0 flex-1">
                  <Search size={17} className="pointer-events-none absolute left-4 top-3.5 text-slate-400" aria-hidden="true" />
                  <input
                    id="news-search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search topics, sources, or headlines"
                    className="w-full bg-transparent py-3 pl-11 pr-4 text-sm font-medium text-ink outline-none placeholder:text-slate-400 dark:text-white"
                  />
                </div>
                <button type="submit" className="rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-cyan-700 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400">
                  Search
                </button>
              </form>
              <div className="mt-3 flex items-center justify-between px-1 text-xs font-semibold text-slate-400">
                <span>Try “artificial intelligence”</span>
                <button type="button" onClick={() => fetchTopHeadlines('us').catch(() => undefined)} className="inline-flex items-center gap-1.5 transition hover:text-cyan-700 dark:hover:text-cyan-300">
                  <RefreshCw size={13} aria-hidden="true" /> Refresh feed
                </button>
              </div>
            </div>
          </div>
          <div className="mt-9">
            <CategoryBar activeCategory={showSaved ? 'All' : activeCategory} onSelect={handleCategory} />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr] lg:px-8 lg:py-10">
        <aside className="hidden lg:block">
          <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Explore</p>
            <div className="space-y-1">
              {browseCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategory(category)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${!showSaved && activeCategory === category ? 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300' : 'text-slate-500 hover:bg-slate-50 hover:text-ink dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}`}
                >
                  {category}
                  {!showSaved && activeCategory === category && <ChevronRight size={15} aria-hidden="true" />}
                </button>
              ))}
              <button type="button" onClick={showSavedArticles} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${showSaved ? 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300' : 'text-slate-500 hover:bg-slate-50 hover:text-ink dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}`}>
                Saved articles
                {showSaved && <Check size={15} aria-hidden="true" />}
              </button>
            </div>
            <div className="mt-6 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <p className="text-xs font-bold leading-5 text-slate-500 dark:text-slate-300">Save the stories you want to return to later.</p>
              <button type="button" onClick={currentUser ? onSignOut : onOpenSignUp} className="mt-3 text-xs font-black text-cyan-700 dark:text-cyan-300">{currentUser ? 'Sign out of NewsReader' : 'Create a free account'} <span aria-hidden="true">-&gt;</span></button>
            </div>
          </div>
        </aside>

        <main aria-live="polite">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">{showSaved ? 'Your reading list' : 'Top stories'}</p>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-ink dark:text-white">{showSaved ? 'Saved for later' : activeCategory === 'All' ? 'Latest headlines' : activeCategory}</h2>
            </div>
            <p className="text-sm font-semibold text-slate-400">{visibleArticles.length} stories</p>
          </div>

          {loading && !showSaved ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading news">
              {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-[390px] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />)}
            </div>
          ) : error && !showSaved ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              <p>{error}</p>
              <button type="button" onClick={() => fetchTopHeadlines('us').catch(() => undefined)} className="mt-4 rounded-full bg-red-700 px-4 py-2 text-xs font-bold text-white">Try again</button>
            </div>
          ) : visibleArticles.length ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {visibleArticles.map((article) => (
                <NewsCard key={article.id || article.url} article={article} onSelect={setSelectedArticle} isSaved={isSaved(article)} canSave={Boolean(currentUser)} onToggleSaved={handleToggleSaved} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-12 text-center dark:border-slate-700 dark:bg-slate-900/40">
              <Bookmark className="mx-auto text-slate-300 dark:text-slate-600" size={28} aria-hidden="true" />
              <p className="mt-3 font-bold text-slate-500 dark:text-slate-400">Your reading list is empty.</p>
              <p className="mt-1 text-sm text-slate-400">Tap the bookmark on any story to save it here.</p>
            </div>
          )}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 px-6 py-3 shadow-[0_-8px_30px_rgba(20,33,43,0.06)] backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-950/95" aria-label="Mobile navigation">
        <div className="mx-auto flex max-w-md items-center justify-around">
          <button type="button" onClick={() => handleCategory('All')} className={`flex flex-col items-center gap-1 text-xs font-bold ${!showSaved ? 'text-cyan-700 dark:text-cyan-300' : 'text-slate-400'}`}>
            <Home size={19} aria-hidden="true" /> Home
          </button>
          <button type="button" onClick={showSavedArticles} className={`relative flex flex-col items-center gap-1 text-xs font-bold ${showSaved ? 'text-cyan-700 dark:text-cyan-300' : 'text-slate-400'}`}>
            <Bookmark size={19} aria-hidden="true" /> Saved
            {savedArticles.length > 0 && <span className="absolute -right-2 -top-1 rounded-full bg-cyan-600 px-1.5 text-[9px] text-white">{savedArticles.length}</span>}
          </button>
          <button type="button" onClick={currentUser ? onSignOut : onOpenSignUp} className="flex flex-col items-center gap-1 text-xs font-bold text-slate-400">
            <UserRound size={19} aria-hidden="true" /> {currentUser ? 'Sign out' : 'Account'}
          </button>
        </div>
      </nav>
      <ArticleReader article={selectedArticle} onClose={() => setSelectedArticle(null)} theme={theme} />
    </div>
  );
}

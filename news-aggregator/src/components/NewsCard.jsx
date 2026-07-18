import { Bookmark, BookOpen, LockKeyhole } from 'lucide-react';

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently published';

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export default function NewsCard({ article, onSelect, isSaved = false, canSave = false, onToggleSaved }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      <button
        type="button"
        onClick={() => onToggleSaved?.(article)}
        aria-label={isSaved ? `Remove ${article.title} from saved articles` : canSave ? `Save ${article.title}` : 'Sign in to save this article'}
        title={isSaved ? 'Remove from saved' : canSave ? 'Save article' : 'Sign in to save'}
        className={`absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition ${isSaved ? 'bg-cyan-500 text-slate-950' : 'bg-black/30 text-white hover:bg-black/50'}`}
      >
        {canSave ? <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" /> : <LockKeyhole size={16} aria-hidden="true" />}
      </button>
      <button type="button" onClick={() => onSelect?.(article)} className="block w-full text-left focus:outline-none">
        <div className="relative aspect-[16/10] overflow-hidden bg-slate-200 dark:bg-slate-800">
          {article.image ? (
            <img
              src={article.image}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-slate-700 text-sm font-bold text-white/80">NewsReader</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute inset-x-4 bottom-4 pr-10 text-white">
            <p className="mb-2 text-[11px] font-black uppercase tracking-[0.18em] text-cyan-300">{article.source?.name || 'Unknown source'}</p>
            <h2 className="line-clamp-2 text-xl font-extrabold leading-tight">{article.title}</h2>
          </div>
        </div>

        <div className="p-5">
          <p className="line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{article.description}</p>
          <div className="mt-5 flex items-center justify-between gap-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            <span className="inline-flex items-center gap-1.5 text-cyan-700 dark:text-cyan-300"><BookOpen size={15} aria-hidden="true" /> Read here</span>
          </div>
        </div>
      </button>
    </article>
  );
}

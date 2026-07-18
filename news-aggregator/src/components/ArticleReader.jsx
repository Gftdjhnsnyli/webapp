import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently published';

  return new Intl.DateTimeFormat('en', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function getArticleText(article) {
  const content = typeof article.content === 'string' ? article.content.trim() : '';
  return content || article.description || 'This story has no additional content from GNews.';
}

export default function ArticleReader({ article, onClose }) {
  useEffect(() => {
    if (!article) return undefined;

    function closeWithEscape(event) {
      if (event.key === 'Escape') onClose();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeWithEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeWithEscape);
    };
  }, [article, onClose]);

  if (!article) return null;

  const content = getArticleText(article);
  const truncated = /\[(?:\+\s*)?\d+\s+chars\]/i.test(content);
  const paragraphs = content
    .replace(/\s*\[(?:\+\s*)?\d+\s+chars\]\s*$/i, '')
    .split(/\n\s*\n|(?<=[.!?])\s{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/60 p-0 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-label="Article reader">
      <div className="mx-auto min-h-screen max-w-3xl bg-paper shadow-2xl dark:bg-slate-950 sm:min-h-0 sm:rounded-3xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-paper/95 px-5 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:rounded-t-3xl sm:px-8">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">NewsReader</p>
          <button type="button" onClick={onClose} aria-label="Close article reader" className="rounded-full p-2 text-slate-500 transition hover:bg-slate-200 hover:text-ink dark:hover:bg-slate-800 dark:hover:text-white">
            <X size={21} aria-hidden="true" />
          </button>
        </div>

        <article className="px-5 pb-12 pt-6 sm:px-10 sm:pt-10">
          {article.image && <img src={article.image} alt="" className="mb-8 aspect-[16/8] w-full rounded-2xl object-cover" />}
          <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">{article.source?.name || 'Unknown source'}</p>
          <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight text-ink dark:text-white sm:text-5xl">{article.title}</h1>
          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            <span aria-hidden="true">/</span>
            <span>In-app reading view</span>
          </div>
          <p className="mt-8 border-l-4 border-cyan-500 pl-4 text-lg font-semibold leading-8 text-slate-700 dark:text-slate-300">{article.description}</p>
          <div className="mt-8 space-y-5 text-base leading-8 text-slate-700 dark:text-slate-300">
            {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
          {truncated && (
            <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm font-semibold leading-6 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              GNews supplied a shortened preview for this story. The complete article is available from the publisher.
            </p>
          )}
          <a href={article.url} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-cyan-700">
            Open publisher article <ExternalLink size={16} aria-hidden="true" />
          </a>
        </article>
      </div>
    </div>
  );
}

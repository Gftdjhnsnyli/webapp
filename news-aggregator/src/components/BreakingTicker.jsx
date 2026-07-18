import { Radio } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BreakingTicker({ articles = [] }) {
  const headlines = articles.slice(0, 5);
  return <div className="border-b border-cyan-900/20 bg-ink text-white"><div className="mx-auto flex max-w-7xl items-center gap-3 overflow-hidden px-4 py-2 text-xs sm:px-6 lg:px-8"><span className="flex shrink-0 items-center gap-2 font-black uppercase tracking-widest text-cyan-300"><Radio size={14} /> Breaking</span><div className="flex min-w-0 gap-8 whitespace-nowrap text-slate-300">{headlines.length ? headlines.map((article) => <Link key={article.id || article.url} to={`/article/${encodeURIComponent(article.slug || article.id || article.title)}`} state={{ article }} className="truncate hover:text-white">{article.title}</Link>) : <span>Live headlines are updating...</span>}</div></div></div>;
}

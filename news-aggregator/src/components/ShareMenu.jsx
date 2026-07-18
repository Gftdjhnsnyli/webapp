import { Check, Copy, Share2 } from 'lucide-react';
import { useState } from 'react';

export default function ShareMenu({ article }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const payload = { title: article.title, text: article.description, url: article.url };
    if (navigator.share) {
      await navigator.share(payload).catch(() => undefined);
      return;
    }
    await navigator.clipboard?.writeText(article.url || window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:border-cyan-500 hover:text-cyan-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-cyan-400 dark:hover:text-cyan-300">{copied ? <Check size={16} /> : navigator.share ? <Share2 size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Share'}</button>;
}

import { useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronDown, MessageSquare, Send, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const categories = [
  { value: 'bug', label: 'Bug report', description: 'Something is broken or behaving unexpectedly.' },
  { value: 'suggestion', label: 'Suggestion', description: 'An idea that could make NewsReader more useful.' },
  { value: 'praise', label: 'Praise', description: 'Tell the team what is already working well.' },
  { value: 'content', label: 'Content or source', description: 'A concern about a headline, source or attribution.' },
];

const faqs = [
  { title: 'What makes feedback useful?', text: 'A specific example is more helpful than a general description. Tell us what you expected, what happened instead and which page or device you were using.' },
  { title: 'Can I report a story problem here?', text: 'Yes. Choose Content or source and include the original publisher link in your comments whenever possible. This helps the team verify the issue quickly.' },
  { title: 'Will I receive a reply?', text: 'Feedback is reviewed as part of product and content maintenance. If your message needs a direct response, include a reliable contact method in the comments.' },
];

function Rating({ value, onChange }) {
  return <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Rating from one to five stars">{[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" role="radio" aria-checked={value === star} aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`} onClick={() => onChange(star)} className="rounded-xl p-1 text-slate-300 transition hover:scale-110 hover:text-amber-400 focus-visible:outline-cyan-500 dark:text-slate-600"><Star size={34} fill={star <= value ? 'currentColor' : 'none'} className={star <= value ? 'text-amber-400' : ''} /></button>)}</div>;
}

export default function Feedback() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState('suggestion');
  const [comments, setComments] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  function submit(event) {
    event.preventDefault();
    const cleanComments = comments.trim();
    if (!rating) {
      setError('Please choose a star rating before submitting.');
      return;
    }
    if (cleanComments.length < 10) {
      setError('Please add a little more detail so the team can act on your feedback.');
      return;
    }
    const entry = { id: `${Date.now()}`, rating, category, comments: cleanComments, email: user?.email || null, createdAt: new Date().toISOString() };
    try {
      const previous = JSON.parse(localStorage.getItem('newsreader.feedback') || '[]');
      localStorage.setItem('newsreader.feedback', JSON.stringify([entry, ...previous].slice(0, 20)));
    } catch {
      // A successful submission should not be blocked if browser storage is unavailable.
    }
    setError('');
    setSubmitted(true);
  }

  function resetForm() {
    setRating(0);
    setCategory('suggestion');
    setComments('');
    setSubmitted(false);
  }

  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8"><button type="button" onClick={() => navigate(-1)} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-cyan-700 dark:text-slate-300 dark:hover:text-cyan-300"><ArrowLeft size={17} /> Back</button><section className="mt-6 grid gap-10 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-10 lg:grid-cols-[0.85fr_1.15fr] lg:p-12"><div><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300"><MessageSquare size={25} /></span><p className="mt-7 text-xs font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Help shape the reader</p><h1 className="mt-3 text-4xl font-black leading-tight tracking-tight text-slate-950 dark:text-white sm:text-5xl">Your experience is part of the story.</h1><p className="mt-5 text-base leading-8 text-slate-500 dark:text-slate-400">Tell us what felt clear, what slowed you down or what you would like NewsReader to do next. Thoughtful feedback helps us prioritise improvements that benefit real readers.</p><div className="mt-8 space-y-4 border-t border-slate-100 pt-7 dark:border-slate-800"><div className="flex gap-3"><CheckCircle2 className="mt-0.5 shrink-0 text-emerald-500" size={18} /><p className="text-sm leading-6 text-slate-500 dark:text-slate-400">One message can cover a feature, page, headline or accessibility concern.</p></div><div className="flex gap-3"><CheckCircle2 className="mt-0.5 shrink-0 text-emerald-500" size={18} /><p className="text-sm leading-6 text-slate-500 dark:text-slate-400">Specific examples help the team reproduce and resolve problems.</p></div><div className="flex gap-3"><CheckCircle2 className="mt-0.5 shrink-0 text-emerald-500" size={18} /><p className="text-sm leading-6 text-slate-500 dark:text-slate-400">You can send feedback as a guest. An account is not required.</p></div></div></div><div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950 sm:p-7">{submitted ? <div className="flex min-h-[480px] flex-col items-center justify-center text-center"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300"><CheckCircle2 size={32} /></span><p className="mt-6 text-xs font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-300">Feedback received</p><h2 className="mt-3 text-3xl font-black text-slate-950 dark:text-white">Thank you for helping us improve.</h2><p className="mt-4 max-w-md text-sm leading-7 text-slate-500 dark:text-slate-400">Your rating and comments have been recorded on this device for the NewsReader demo. The team appreciates the time you took to write them.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><button type="button" onClick={resetForm} className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white dark:bg-cyan-500 dark:text-slate-950">Send another</button><Link to="/" className="rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">Return home</Link></div></div> : <form onSubmit={submit} className="space-y-7"><div><label className="text-sm font-black text-slate-900 dark:text-white">How would you rate your experience?</label><div className="mt-4"><Rating value={rating} onChange={(value) => { setRating(value); setError(''); }} /></div><p className="mt-2 text-xs font-semibold text-slate-400">{rating ? `${rating} out of 5 stars` : 'Select a rating'}</p></div><label className="block text-sm font-black text-slate-900 dark:text-white">Category<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 font-semibold text-slate-700 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">{categories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select><span className="mt-2 block text-xs font-normal text-slate-400">{categories.find((item) => item.value === category)?.description}</span></label><label className="block text-sm font-black text-slate-900 dark:text-white">Comments<textarea required minLength="10" maxLength="1200" rows="8" value={comments} onChange={(event) => { setComments(event.target.value); setError(''); }} placeholder="What happened? What should we keep, change or build next?" className="mt-3 w-full resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3.5 font-medium leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" /><span className="mt-2 block text-right text-xs font-normal text-slate-400">{comments.length}/1200</span></label>{error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm font-semibold leading-6 text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}<button className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-4 text-sm font-black text-white transition hover:bg-cyan-700 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-300">Submit Feedback <Send size={17} /></button><p className="text-center text-xs leading-5 text-slate-400">Please do not include passwords or other sensitive information.</p></form>}</div></section><section className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]"><div><p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">A useful note</p><h2 className="mt-2 text-2xl font-black text-slate-950 dark:text-white">Frequently asked</h2><div className="mt-5 space-y-3">{faqs.map((faq, index) => <div key={faq.title} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"><button type="button" onClick={() => setOpenFaq(openFaq === index ? -1 : index)} aria-expanded={openFaq === index} className="flex min-h-16 w-full items-center justify-between gap-4 px-5 text-left text-sm font-black text-slate-800 dark:text-white"><span>{faq.title}</span><ChevronDown size={18} className={`shrink-0 text-slate-400 transition ${openFaq === index ? 'rotate-180 text-cyan-500' : ''}`} /></button>{openFaq === index && <p className="border-t border-slate-100 px-5 pb-5 pt-4 text-sm leading-7 text-slate-500 dark:border-slate-800 dark:text-slate-400">{faq.text}</p>}</div>)}</div></div><aside className="rounded-3xl bg-ink p-7 text-white dark:bg-cyan-950/60"><p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-300">Need a direct conversation?</p><h2 className="mt-3 text-2xl font-black">We are listening.</h2><p className="mt-3 text-sm leading-7 text-slate-300">For corrections, source questions or partnership enquiries, contact the team directly from the About Us page.</p><Link to="/about" className="mt-6 inline-flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-3 text-sm font-black text-slate-950">Visit About Us <ArrowRightIcon /></Link></aside></section></main>;
}

function ArrowRightIcon() {
  return <Send size={15} aria-hidden="true" />;
}

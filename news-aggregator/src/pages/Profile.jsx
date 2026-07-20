import { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, CalendarDays, CheckCircle2, Clock3, Edit3, History, LogOut, Mail, ShieldCheck, UserRound, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

function getUsername(user) {
  return user?.preferences?.username || user?.name?.toLowerCase().trim().replace(/\s+/g, '.') || 'reader';
}

function getProfileForm(user) {
  return { name: user?.name || '', email: user?.email || '', username: getUsername(user), bio: user?.preferences?.bio || '' };
}

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'NR';
}

function InfoRow({ icon: Icon, label, value }) {
  return <div className="flex gap-4 border-b border-slate-100 py-5 last:border-0 dark:border-slate-800"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300"><Icon size={18} aria-hidden="true" /></span><div className="min-w-0"><p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-semibold text-slate-700 dark:text-slate-200">{value || 'Not added yet'}</p></div></div>;
}

function EditProfileModal({ form, setForm, onClose, onSave, loading, error }) {
  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', closeOnEscape);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section role="dialog" aria-modal="true" aria-labelledby="edit-profile-title" className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:rounded-3xl sm:p-8"><div className="flex items-start justify-between gap-5"><div><p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Dialog_Edit_Profile</p><h2 id="edit-profile-title" className="mt-2 text-2xl font-black text-slate-950 dark:text-white">Edit your profile</h2><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">Keep your public reader details current. Your email stays tied to your account.</p></div><button type="button" onClick={onClose} aria-label="Close edit profile dialog" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"><X size={20} /></button></div><form onSubmit={onSave} className="mt-8 space-y-5"><label className="block text-sm font-bold text-slate-800 dark:text-slate-100">Full Name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-950" /></label><label className="block text-sm font-bold text-slate-800 dark:text-slate-100">Email<input readOnly type="email" value={form.email} className="mt-2 w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3.5 text-slate-500 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400" /></label><label className="block text-sm font-bold text-slate-800 dark:text-slate-100">Username<input required pattern="[A-Za-z0-9._-]{3,30}" title="Use 3-30 letters, numbers, dots, underscores or hyphens." value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-950" /><span className="mt-2 block text-xs font-normal text-slate-400">This is the name readers will see beside your activity.</span></label><label className="block text-sm font-bold text-slate-800 dark:text-slate-100">Bio<span className="ml-2 text-xs font-normal text-slate-400">Optional</span><textarea rows="4" maxLength="180" value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} placeholder="Tell the community what you like to read..." className="mt-2 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-950" /></label>{error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}<div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end dark:border-slate-800"><button type="button" onClick={onClose} className="rounded-full px-5 py-3 text-sm font-bold text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button><button disabled={loading} className="rounded-full bg-ink px-6 py-3 text-sm font-bold text-white transition hover:bg-cyan-700 disabled:cursor-wait disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-300">{loading ? 'Saving changes...' : 'Save profile'}</button></div></form></section></div>;
}

export default function Profile() {
  const navigate = useNavigate();
  const { user, token, logout, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => getProfileForm(user));
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function openEditor() {
    setForm(getProfileForm(user));
    setMessage('');
    setError('');
    setEditing(true);
  }

  async function saveProfile(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const preferences = { ...(user.preferences || {}), username: form.username.trim(), bio: form.bio.trim() };
      const data = await apiRequest('/profile', { method: 'PATCH', token, body: { name: form.name.trim(), preferences } });
      if (data.user) updateUser(data.user);
      setEditing(false);
      setMessage('Profile updated successfully.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function signOut() {
    logout();
    navigate('/');
  }

  const bio = user?.preferences?.bio || 'A curious reader building a better daily briefing.';
  const createdDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : 'Recently';

  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8"><div className="flex flex-wrap items-center justify-between gap-4"><button type="button" onClick={() => navigate(-1)} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-cyan-700 dark:text-slate-300 dark:hover:text-cyan-300"><ArrowLeft size={17} /> Back</button><span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-black text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"><CheckCircle2 size={14} /> Account active</span></div><section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-cyan-500 via-cyan-700 to-blue-900 px-6 py-8 text-white shadow-xl shadow-cyan-950/10 sm:px-10 sm:py-10"><div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/15" /><div className="absolute -bottom-40 right-24 h-96 w-96 rounded-full border border-white/10" /><div className="relative flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between"><div className="flex items-center gap-5"><div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white/30 bg-white text-2xl font-black text-cyan-700 shadow-xl">{user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : initials(user?.name)}</div><div><p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-100">Your reader profile</p><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{user?.name || 'NewsReader'}</h1><p className="mt-2 text-sm font-semibold text-cyan-100">@{getUsername(user)}</p></div></div><button type="button" onClick={openEditor} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-cyan-50"><Edit3 size={16} /> Edit Profile</button></div><p className="relative mt-8 max-w-2xl text-sm leading-7 text-cyan-50">{bio}</p></section>{message && <p role="status" className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"><CheckCircle2 size={17} /> {message}</p>}<div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]"><section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-8"><div className="flex items-end justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800"><div><p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Personal details</p><h2 className="mt-2 text-2xl font-black text-slate-950 dark:text-white">About this account</h2></div><UserRound className="text-slate-300 dark:text-slate-600" size={28} aria-hidden="true" /></div><div className="mt-1"><InfoRow icon={UserRound} label="Full Name" value={user?.name} /><InfoRow icon={Mail} label="Email" value={user?.email} /><InfoRow icon={UserRound} label="Username" value={`@${getUsername(user)}`} /><InfoRow icon={Clock3} label="Bio" value={bio} /></div></section><aside className="space-y-6"><section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Reader since</p><div className="mt-4 flex items-center gap-3"><CalendarDays className="text-cyan-600 dark:text-cyan-300" size={23} /><p className="text-lg font-black text-slate-900 dark:text-white">{createdDate}</p></div><p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">Your account keeps your reading tools together while your public profile stays simple.</p></section><section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Your library</p><div className="mt-4 grid gap-2"><Link to="/bookmarks" className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-cyan-50 hover:text-cyan-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-cyan-950/40 dark:hover:text-cyan-300"><span className="inline-flex items-center gap-3"><Bookmark size={17} /> Saved articles</span><ArrowLeft size={15} className="rotate-180" /></Link><Link to="/history" className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-cyan-50 hover:text-cyan-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-cyan-950/40 dark:hover:text-cyan-300"><span className="inline-flex items-center gap-3"><History size={17} /> Reading history</span><ArrowLeft size={15} className="rotate-180" /></Link></div></section></aside></div><section className="mt-6 flex flex-col justify-between gap-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:px-8"><div className="flex gap-4"><ShieldCheck className="mt-1 shrink-0 text-cyan-600 dark:text-cyan-300" size={22} /><div><h2 className="font-black text-slate-900 dark:text-white">Account controls</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Your profile details are only used to provide your NewsReader experience.</p></div></div><button type="button" onClick={signOut} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-red-200 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 dark:border-red-900/70 dark:hover:bg-red-950/40"><LogOut size={16} /> Log out</button></section>{editing && <EditProfileModal form={form} setForm={setForm} onClose={() => setEditing(false)} onSave={saveProfile} loading={loading} error={error} />}</main>;
}

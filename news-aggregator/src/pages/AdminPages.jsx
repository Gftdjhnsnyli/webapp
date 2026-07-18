import { useEffect, useState } from 'react';
import { BarChart3, Database, FileCog, LogOut, Settings, ShieldCheck, Users } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

const resources = ['articles', 'categories', 'users', 'comments', 'sources', 'newsletter', 'reports', 'advertisements', 'settings'];

export function AdminHome() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  useEffect(() => { apiRequest('/admin/stats', { token }).then((data) => setStats(data.stats || data)); }, [token]);
  return <AdminShell><p className="text-xs font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300">Operations center</p><h1 className="mt-2 text-4xl font-black dark:text-white">Admin dashboard</h1><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Object.entries(stats || { users: 0, articles: 0, comments: 0, reports: 0 }).map(([key, value]) => <div key={key} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-black uppercase tracking-widest text-slate-400">{key}</p><p className="mt-3 text-3xl font-black dark:text-white">{typeof value === 'object' ? value.count || 0 : value}</p></div>)}</div><div className="mt-8 rounded-2xl bg-ink p-6 text-white"><div className="flex items-center gap-3"><ShieldCheck className="text-cyan-300" /><h2 className="text-xl font-black">Protected operations</h2></div><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">Manage content, users, reports, newsletter subscribers, advertisements, and website settings from the sidebar.</p></div></AdminShell>;
}

export function AdminResource() {
  const { resource } = useParams();
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [json, setJson] = useState('{}');
  const [message, setMessage] = useState('');
  const endpoint = `/admin/${resource}`;
  async function load() { const data = await apiRequest(endpoint, { token }); const list = Object.values(data).find(Array.isArray) || []; setItems(list); }
  useEffect(() => { load().catch((error) => setMessage(error.message)); }, [endpoint]);
  async function create(event) { event.preventDefault(); try { await apiRequest(endpoint, { method: 'POST', token, body: JSON.parse(json) }); setJson('{}'); setMessage('Created successfully.'); await load(); } catch (error) { setMessage(error.message); } }
  async function remove(id) { if (!window.confirm('Delete this record?')) return; try { await apiRequest(`${endpoint}/${id}`, { method: 'DELETE', token }); await load(); } catch (error) { setMessage(error.message); } }
  return <AdminShell><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300">Admin resource</p><h1 className="mt-2 text-4xl font-black capitalize dark:text-white">Manage {resource}</h1></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-300">{items.length} records</span></div><div className="mt-8 grid gap-8 xl:grid-cols-[340px_1fr]"><form onSubmit={create} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"><h2 className="font-black dark:text-white">Add record</h2><p className="mt-2 text-sm leading-6 text-slate-500">Submit a JSON object for this resource.</p><textarea value={json} onChange={(event) => setJson(event.target.value)} rows={12} className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs outline-none focus:ring-2 focus:ring-cyan-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white" /><button className="mt-3 w-full rounded-xl bg-ink px-4 py-3 text-sm font-bold text-white dark:bg-cyan-500 dark:text-slate-950">Create</button>{message && <p className="mt-3 text-xs font-semibold text-cyan-700 dark:text-cyan-300">{message}</p>}</form><div className="space-y-3">{items.length ? items.map((item) => <div key={item.id} className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><div className="min-w-0"><p className="truncate font-bold dark:text-white">{item.title || item.name || item.email || item.id}</p><pre className="mt-2 max-h-24 overflow-hidden text-[10px] text-slate-400">{JSON.stringify(item, null, 2)}</pre></div><button type="button" onClick={() => remove(item.id)} className="shrink-0 text-xs font-bold text-red-600">Delete</button></div>) : <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700">No records yet.</div>}</div></div></AdminShell>;
}

function AdminShell({ children }) {
  const { logout } = useAuth();
  return <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:px-8"><aside className="hidden w-56 shrink-0 lg:block"><div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"><div className="mb-4 flex items-center gap-2 px-3 py-2 font-black dark:text-white"><ShieldCheck className="text-cyan-600" size={18} /> Admin</div><Link className="mb-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" to="/admin"><BarChart3 size={16} /> Overview</Link>{resources.map((item) => <Link key={item} className="mb-1 block rounded-xl px-3 py-2 text-sm font-semibold capitalize text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" to={`/admin/${item}`}>{item}</Link>)}<button type="button" onClick={logout} className="mt-3 flex items-center gap-2 border-t border-slate-200 px-3 pt-3 text-sm font-bold text-red-600 dark:border-slate-800"><LogOut size={16} /> Sign out</button></div></aside><div className="min-w-0 flex-1">{children}</div></div>;
}

import { Menu, Moon, Search, Sun, UserCircle, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const categories = ['general', 'world', 'local', 'politics', 'business', 'technology', 'sports', 'entertainment', 'health', 'science'];

export default function SiteHeader({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const linkClass = ({ isActive }) => `rounded-full px-3 py-2 text-sm font-bold transition ${isActive ? 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300' : 'text-slate-500 hover:bg-slate-100 hover:text-ink dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex shrink-0 items-center gap-3" onClick={() => setOpen(false)}>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink text-lg font-black text-white dark:bg-cyan-500 dark:text-slate-950">N</span>
            <span className="hidden sm:block"><strong className="block text-sm font-black text-ink dark:text-white">NewsReader</strong><small className="block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Your daily signal</small></span>
          </Link>
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
            <NavLink to="/" end className={linkClass}>Home</NavLink>
            <NavLink to="/latest" className={linkClass}>Latest</NavLink>
            <NavLink to="/trending" className={linkClass}>Trending</NavLink>
            <div className="group relative">
              <button type="button" className="rounded-full px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">Categories</button>
              <div className="invisible absolute left-0 top-full mt-2 grid w-72 grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100 dark:border-slate-800 dark:bg-slate-900">
                {categories.map((category) => <Link key={category} to={`/category/${category}`} className="rounded-xl px-3 py-2 text-sm font-semibold capitalize text-slate-500 hover:bg-cyan-50 hover:text-cyan-700 dark:text-slate-300 dark:hover:bg-cyan-950/50">{category}</Link>)}
              </div>
            </div>
          </nav>
          <div className="flex items-center gap-1.5">
            <NavLink to="/search" aria-label="Search" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"><Search size={18} /></NavLink>
            <button type="button" onClick={onToggleTheme} aria-label="Toggle dark mode" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            {user ? <div className="hidden items-center gap-2 sm:flex"><NavLink to="/profile" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"><UserCircle size={18} /> {user.name?.split(' ')[0]}</NavLink><button type="button" onClick={logout} className="text-xs font-bold text-slate-400 hover:text-red-600">Log out</button></div> : <Link to="/login" className="hidden rounded-full bg-ink px-4 py-2.5 text-sm font-bold text-white hover:bg-cyan-700 dark:bg-cyan-500 dark:text-slate-950 sm:inline-flex">Login</Link>}
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 xl:hidden">{open ? <X /> : <Menu />}</button>
          </div>
        </div>
        {open && <nav className="border-t border-slate-200 py-4 dark:border-slate-800 xl:hidden" aria-label="Mobile navigation"><div className="grid grid-cols-2 gap-1 sm:grid-cols-4"><NavLink to="/" end onClick={() => setOpen(false)} className={linkClass}>Home</NavLink><NavLink to="/latest" onClick={() => setOpen(false)} className={linkClass}>Latest</NavLink><NavLink to="/trending" onClick={() => setOpen(false)} className={linkClass}>Trending</NavLink><NavLink to="/search" onClick={() => setOpen(false)} className={linkClass}>Search</NavLink>{categories.map((category) => <NavLink key={category} to={`/category/${category}`} onClick={() => setOpen(false)} className={linkClass}>{category}</NavLink>)}{user ? <button type="button" onClick={() => { logout(); setOpen(false); }} className="rounded-full px-3 py-2 text-left text-sm font-bold text-red-600">Log out</button> : <NavLink to="/login" onClick={() => setOpen(false)} className={linkClass}>Login</NavLink>}</div></nav>}
      </div>
    </header>
  );
}

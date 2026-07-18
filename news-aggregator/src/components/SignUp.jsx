import { useState } from 'react';
import { ArrowLeft, Instagram } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function SignUp({ onBack, onSignedUp, theme, onToggleTheme }) {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: '' }));
    setSubmitted(false);
  }

  function validate() {
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (form.password.length < 8) nextErrors.password = 'Use at least 8 characters.';
    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    const valid = Object.keys(nextErrors).length === 0;
    setSubmitted(valid);
    if (valid) onSignedUp?.({ fullName: form.fullName.trim(), email: form.email.trim().toLowerCase() });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-10 text-ink dark:bg-slate-950 dark:text-white">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="mb-8 flex items-center justify-between gap-4">
          <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-bold text-cyan-700 dark:text-cyan-300">
            <ArrowLeft size={17} aria-hidden="true" /> Back to NewsReader
          </button>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
        <p className="text-xs font-black uppercase tracking-[0.22em] text-cyan-700">Join the brief</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Create your account</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">Save stories and build a reading list that follows you.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4">
          {[
            ['fullName', 'Full Name', 'text', 'name'],
            ['email', 'Email', 'email', 'email'],
            ['password', 'Password', 'password', 'new-password'],
          ].map(([name, label, type, autoComplete]) => (
            <label key={name} className="block text-sm font-bold text-ink dark:text-slate-100">
              {label}
              <input
                name={name}
                type={type}
                autoComplete={autoComplete}
                value={form[name]}
                onChange={updateField}
                className={`mt-2 w-full rounded-xl border bg-slate-50 px-4 py-3 font-normal outline-none ring-cyan-500 transition focus:ring-2 dark:border-slate-700 dark:bg-slate-950 ${errors[name] ? 'border-red-400' : 'border-slate-200'}`}
              />
              {errors[name] && <span className="mt-1 block text-xs font-semibold text-red-600">{errors[name]}</span>}
            </label>
          ))}
          <button type="submit" className="w-full rounded-xl bg-ink px-4 py-3.5 font-bold text-white transition hover:bg-cyan-700">Sign Up</button>
          {submitted && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-700">Your details are valid and ready to connect to authentication.</p>}
        </form>

        <div className="my-6 flex items-center gap-3 text-xs font-black uppercase tracking-wider text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /> or continue with <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-bold text-slate-700 transition hover:border-cyan-500 dark:border-slate-700 dark:text-slate-200"><span className="font-black text-[#4285F4]">G</span> Google</button>
          <button type="button" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-bold text-slate-700 transition hover:border-pink-500 dark:border-slate-700 dark:text-slate-200"><Instagram size={17} className="text-pink-500" aria-hidden="true" /> Instagram</button>
        </div>
      </section>
    </main>
  );
}

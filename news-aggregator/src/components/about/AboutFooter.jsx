import { Link } from 'react-router-dom';

export default function AboutFooter() {
  return <footer className="mt-4 border-t border-white/10 pt-8 text-center"><p className="text-sm font-bold text-slate-300">Made with care by the NewsReader Team</p><p className="mt-2 text-xs text-slate-500">© {new Date().getFullYear()} NewsReader. All rights reserved.</p><nav className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-bold text-slate-400" aria-label="About footer links"><Link className="hover:text-cyan-300" to="/privacy-policy">Privacy Policy</Link><Link className="hover:text-cyan-300" to="/terms">Terms of Service</Link><Link className="hover:text-cyan-300" to="/contact">Contact Us</Link></nav></footer>;
}

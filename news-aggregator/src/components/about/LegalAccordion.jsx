import { ChevronDown, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LegalAccordion({ item, open, onToggle }) {
  const panelId = `legal-panel-${item.id}`;
  const buttonId = `legal-button-${item.id}`;
  return <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05]"><button id={buttonId} type="button" onClick={onToggle} aria-expanded={open} aria-controls={panelId} className="flex min-h-16 w-full items-center justify-between gap-4 px-5 text-left text-sm font-bold text-white transition hover:bg-white/[0.05] focus-visible:outline-cyan-300"><span>{item.title}</span><ChevronDown size={18} className={`shrink-0 text-slate-400 transition-transform duration-300 ${open ? 'rotate-180 text-cyan-300' : ''}`} aria-hidden="true" /></button><div id={panelId} role="region" aria-labelledby={buttonId} className={`grid transition-[grid-template-rows,opacity] duration-300 ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}><div className="min-h-0 overflow-hidden"><div className="border-t border-white/10 px-5 pb-5 pt-4 text-sm leading-7 text-slate-400"><p>{item.summary}</p>{item.route && <Link to={item.route} className="mt-4 inline-flex items-center gap-1.5 font-bold text-cyan-300 hover:text-cyan-200">Read full policy <ExternalLink size={14} /></Link>}</div></div></div></div>;
}

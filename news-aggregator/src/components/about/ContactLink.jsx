export default function ContactLink({ contact, icon: Icon, compact = false }) {
  const configured = contact && contact.href && !/^(WEBSITE_URL|INSTAGRAM_URL|WHATSAPP_URL|TIKTOK_URL|CONTACT_EMAIL|PHONE_NUMBER|mailto:CONTACT_EMAIL|tel:PHONE_NUMBER)$/.test(contact.href);
  const label = configured ? contact.label : 'Link coming soon';
  const className = `group flex flex-col items-center gap-3 rounded-2xl p-3 text-center transition focus-within:bg-white/10 hover:-translate-y-1 hover:bg-white/10 ${compact ? 'min-w-24' : ''}`;

  if (!configured) {
    return <div className={`${className} cursor-not-allowed opacity-65`} title="Link coming soon"><span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-slate-400"><Icon size={22} aria-hidden="true" /></span><span className="text-xs font-bold text-slate-400">{contact?.label}</span><span className="text-[10px] text-slate-500">Link coming soon</span></div>;
  }

  return <a className={className} href={contact.href} target="_blank" rel="noopener noreferrer" aria-label={`Open NewsReader ${contact.label}`} title={`Open ${contact.label}`}><span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-slate-300 transition group-hover:border-cyan-400 group-hover:bg-cyan-400 group-hover:text-slate-950"><Icon size={22} aria-hidden="true" /></span><span className="text-xs font-bold text-slate-200">{contact.label}</span></a>;
}

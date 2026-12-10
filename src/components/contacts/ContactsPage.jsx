import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Flame, HeartPulse, LifeBuoy, Phone, ShieldAlert } from 'lucide-react';

const CONTACTS = [
  { name: 'National emergency', number: '112', detail: 'Police, fire and medical emergencies', source: '112.gov.in', url: 'https://112.gov.in/' , icon: ShieldAlert },
  { name: 'Ambulance', number: '108', detail: 'Emergency medical transport', source: 'Emergency helpline', url: 'https://112.gov.in/', icon: HeartPulse },
  { name: 'Fire service', number: '101', detail: 'Fire and rescue response', source: 'Emergency helpline', url: 'https://112.gov.in/', icon: Flame },
  { name: 'State disaster control room', number: '1070 / 1077', detail: 'National and district disaster help desks', source: 'NDMA SACHET', url: 'https://sachet.ndma.gov.in/HelpDesk', icon: LifeBuoy },
  { name: 'NDRF disaster distress support', number: '+91 97110 77372', detail: 'Disaster distress helpline', source: 'National Disaster Response Force', url: 'https://www.ndrf.gov.in/', icon: Phone },
];

export default function ContactsPage() {
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState('');
  const visible = CONTACTS.filter((item) => `${item.name} ${item.number} ${item.detail}`.toLowerCase().includes(search.toLowerCase()));
  const copy = async (number) => {
    await navigator.clipboard.writeText(number);
    setCopied(number);
    setTimeout(() => setCopied(''), 1800);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div><p className="text-xs font-bold text-slate-500">Government & emergency contacts</p><h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">Get help by phone</h1><p className="mt-2 text-sm text-slate-600">Use 112 for an immediate emergency. These calls do not go through this website.</p></div>
        <a href="tel:112" className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white hover:bg-red-800"><Phone size={17} /> Call 112</a>
      </section>
      <div className="relative max-w-lg"><Copy size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search contacts" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" /></div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visible.map((item) => {
          const Icon = item.icon;
          return <article key={item.number} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col gap-4">
            <div className="flex items-start gap-3"><div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center"><Icon size={19} /></div><div><h2 className="font-semibold text-slate-950">{item.name}</h2><p className="mt-1 text-sm text-slate-600">{item.detail}</p></div></div>
            <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4"><a href={`tel:${item.number.replace(/[^+\d]/g, '')}`} className="text-xl font-bold tracking-tight text-slate-950">{item.number}</a><div className="flex gap-2"><button type="button" onClick={() => copy(item.number)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">{copied === item.number ? <><Check size={14} className="inline" /> Copied</> : <><Copy size={14} className="inline" /> Copy</>}</button><a href={item.url} target="_blank" rel="noreferrer" aria-label={`Verify ${item.name} source`} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><ExternalLink size={15} /></a></div></div>
            <p className="text-xs text-slate-400">Source: {item.source}</p>
          </article>;
        })}
      </div>
      {visible.length === 0 && <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">No matching contacts.</p>}
    </div>
  );
}

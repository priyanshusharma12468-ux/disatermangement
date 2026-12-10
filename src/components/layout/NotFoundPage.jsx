import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, Map, Siren } from 'lucide-react';
import { useAlerts } from '../../context/AlertsContext';

export default function NotFoundPage() {
  const { openSOS } = useAlerts();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-12 animate-fade-up">
      <div className="w-20 h-20 rounded-3xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shadow-lg shadow-red-500/10 mb-4">
        <Compass size={40} className="text-red-500" />
      </div>

      <span className="text-xs font-black uppercase tracking-widest text-red-600 bg-red-100/60 px-2.5 py-1 rounded-full mb-2">
        Error 404 · Route Not Found
      </span>

      <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
        You've Navigated Off-Grid
      </h1>

      <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-md mx-auto mt-2 leading-relaxed">
        The disaster network route or portal view you requested does not exist or has been relocated.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
        <Link
          to="/"
          className="px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 shadow-md transition"
        >
          <Home size={15} />
          <span>Return Home</span>
        </Link>

        <Link
          to="/map"
          className="px-5 py-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-2 transition"
        >
          <Map size={15} />
          <span>Open Live Map</span>
        </Link>

        <button
          onClick={openSOS}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition"
        >
          <Siren size={15} />
          <span>Emergency SOS</span>
        </button>
      </div>
    </div>
  );
}

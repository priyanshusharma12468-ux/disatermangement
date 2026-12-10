import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import BottomNav from './BottomNav';
import { useAlerts } from '../../context/AlertsContext';
import EmergencySOSView from '../sos/EmergencySOSView';
import { X } from 'lucide-react';

export default function AppLayout() {
  const { isSOSOpen, closeSOS } = useAlerts();

  return (
    <div className="min-h-screen text-slate-800 flex flex-col justify-between selection:bg-red-500/10 selection:text-red-600 pb-16 md:pb-0 relative overflow-x-hidden">

      <div className="ambient-bg">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
      </div>

      <div className="relative z-10 flex flex-col flex-1">
        
        <Header />

        <main className="max-w-[1600px] mx-auto px-4 sm:px-6 xl:px-10 py-8 flex-1 w-full animate-fade-up">
          <Outlet />
        </main>
      </div>

      <footer className="relative z-10 text-center py-6 text-xs text-slate-500 border-t border-slate-200/80 bg-white/90 backdrop-blur-xl mt-8">
        <div className="max-w-[1600px] mx-auto px-4 space-y-1">
          <p className="font-bold text-slate-800">
            🛡️ SAFER INDIA — Automated Framework for Emergency, Disaster Alert &amp; Relief Operations
          </p>
          <p className="font-medium text-slate-500">
            Weather &amp; map data from Open-Meteo, USGS and OpenStreetMap &nbsp;·&nbsp; Emergency: <strong className="text-red-600 font-bold">112</strong> &nbsp;·&nbsp; Official alerts: IMD &amp; NDMA SACHET
          </p>
        </div>
      </footer>

      <BottomNav />

      {isSOSOpen && (
        <div 
          className="fixed inset-0 z-[9990] flex items-center justify-center modal-overlay p-3 sm:p-5 bg-slate-950/60 backdrop-blur-md"
          onClick={(e) => e.target === e.currentTarget && closeSOS()}
        >
          <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden modal-panel max-h-[92vh] overflow-y-auto relative">
            <EmergencySOSView isModal onClose={closeSOS} />
          </div>
        </div>
      )}

    </div>
  );
}

import React from 'react';
import { 
  ShieldCheck, 
  HeartHandshake, 
  Radio, 
  MapPin, 
  Cpu, 
  Database, 
  Globe, 
  Lock
} from 'lucide-react';

export default function AboutPage({ onNavigate }) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">

      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-3 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-black uppercase tracking-wider">
            <ShieldCheck size={14} />
            <span>Civic-Tech Emergency Network</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            SAFER India
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
            Scalable Automated Framework for Emergency & Relief (SAFER) is an open, resilient civic-tech platform bridging citizens, first responders, and government disaster management cells during national crises.
          </p>
        </div>

        <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-red-600 to-rose-500 text-white flex items-center justify-center shadow-xl shadow-red-500/30 shrink-0">
          <HeartHandshake size={48} className="fill-white/20" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card rounded-3xl p-5 space-y-2.5">
          <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
            <Radio size={20} />
          </div>
          <h3 className="font-black text-sm text-slate-900">Zero-Latency Alerting</h3>
          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            Multi-channel dissemination connecting meteorological radar satellites directly with local sirens and mobile pushes.
          </p>
        </div>

        <div className="glass-card rounded-3xl p-5 space-y-2.5">
          <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
            <MapPin size={20} />
          </div>
          <h3 className="font-black text-sm text-slate-900">Geospatial Triage</h3>
          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            Interactive OpenStreetMap Leaflet layers pinpointing relief havens, ICU vacancies, and ground flood inundation in real-time.
          </p>
        </div>

        <div className="glass-card rounded-3xl p-5 space-y-2.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <Cpu size={20} />
          </div>
          <h3 className="font-black text-sm text-slate-900">Workflow Orchestration</h3>
          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            State-machine workflow engine that tracks citizen distress calls from initial logging to verified rescue and resolution.
          </p>
        </div>
      </div>

      <div className="glass-card rounded-3xl p-6 sm:p-7 space-y-4">
        <h2 className="text-base font-black text-slate-900">
          Telemetry & Open API Integration Architecture
        </h2>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-white/80 border border-slate-200/80 flex items-start gap-3">
            <Globe size={18} className="text-blue-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-slate-900">United States Geological Survey (USGS) Seismic Feed</p>
              <p className="text-slate-500">Live JSON earthquake telemetry parsed in real-time to alert citizens to regional tectonic tremors.</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 border border-slate-200/80 flex items-start gap-3">
            <Radio size={18} className="text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-slate-900">Open-Meteo & IMD Numerical Weather Prediction</p>
              <p className="text-slate-500">Hourly meteorological forecasts, rain precipitation metrics, and extreme squall wind gusts.</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 border border-slate-200/80 flex items-start gap-3">
            <Database size={18} className="text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-slate-900">Local Government & Hospital Grid Telemetry</p>
              <p className="text-slate-500">Dynamic tracking of ICU bed availability, blood bank inventories, and shelter occupancy capacities.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-3xl p-6 border-amber-300/80 bg-amber-50/40 space-y-2 text-xs">
        <div className="flex items-center gap-2 font-black text-amber-800">
          <Lock size={15} />
          <span>Official Emergency Protocol Disclaimer</span>
        </div>
        <p className="text-slate-600 leading-relaxed font-medium">
          SAFER is a civic-tech emergency preparedness platform. In any life-threatening disaster or immediate medical trauma, citizens are strongly advised to directly dial <strong className="text-red-600 font-black">112</strong> (National Unified Emergency) or <strong className="text-blue-600 font-black">108</strong> (Ambulance). Do not delay evacuation while checking digital services.
        </p>
      </div>

      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          onClick={() => onNavigate('home')}
          className="px-6 py-3 rounded-2xl bg-slate-900 text-white font-black text-xs hover:bg-slate-800 transition"
        >
          Return to Dashboard
        </button>
      </div>

    </div>
  );
}

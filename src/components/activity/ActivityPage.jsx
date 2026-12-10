import React, { useState, useEffect } from 'react';
import { 
  UserCheck, 
  MapPin, 
  Siren, 
  Activity, 
  ArrowRight
} from 'lucide-react';
import workflowApi from '../../services/workflowApi';

export default function ActivityPage({ onNavigate, onOpenSOS }) {
  const [incidents, setIncidents] = useState([]);
  const [sosList, setSosList] = useState([]);

  useEffect(() => {
    setIncidents(workflowApi.getIncidents());
    try {
      const stored = localStorage.getItem('safer_sos_requests');
      setSosList(stored ? JSON.parse(stored) : []);
    } catch {
      setSosList([]);
    }

    const unsub = workflowApi.subscribe(() => {
      setIncidents(workflowApi.getIncidents());
    });
    return () => unsub();
  }, []);

  return (
    <div className="space-y-6">

      <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 text-xs font-black uppercase tracking-wider">
            <UserCheck size={14} />
            <span>Citizen Incident Tracking & Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            My Activity & Emergency Submissions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-2xl">
            Live status of your submitted disaster reports, SOS distress beacons, and civic relief requests tracked across the NDRF pipeline.
          </p>
        </div>

        <button
          onClick={() => onNavigate('report')}
          className="px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs transition flex items-center gap-2"
        >
          <span>Report New Hazard</span>
          <ArrowRight size={13} />
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <Siren size={16} className="text-red-600" />
            <span>Active Emergency SOS Distress Beacons ({sosList.length})</span>
          </h2>
          <button 
            onClick={onOpenSOS}
            className="text-xs font-extrabold text-red-600 hover:underline"
          >
            Open SOS Dispatcher
          </button>
        </div>

        {sosList.length === 0 ? (
          <div className="glass-card rounded-3xl p-6 text-center text-xs text-slate-400 space-y-1">
            <p className="font-bold text-slate-600">No active SOS distress signals triggered.</p>
            <p>Your beacon is inactive. Tap SOS in an urgent life-safety crisis.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sosList.map((sos, i) => (
              <div 
                key={i}
                className="glass-card rounded-3xl p-5 border-l-4 border-l-red-600 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-white bg-red-600 px-2.5 py-0.5 rounded-lg animate-pulse">
                      ACTIVE SOS
                    </span>
                    <span className="text-xs font-black text-slate-700">{sos.id}</span>
                    <span className="text-xs text-slate-400">({sos.type} Emergency)</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 flex items-center gap-1.5 pt-1">
                    <MapPin size={13} className="text-red-500" />
                    <span>{sos.location}</span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Dispatched Unit: <strong className="text-slate-800">{sos.responseTeam}</strong> · ETA: <strong className="text-red-600">{sos.eta}</strong>
                  </p>
                </div>

                <button
                  onClick={onOpenSOS}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs transition"
                >
                  Manage Active SOS
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-black uppercase tracking-wider text-slate-700 px-1">
          Recent Citizen Field Reports ({incidents.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {incidents.map((incident) => (
            <div 
              key={incident.id}
              className="glass-card glass-card-hover rounded-3xl p-5 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                    {incident.id} · {incident.category}
                  </span>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                    incident.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {incident.status}
                  </span>
                </div>

                <h3 className="text-sm font-black text-slate-900 leading-snug">
                  {incident.title}
                </h3>
                <p className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                  <MapPin size={11} className="text-red-500 shrink-0" />
                  <span className="truncate">{incident.location}</span>
                </p>
                <p className="text-xs text-slate-600 italic">
                  "{incident.notes}"
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400 font-semibold">{incident.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

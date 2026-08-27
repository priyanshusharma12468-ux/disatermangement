import React, { useState, useRef } from 'react';
import { 
  Siren, 
  ShieldCheck, 
  Truck, 
  Flame, 
  MoreHorizontal,
  CheckCircle2,
  Clock,
  MapPin,
  AlertOctagon,
  RefreshCw,
  PhoneCall,
  Copy,
  Check,
  Radio,
  Globe,
  Share2,
  Shield
} from 'lucide-react';

const STORAGE_KEY_SOS = 'safer_sos_requests';

const getStoredSOS = () => {
  try {
    const item = localStorage.getItem(STORAGE_KEY_SOS);
    return item ? JSON.parse(item) : [];
  } catch (e) {
    return [];
  }
};

const saveStoredSOS = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY_SOS, JSON.stringify(list));
  } catch (e) {}
};

export default function EmergencySOSView() {
  const [emergencyType, setEmergencyType] = useState('Disaster');
  const [holdingProgress, setHoldingProgress] = useState(0);
  const [copiedGps, setCopiedGps] = useState(false);

  const [activeSOS, setActiveSOS] = useState(() => {
    const list = getStoredSOS();
    return list.length > 0 ? list[0] : null;
  });

  const intervalRef = useRef(null);

  const startHolding = () => {
    if (activeSOS) return;
    setHoldingProgress(0);
    
    let current = 0;
    intervalRef.current = setInterval(() => {
      current += 5;
      setHoldingProgress(current);
      if (current >= 100) {
        clearInterval(intervalRef.current);
        triggerSOS();
      }
    }, 80);
  };

  const stopHolding = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (holdingProgress < 100) setHoldingProgress(0);
  };

  const triggerSOS = () => {
    const newSOS = {
      id: `SOS-${Math.floor(1000 + Math.random() * 9000)}`,
      type: emergencyType,
      location: 'Sector 17, Chandigarh, India',
      coordinates: { lat: 30.7333, lng: 76.7794 },
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      responseTeam: 'Medical & NDRF Team Alpha (Dispatched)',
      eta: '6 minutes',
      status: 'ACTIVE'
    };

    const existing = getStoredSOS();
    const updated = [newSOS, ...existing];
    saveStoredSOS(updated);
    setActiveSOS(newSOS);
    setHoldingProgress(0);
  };

  const cancelSOS = () => {
    if (window.confirm("Are you sure you want to cancel the active SOS emergency signal?")) {
      saveStoredSOS([]);
      setActiveSOS(null);
    }
  };

  const handleCopyGPS = () => {
    const link = `https://maps.google.com/?q=30.7333,76.7794 (EMERGENCY SOS - Sector 17, Chandigarh)`;
    navigator.clipboard.writeText(link);
    setCopiedGps(true);
    setTimeout(() => setCopiedGps(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-rose-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl space-y-3 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider">
              <Siren size={14} className="animate-pulse text-amber-300" />
              <span>Instant Dispatch & GPS Broadcast Engine</span>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-red-100">
              <Radio size={14} className="animate-pulse text-emerald-300" />
              <span>GPS Telemetry Locked (30.7333° N, 76.7794° E)</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Emergency SOS Dispatcher
          </h1>
          <p className="text-xs sm:text-sm text-red-100 font-medium max-w-2xl leading-relaxed">
            Press and hold the red SOS button to broadcast your precise live GPS location and dispatch nearby emergency rescue units immediately.
          </p>
        </div>
      </div>

      {activeSOS ? (
        <div className="bg-red-50 p-6 rounded-3xl border-2 border-red-500 shadow-lg space-y-4 animate-slide-up">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-red-200 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-red-600 animate-ping" />
              <h3 className="font-black text-lg text-red-700">🔴 SOS BROADCAST ACTIVE</h3>
            </div>
            <span className="text-xs font-mono font-extrabold bg-white text-red-700 px-3.5 py-1 rounded-full border border-red-300 shadow-xs">
              ID: {activeSOS.id}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
            <div className="bg-white p-3.5 rounded-2xl border border-red-200 space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400">Broadcasted Location</span>
              <p className="font-black text-slate-900 text-sm">{activeSOS.location}</p>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-red-200 space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400">Assigned Response Unit</span>
              <p className="font-black text-purple-700 text-sm">{activeSOS.responseTeam}</p>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-red-200 space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400">Estimated Response Time</span>
              <p className="font-black text-emerald-700 text-sm">{activeSOS.eta}</p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <a
              href="tel:112"
              className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition shadow-md flex items-center gap-1.5"
            >
              <PhoneCall size={14} />
              <span>Call Dispatcher 112</span>
            </a>

            <button
              onClick={cancelSOS}
              className="bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl border border-slate-300 transition"
            >
              Cancel SOS Signal
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
          
          <div className="space-y-3 text-center max-w-lg mx-auto">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
              1. Select Emergency Type:
            </span>
            <div className="flex flex-wrap justify-center gap-2">
              {[
                { label: 'Medical', icon: '🚑' },
                { label: 'Fire', icon: '🚒' },
                { label: 'Police', icon: '👮' },
                { label: 'Disaster', icon: '🌊' },
                { label: 'NDRF Rescue', icon: '⚓' }
              ].map((t) => {
                const isActive = emergencyType === t.label;
                return (
                  <button
                    key={t.label}
                    onClick={() => setEmergencyType(t.label)}
                    className={`px-4 py-2.5 text-xs font-bold rounded-2xl transition-all shadow-xs ${
                      isActive
                        ? 'bg-red-600 text-white shadow-md shadow-red-500/20'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <span>{t.icon} {t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 space-y-4 text-xs font-semibold text-slate-700">
              <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <CheckCircle2 size={18} className="text-red-600" />
                <span>How SOS Works</span>
              </h4>
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-xl bg-red-100 text-red-700 flex items-center justify-center text-xs font-black shrink-0">1</span>
                <p className="pt-0.5">Select emergency type and press & hold the center SOS button for 2 seconds.</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-xl bg-red-100 text-red-700 flex items-center justify-center text-xs font-black shrink-0">2</span>
                <p className="pt-0.5">Your precise GPS coordinates and medical telemetry are broadcasted.</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-xl bg-red-100 text-red-700 flex items-center justify-center text-xs font-black shrink-0">3</span>
                <p className="pt-0.5">Nearest available NDRF / Ambulance team is dispatched with live ETA.</p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center py-2 space-y-4">
              <div className="relative flex items-center justify-center select-none">
                <span className="absolute w-56 h-56 rounded-full bg-red-100 animate-ping opacity-40 pointer-events-none" />
                <span className="absolute w-44 h-44 rounded-full bg-red-200/60 pointer-events-none" />

                <button
                  onMouseDown={startHolding}
                  onMouseUp={stopHolding}
                  onTouchStart={startHolding}
                  onTouchEnd={stopHolding}
                  className="relative w-36 h-36 rounded-full bg-gradient-to-br from-red-600 via-red-600 to-rose-700 text-white flex flex-col items-center justify-center shadow-2xl shadow-red-600/40 hover:scale-105 active:scale-95 transition-transform cursor-pointer border-4 border-white"
                >
                  <Siren size={30} className="animate-pulse text-amber-300" />
                  <span className="text-2xl font-black tracking-wider mt-1">SOS</span>
                  <span className="text-[10px] font-extrabold tracking-tight opacity-90">Press & Hold 2s</span>
                </button>
              </div>

              <div className="w-52 space-y-1 text-center">
                <div className="bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
                  <div className="h-full bg-red-600 transition-all duration-100" style={{ width: `${holdingProgress}%` }} />
                </div>
                <p className="text-[11px] font-bold text-slate-500">
                  {holdingProgress > 0 ? `Broadcasting SOS signal (${holdingProgress}%)...` : 'Hold button to trigger emergency'}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 space-y-4 text-xs font-medium">
              <div className="space-y-1">
                <span className="font-extrabold text-slate-400 uppercase tracking-wider text-[10px]">Your Live GPS Location</span>
                <p className="font-black text-slate-900 text-sm">Sector 17, Chandigarh</p>
                <p className="text-slate-500 font-semibold">India · Coordinates: 30.7333° N, 76.7794° E</p>
              </div>

              <div className="border-t border-slate-200 pt-3 space-y-2">
                <span className="font-extrabold text-slate-400 uppercase tracking-wider text-[10px]">Selected Dispatch Service</span>
                <p className="text-slate-900 font-extrabold text-xs">{emergencyType} Response Unit</p>
                
                <button
                  onClick={handleCopyGPS}
                  className="w-full flex items-center justify-center gap-1.5 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs py-2 rounded-xl border border-slate-200 transition shadow-xs"
                >
                  {copiedGps ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-1"><Check size={14} /> GPS Link Copied!</span>
                  ) : (
                    <>
                      <Share2 size={14} className="text-blue-600" />
                      <span>Share Location via Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>

        </div>
      )}

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
          <PhoneCall size={18} className="text-red-600" />
          <span>Direct One-Tap Helpline Dialers</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <a 
            href="tel:100" 
            className="bg-slate-50 hover:bg-blue-50/60 p-4 rounded-2xl border border-slate-200 hover:border-blue-200 transition flex flex-col items-center justify-center gap-2 text-center group"
          >
            <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition shadow-xs">
              <ShieldCheck size={22} />
            </div>
            <div>
              <p className="text-xs font-black text-slate-900">Police Emergency</p>
              <p className="text-sm font-black text-blue-600 mt-0.5">100 / 112</p>
            </div>
          </a>

          <a 
            href="tel:108" 
            className="bg-slate-50 hover:bg-emerald-50/60 p-4 rounded-2xl border border-slate-200 hover:border-emerald-200 transition flex flex-col items-center justify-center gap-2 text-center group"
          >
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition shadow-xs">
              <Truck size={22} />
            </div>
            <div>
              <p className="text-xs font-black text-slate-900">Ambulance ICU</p>
              <p className="text-sm font-black text-emerald-600 mt-0.5">108 / 102</p>
            </div>
          </a>

          <a 
            href="tel:101" 
            className="bg-slate-50 hover:bg-red-50/60 p-4 rounded-2xl border border-slate-200 hover:border-red-200 transition flex flex-col items-center justify-center gap-2 text-center group"
          >
            <div className="w-11 h-11 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center group-hover:scale-110 transition shadow-xs">
              <Flame size={22} />
            </div>
            <div>
              <p className="text-xs font-black text-slate-900">Fire Brigade</p>
              <p className="text-sm font-black text-red-600 mt-0.5">101</p>
            </div>
          </a>

          <a 
            href="tel:1078" 
            className="bg-slate-50 hover:bg-purple-50/60 p-4 rounded-2xl border border-slate-200 hover:border-purple-200 transition flex flex-col items-center justify-center gap-2 text-center group"
          >
            <div className="w-11 h-11 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center group-hover:scale-110 transition shadow-xs">
              <MoreHorizontal size={22} />
            </div>
            <div>
              <p className="text-xs font-black text-slate-900">NDRF Rescue</p>
              <p className="text-sm font-black text-purple-600 mt-0.5">1078</p>
            </div>
          </a>
        </div>
      </div>

    </div>
  );
}

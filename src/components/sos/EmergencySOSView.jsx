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
  RefreshCw,
  PhoneCall,
  Share2,
  Radio,
  Check,
  X
} from 'lucide-react';
import workflowApi from '../../services/workflowApi';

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

export default function EmergencySOSView({ isModal = false, onClose }) {
  const [emergencyType, setEmergencyType] = useState('Disaster');
  const [holdingProgress, setHoldingProgress] = useState(0);
  const [liveCoords, setLiveCoords] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [activeSOS, setActiveSOS] = useState(() => {
    const list = getStoredSOS();
    return list.length > 0 ? list[0] : null;
  });

  const intervalRef = useRef(null);

  const detectGPS = () => {
    if (!navigator?.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLiveCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
      },
      () => {}
    );
  };

  const handleShareLocation = async () => {
    const coordsText = liveCoords
      ? `https://maps.google.com/?q=${liveCoords.lat},${liveCoords.lng}`
      : 'Emergency SOS Location — Please call 112';
    const message = `🚨 EMERGENCY SOS (${emergencyType})\n${coordsText}`;
    if (navigator?.share) {
      try {
        await navigator.share({ title: 'Emergency SOS Location', text: message });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(message);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {}
  };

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
      location: liveCoords ? `GPS ${liveCoords.lat}, ${liveCoords.lng}` : 'Local Device Request',
      coordinates: liveCoords,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      status: 'ACTIVE'
    };

    const existing = getStoredSOS();
    const updated = [newSOS, ...existing];
    saveStoredSOS(updated);
    setActiveSOS(newSOS);
    setHoldingProgress(0);

    workflowApi.logAction('Citizen SOS', 'SOS_TRIGGERED', newSOS.id, `Recorded a ${emergencyType} emergency request on this device. No responder was contacted.`);
  };

  const cancelSOS = () => {
    if (window.confirm("Are you sure you want to cancel the active SOS emergency signal?")) {
      saveStoredSOS([]);
      setActiveSOS(null);
      workflowApi.logAction('Citizen SOS', 'SOS_CANCELLED', 'Sector 17', 'Active SOS distress beacon stood down by user.');
    }
  };

  return (
    <div className={`space-y-5 ${isModal ? 'p-4 sm:p-6' : 'max-w-5xl mx-auto'}`}>

      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-red-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-72 h-72 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-500/20 border border-red-400/30 text-red-200 text-xs font-bold tracking-wide">
              <Siren size={14} className="text-red-400 animate-pulse" />
              <span>Emergency assistance</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={detectGPS}
                className="flex items-center gap-1.5 text-xs font-bold text-emerald-200 bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-500/30 px-3.5 py-1.5 rounded-full transition"
              >
                <Radio size={13} className="animate-pulse text-emerald-400" />
                <span>
                  {liveCoords
                    ? `GPS Locked (${liveCoords.lat}, ${liveCoords.lng})`
                    : 'Detect Live GPS'}
                </span>
              </button>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition active:scale-95"
                  aria-label="Close emergency modal"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                Get emergency help
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-2xl leading-relaxed mt-1.5">
                Records your SOS request on this device with live GPS coordinates. For immediate emergency dispatch, call 112.
              </p>
            </div>
            <button
              type="button"
              onClick={handleShareLocation}
              className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white transition"
            >
              {copiedLink ? <Check size={14} className="text-emerald-400" /> : <Share2 size={14} />}
              <span>{copiedLink ? 'SOS Link Copied!' : 'Share SOS Location'}</span>
            </button>
          </div>
        </div>
      </div>

      {activeSOS ? (
        <div className="glass-card bg-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-red-200 shadow-sm space-y-4 animate-slide-up">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-red-200 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
              <h3 className="font-bold text-base sm:text-lg text-slate-900">Request saved on this device</h3>
            </div>
            <span className="text-xs font-mono font-extrabold bg-white text-red-700 px-3.5 py-1 rounded-full border border-red-300 shadow-xs">
              ID: {activeSOS.id}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
            <p><strong>Type:</strong> {activeSOS.type} &nbsp; <strong>Location:</strong> {activeSOS.location}</p>
            <p className="mt-1 text-xs text-slate-500">No rescue unit has been dispatched. Call 112 to reach emergency services.</p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <a
              href="tel:112"
              className="bg-red-700 hover:bg-red-800 text-white font-bold text-sm px-5 py-3 rounded-xl transition flex items-center gap-2"
            >
              <PhoneCall size={14} />
              <span>Call emergency services · 112</span>
            </a>

            <button
              type="button"
              onClick={cancelSOS}
              className="glass-pill hover:bg-white text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl border border-slate-300 transition active:scale-95"
            >
              Cancel SOS Signal
            </button>
          </div>
        </div>
      ) : (
        <div className="glass-card p-5 sm:p-6 rounded-2xl sm:rounded-3xl space-y-5 bg-white/80 shadow-sm border border-slate-200/80">
          
          <div className="space-y-2.5 text-center">
            <span className="text-sm font-bold text-slate-700">
              What kind of help do you need?
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 max-w-2xl mx-auto">
              {[
                { label: 'Medical', icon: '🚑' },
                { label: 'Fire', icon: '🚒' },
                { label: 'Police', icon: '👮' },
                { label: 'Disaster', icon: '🌊' },
                { label: 'Rescue', icon: '🛟' }
              ].map((t) => {
                const isActive = emergencyType === t.label;
                return (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setEmergencyType(t.label)}
                    className={`px-3 py-2 text-xs font-bold rounded-2xl transition-all shadow-xs flex items-center justify-center gap-1.5 ${
                      isActive
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                    }`}
                  >
                    <span>{t.icon}</span>
                    <span className="whitespace-nowrap">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch pt-1">
            
            <div className="order-2 md:order-1 glass-card p-4 sm:p-5 rounded-2xl sm:rounded-3xl space-y-3 text-xs font-semibold text-slate-700 flex flex-col justify-center bg-white/70 border border-slate-200/70">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-1.5 pb-1 border-b border-slate-100">
                <CheckCircle2 size={16} className="text-red-600" />
                <span>How SOS Works</span>
              </h4>
              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-lg bg-red-100 text-red-700 flex items-center justify-center text-[11px] font-black shrink-0">1</span>
                  <p className="pt-0.5 text-xs leading-snug">Choose a help category, then press and hold SOS.</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-lg bg-red-100 text-red-700 flex items-center justify-center text-[11px] font-black shrink-0">2</span>
                  <p className="pt-0.5 text-xs leading-snug">Saves your SOS request and GPS coordinates locally.</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-lg bg-red-100 text-red-700 flex items-center justify-center text-[11px] font-black shrink-0">3</span>
                  <p className="pt-0.5 text-xs leading-snug">Call 112 to reach emergency responders.</p>
                </div>
              </div>
            </div>

            <div className="order-1 md:order-2 flex flex-col items-center justify-center py-2 sm:py-4 space-y-4">
              <div className="relative flex items-center justify-center select-none">
                <span className={`absolute rounded-full bg-red-100 pointer-events-none transition-all duration-300 ${holdingProgress > 0 ? 'w-44 h-44 opacity-70' : 'w-40 h-40 opacity-50'}`} />

                <button
                  type="button"
                  onPointerDown={startHolding}
                  onPointerUp={stopHolding}
                  onPointerLeave={stopHolding}
                  onPointerCancel={stopHolding}
                  onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') startHolding(); }}
                  onKeyUp={stopHolding}
                  onContextMenu={(e) => e.preventDefault()}
                  className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-red-700 hover:bg-red-800 text-white flex flex-col items-center justify-center shadow-lg shadow-red-900/20 active:scale-95 transition-transform cursor-pointer border-4 border-white select-none touch-none"
                  aria-label="Hold for 2 seconds to broadcast SOS"
                >
                  <Siren size={26} className="text-white" />
                  <span className="text-2xl font-black tracking-wider mt-0.5">SOS</span>
                  <span className="text-[10px] font-bold tracking-tight opacity-90">Hold 2s</span>
                </button>
              </div>

              <div className="w-52 space-y-1.5 text-center">
                <div className="bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
                  <div 
                    className="h-full bg-gradient-to-r from-red-500 to-rose-600 transition-all duration-100" 
                    style={{ width: `${holdingProgress}%` }} 
                  />
                </div>
                <p className="text-[11px] font-bold text-slate-600">
                  {holdingProgress > 0 ? `Saving local request (${holdingProgress}%)…` : 'Press and hold to record a request'}
                </p>
              </div>
            </div>

            <div className="order-3 md:order-3 glass-card p-4 sm:p-5 rounded-2xl sm:rounded-3xl space-y-3 text-xs font-medium flex flex-col justify-between bg-white/70 border border-slate-200/70">
              <div className="space-y-1">
                <span className="font-extrabold text-slate-400 uppercase tracking-wider text-[10px]">Emergency number</span>
                <p className="font-black text-slate-900 text-sm flex items-center gap-1">
                  <PhoneCall size={13} className="text-red-600 shrink-0" />
                  <span>112 · National emergency</span>
                </p>
                <p className="text-slate-500 font-medium text-xs">Call to contact emergency responders.</p>
              </div>

              <div className="border-t border-slate-200/80 pt-2.5 space-y-2">
                <div>
                  <span className="font-extrabold text-slate-400 uppercase tracking-wider text-[10px]">Request category</span>
                  <p className="text-slate-900 font-bold text-sm">{emergencyType}</p>
                </div>
                
              </div>
            </div>

          </div>

        </div>
      )}

      <div className="glass-card p-4 sm:p-5 rounded-2xl sm:rounded-3xl space-y-3 bg-white/80 shadow-sm border border-slate-200/80">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <PhoneCall size={15} className="text-red-600" />
                <span>Call for immediate assistance</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <a 
            href="tel:100" 
            className="p-3 rounded-2xl bg-slate-50 hover:bg-blue-50/60 border border-slate-200/70 hover:border-blue-200 transition flex items-center gap-2.5 group active:scale-95"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-105 transition shrink-0">
              <ShieldCheck size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-600 truncate">Police</p>
              <p className="text-xs font-black text-blue-700">100 / 112</p>
            </div>
          </a>

          <a 
            href="tel:108" 
            className="p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/60 border border-slate-200/70 hover:border-emerald-200 transition flex items-center gap-2.5 group active:scale-95"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition shrink-0">
              <Truck size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-600 truncate">Ambulance</p>
              <p className="text-xs font-black text-emerald-700">108 / 102</p>
            </div>
          </a>

          <a 
            href="tel:101" 
            className="p-3 rounded-2xl bg-slate-50 hover:bg-red-50/60 border border-slate-200/70 hover:border-red-200 transition flex items-center gap-2.5 group active:scale-95"
          >
            <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center group-hover:scale-105 transition shrink-0">
              <Flame size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-600 truncate">Fire Brigade</p>
              <p className="text-xs font-black text-red-700">101</p>
            </div>
          </a>

          <a 
            href="tel:1078" 
            className="p-3 rounded-2xl bg-slate-50 hover:bg-purple-50/60 border border-slate-200/70 hover:border-purple-200 transition flex items-center gap-2.5 group active:scale-95"
          >
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center group-hover:scale-105 transition shrink-0">
              <MoreHorizontal size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-600 truncate">NDRF Desk</p>
              <p className="text-xs font-black text-purple-700">1078</p>
            </div>
          </a>
        </div>
      </div>

    </div>
  );
}

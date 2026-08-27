import React, { useState } from 'react';
import { 
  Siren, 
  CheckCircle, 
  AlertTriangle, 
  Building2, 
  Cross, 
  FileEdit, 
  ArrowRight, 
  Users, 
  MapPin, 
  Clock, 
  Compass, 
  CloudRain, 
  Shield, 
  Navigation,
  Wind,
  Droplets,
  ShieldAlert,
  Radio,
  RefreshCw
} from 'lucide-react';

const STATIC_STATS = {
  activeIncidents: 14,
  warnings: 6,
  safeZones: 48,
  peopleAssisted: 12450,
  userLocation: 'Sector 17, Chandigarh, India'
};

const STATIC_ALERTS = [
  {
    id: 'alt-1',
    title: 'Flash Flood Warning - Low-lying Areas',
    location: 'Sector 17, Chandigarh (2.4 km away)',
    time: '10 mins ago',
    severity: 'High Risk'
  },
  {
    id: 'alt-2',
    title: 'Severe Thunderstorm & Wind Advisory',
    location: 'Mohali & Panchkula Region',
    time: '25 mins ago',
    severity: 'Medium Risk'
  },
  {
    id: 'alt-3',
    title: 'Traffic & Route Diversion Advisory',
    location: 'Himalayan Expressway Bypass',
    time: '1 hour ago',
    severity: 'Moderate Risk'
  }
];

const INDIAN_CITIES = {
  "Delhi": { state: "Delhi", temp: 32, feelsLike: 35, condition: "Partly Cloudy", humidity: "62%", wind: "14 km/h", rain: "0 mm", warning: { level: "YELLOW ALERT", title: "Heat & Air Quality Advisory", advisory: "Warm conditions expected. Keep hydration levels optimal and monitor local alerts.", badgeColor: "bg-amber-100 text-amber-800 border-amber-300" } },
  "Mumbai": { state: "Maharashtra", temp: 29, feelsLike: 33, condition: "High Humidity & Coastal Breeze", humidity: "78%", wind: "22 km/h", rain: "5 mm", warning: { level: "ORANGE ALERT", title: "High Tide & Coastal Squall Warning", advisory: "Squally weather likely along the coast. Fishermen advised not to venture into deep waters.", badgeColor: "bg-orange-100 text-orange-800 border-orange-300" } },
  "Chandigarh": { state: "Punjab/HR", temp: 28, feelsLike: 30, condition: "Heavy Rain", humidity: "82%", wind: "28 km/h", rain: "45 mm", warning: { level: "RED ALERT", title: "Heavy Inundation & Flash Flood Threat", advisory: "Heavy rainfall in catchment areas. Stay indoors and avoid waterlogged underpasses.", badgeColor: "bg-red-100 text-red-800 border-red-300" } },
  "Chennai": { state: "Tamil Nadu", temp: 31, feelsLike: 36, condition: "Scattered Showers", humidity: "75%", wind: "18 km/h", rain: "12 mm", warning: { level: "YELLOW ALERT", title: "Moderate Rain Forecast", advisory: "Localized waterlogging possible in vulnerable low-lying regions.", badgeColor: "bg-amber-100 text-amber-800 border-amber-300" } },
  "Kolkata": { state: "West Bengal", temp: 30, feelsLike: 34, condition: "Thunderstorms", humidity: "80%", wind: "20 km/h", rain: "18 mm", warning: { level: "ORANGE ALERT", title: "Thunderstorm with Lightning", advisory: "Take shelter in safe structures during lightning activity.", badgeColor: "bg-orange-100 text-orange-800 border-orange-300" } }
};

function InlineIMDWeatherWidget() {
  const [selectedCity, setSelectedCity] = useState("Chandigarh");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const cityData = INDIAN_CITIES[selectedCity] || INDIAN_CITIES["Chandigarh"];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 400);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm h-full flex flex-col overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/20">
            <Radio size={15} className="animate-pulse" />
          </div>
          <div>
            <h3 className="font-black text-xs text-slate-900">IMD Weather & Cyclone Radar Engine</h3>
            <p className="text-[10px] text-slate-400 font-medium">India Meteorological Dept Telemetry</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <MapPin size={12} className="text-blue-600" />
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="bg-slate-50 text-slate-800 text-[11px] font-bold py-1.5 px-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 max-w-[130px]"
          >
            {Object.keys(INDIAN_CITIES).map((c) => (
              <option key={c} value={c}>
                {c} ({INDIAN_CITIES[c].state})
              </option>
            ))}
          </select>
          <button
            onClick={handleRefresh}
            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition"
            title="Refresh Live Weather"
          >
            <RefreshCw size={12} className={isRefreshing ? 'animate-spin text-blue-600' : ''} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 shrink-0">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Current Temperature</span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-4xl font-black text-slate-900">{cityData.temp}°C</span>
            <span className="text-xs text-slate-500 font-semibold">Feels like {cityData.feelsLike}°C</span>
          </div>
          <p className="text-[11px] text-blue-600 font-bold mt-0.5">📍 {selectedCity}, India</p>
        </div>

        <div className="space-y-1.5 text-right text-xs">
          <div className="flex items-center gap-1.5 justify-end text-slate-600">
            <Droplets size={13} className="text-blue-500" />
            <span>Humid: <strong className="text-slate-900">{cityData.humidity}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 justify-end text-slate-600">
            <Wind size={13} className="text-cyan-600" />
            <span>Wind: <strong className="text-slate-900">{cityData.wind}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 justify-end text-slate-600">
            <CloudRain size={13} className="text-indigo-600" />
            <span>Rain: <strong className="text-slate-900">{cityData.rain}</strong></span>
          </div>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md border ${cityData.warning.badgeColor}`}>
            {cityData.warning.level}
          </span>
          <ShieldAlert size={18} className="text-amber-500 shrink-0" />
        </div>

        <h4 className="font-extrabold text-sm text-slate-900 mb-1">{cityData.warning.title}</h4>
        <p className="text-xs text-slate-500 font-medium leading-relaxed flex-1">
          {cityData.warning.advisory}
        </p>

        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 pt-2.5 mt-2 border-t border-slate-100">
          <span>Official IMD Satellite Telemetry • Live Sensor Sync</span>
          <span className="text-emerald-600 font-extrabold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active Grid Sync
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard({ onNavigate, onOpenSOS, userCoords, onUseMyLocation }) {
  const riskInfo = {
    level: "HIGH",
    score: 84,
    color: "text-red-600",
    bgColor: "bg-red-100"
  };

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden shadow-lg min-h-[340px] flex flex-col justify-between p-6 sm:p-8 bg-slate-900 text-white">
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-75 transition-transform duration-700 hover:scale-105"
            style={{ 
              backgroundImage: `url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80')` 
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/65 to-transparent" />

          <div className="relative z-10 self-end bg-white/90 backdrop-blur-md text-slate-800 p-3 px-4 rounded-2xl shadow-xl border border-white/40 max-w-xs flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl ${riskInfo.bgColor} flex items-center justify-center shrink-0`}>
              <Shield size={18} className={riskInfo.color} />
            </div>
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">YOUR AREA RISK</span>
                <button
                  onClick={onUseMyLocation}
                  className="text-[9px] font-black text-blue-600 hover:underline flex items-center gap-0.5"
                >
                  <Navigation size={9} /> GPS
                </button>
              </div>
              <p className={`text-xs font-black ${riskInfo.color}`}>
                {riskInfo.level} RISK ({riskInfo.score} / 100)
              </p>
              <p className="text-[10px] text-slate-500 font-semibold truncate">
                {userCoords ? `Lat: ${userCoords.lat.toFixed(2)}, Lng: ${userCoords.lng.toFixed(2)}` : STATIC_STATS.userLocation}
              </p>
            </div>
          </div>

          <div className="relative z-10 max-w-xl my-auto space-y-4 pt-4">
            <div className="space-y-1">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                <span className="text-white">Stay Informed.</span><br />
                <span className="text-red-500">Stay Safe.</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 font-medium max-w-md pt-1">
                Real-time disaster information and emergency assistance when you need it most.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={onOpenSOS}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-lg shadow-red-600/30 transition active:scale-95"
              >
                <Siren size={18} className="animate-pulse" />
                <span>Emergency SOS</span>
              </button>
              <button
                onClick={onOpenSOS}
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl border border-white/30 transition active:scale-95"
              >
                <Compass size={18} />
                <span>Get Emergency Help</span>
              </button>
            </div>
          </div>

        </div>

        <div className="lg:col-span-5 flex flex-col">
          <div className="flex-1 flex flex-col min-h-[340px]">
            <InlineIMDWeatherWidget />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={onOpenSOS}
          className="bg-red-600 text-white p-5 rounded-3xl shadow-lg shadow-red-500/20 hover:shadow-xl hover:shadow-red-500/30 transition cursor-pointer group relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full pointer-events-none" />
          <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center mb-3">
            <span className="text-white font-black text-lg">!</span>
          </div>
          <p className="text-3xl font-black text-white">{STATIC_STATS.activeIncidents}</p>
          <p className="text-xs font-bold text-red-100 mt-1">Active Incidents</p>
          <span className="text-[10px] font-extrabold text-white/70 group-hover:text-white transition mt-2 flex items-center gap-1">
            Emergency SOS <ArrowRight size={10} />
          </span>
        </div>

        <div
          onClick={onOpenSOS}
          className="bg-amber-500 text-white p-5 rounded-3xl shadow-lg shadow-amber-500/20 hover:shadow-xl hover:shadow-amber-500/30 transition cursor-pointer group relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full pointer-events-none" />
          <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center mb-3">
            <AlertTriangle size={18} className="text-white" />
          </div>
          <p className="text-3xl font-black text-white">{STATIC_STATS.warnings}</p>
          <p className="text-xs font-bold text-amber-100 mt-1">Warnings Issued</p>
          <span className="text-[10px] font-extrabold text-white/70 group-hover:text-white transition mt-2 flex items-center gap-1">
            Emergency SOS <ArrowRight size={10} />
          </span>
        </div>

        <div
          onClick={onOpenSOS}
          className="bg-emerald-600 text-white p-5 rounded-3xl shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:shadow-emerald-500/30 transition cursor-pointer group relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full pointer-events-none" />
          <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center mb-3">
            <CheckCircle size={18} className="text-white" />
          </div>
          <p className="text-3xl font-black text-white">{STATIC_STATS.safeZones}</p>
          <p className="text-xs font-bold text-emerald-100 mt-1">Safe Zones Open</p>
          <span className="text-[10px] font-extrabold text-white/70 group-hover:text-white transition mt-2 flex items-center gap-1">
            Emergency SOS <ArrowRight size={10} />
          </span>
        </div>

        <div
          onClick={onOpenSOS}
          className="bg-blue-600 text-white p-5 rounded-3xl shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition cursor-pointer group relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full pointer-events-none" />
          <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center mb-3">
            <Users size={18} className="text-white" />
          </div>
          <p className="text-3xl font-black text-white">{STATIC_STATS.peopleAssisted.toLocaleString()}</p>
          <p className="text-xs font-bold text-blue-100 mt-1">People Assisted</p>
          <span className="text-[10px] font-extrabold text-white/70 group-hover:text-white transition mt-2 flex items-center gap-1">
            Emergency SOS <ArrowRight size={10} />
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Quick Access</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

          <div
            onClick={onOpenSOS}
            className="bg-red-50 border border-red-100 hover:bg-red-100 p-4 rounded-3xl transition cursor-pointer flex flex-col gap-3 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-md shadow-red-500/20 group-hover:scale-110 transition">
              <MapPin size={20} />
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-slate-900">Emergency SOS</h3>
              <p className="text-[11px] text-slate-500 font-medium">Broadcast alert</p>
            </div>
          </div>

          <div
            onClick={onOpenSOS}
            className="bg-blue-50 border border-blue-100 hover:bg-blue-100 p-4 rounded-3xl transition cursor-pointer flex flex-col gap-3 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-110 transition">
              <Building2 size={20} />
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-slate-900">Relief Services</h3>
              <p className="text-[11px] text-slate-500 font-medium">Get assistance</p>
            </div>
          </div>

          <div
            onClick={onOpenSOS}
            className="bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 p-4 rounded-3xl transition cursor-pointer flex flex-col gap-3 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-110 transition">
              <Cross size={20} />
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-slate-900">Medical Help</h3>
              <p className="text-[11px] text-slate-500 font-medium">Ambulance & ICU</p>
            </div>
          </div>

          <div
            onClick={onOpenSOS}
            className="bg-purple-50 border border-purple-100 hover:bg-purple-100 p-4 rounded-3xl transition cursor-pointer flex flex-col gap-3 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20 group-hover:scale-110 transition">
              <FileEdit size={20} />
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-slate-900">Report Incident</h3>
              <p className="text-[11px] text-slate-500 font-medium">Emergency dispatch</p>
            </div>
          </div>

        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Recent Alerts</h2>
          <button
            onClick={onOpenSOS}
            className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1"
          >
            Emergency SOS <ArrowRight size={12} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STATIC_ALERTS.map((alert) => {
            const accent =
              alert.severity === 'High Risk'
                ? { bar: 'bg-red-500', bg: 'bg-red-50 border-red-200', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' }
                : alert.severity === 'Medium Risk'
                ? { bar: 'bg-amber-500', bg: 'bg-amber-50 border-amber-200', badge: 'bg-amber-100 text-amber-700', dot: 'bg-amber-400' }
                : { bar: 'bg-yellow-400', bg: 'bg-yellow-50 border-yellow-200', badge: 'bg-yellow-100 text-yellow-800', dot: 'bg-yellow-400' };

            return (
              <div
                key={alert.id}
                onClick={onOpenSOS}
                className={`relative rounded-3xl border p-4 cursor-pointer hover:shadow-md transition flex flex-col justify-between space-y-3 overflow-hidden ${accent.bg}`}
              >
                <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-3xl ${accent.bar}`} />

                <div className="space-y-1.5 pl-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full animate-pulse ${accent.dot}`} />
                    <h3 className="text-sm font-extrabold text-slate-900">{alert.title}</h3>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">{alert.location}</p>
                </div>

                <div className="flex items-center justify-between pl-2 text-[11px]">
                  <span className="text-slate-400 flex items-center gap-1 font-semibold">
                    <Clock size={11} /> {alert.time}
                  </span>
                  <span className={`font-extrabold px-2.5 py-0.5 rounded-full ${accent.badge}`}>
                    {alert.severity}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="pt-2 flex justify-center">
        <button
          onClick={onOpenSOS}
          className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-8 py-3.5 rounded-2xl shadow-md transition active:scale-95"
        >
          <Siren size={16} className="text-red-400" />
          <span>Launch Emergency SOS Dispatcher</span>
        </button>
      </div>

    </div>
  );
}

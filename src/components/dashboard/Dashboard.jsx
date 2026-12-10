import React, { useState, useEffect } from 'react';
import { 
  Siren, 
  CheckCircle, 
  AlertTriangle, 
  Building2, 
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
  RefreshCw,
  Search,
  FileEdit,
  HeartPulse
} from 'lucide-react';
import workflowApi, { NEARBY_RADIUS_METERS } from '../../services/workflowApi';
import { useAuth } from '../../context/AuthContext';

function InlineIMDWeatherWidget({ userCoords, geoStatus }) {
  const { selectedPlace, setSelectedPlace, requestUserLocation } = useAuth();
  const [point, setPoint] = useState(null);
  const [placeName, setPlaceName] = useState('My live location');
  const [search, setSearch] = useState('');
  const [searchError, setSearchError] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [liveWeather, setLiveWeather] = useState(null);

  const fetchWeather = async (coords, label) => {
    if (!coords) return;
    setIsRefreshing(true);
    try {
      const res = await workflowApi.fetchRealWeather(coords.lat, coords.lng);
      if (!res.success) throw new Error('Weather data is temporarily unavailable.');
      setLiveWeather(res);
      setPoint(coords);
      setPlaceName(label);
    } catch {
      setSearchError('Weather data is temporarily unavailable. Please try again.');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (selectedPlace?.coords) fetchWeather(selectedPlace.coords, selectedPlace.name);
  }, [selectedPlace?.coords?.lat, selectedPlace?.coords?.lng, selectedPlace?.name]);

  useEffect(() => {
    if (!selectedPlace && geoStatus === 'success' && userCoords) fetchWeather(userCoords, 'My live location');
  }, [selectedPlace, geoStatus, userCoords?.lat, userCoords?.lng]);

  const searchPlace = async (event) => {
    event.preventDefault();
    if (!search.trim()) return;
    setIsRefreshing(true);
    setSearchError('');
    try {
      const photonParams = new URLSearchParams({ q: search.trim(), limit: '5', lang: 'en' });
      let place = null;
      try {
        const response = await fetch(`https://photon.komoot.io/api/?${photonParams}`, { signal: AbortSignal.timeout(8000) });
        if (response.ok) {
          const result = await response.json();
          const feature = result.features?.find((item) => item.properties?.countrycode === 'in');
          if (feature) {
            const [lng, lat] = feature.geometry.coordinates;
            place = { lat, lng, label: [feature.properties.name, feature.properties.state, feature.properties.country].filter(Boolean).join(', ') };
          }
        }
      } catch { /* Try the secondary geocoder below. */ }
      if (!place) {
        const params = new URLSearchParams({ format: 'jsonv2', limit: '1', countrycodes: 'in', q: search.trim() });
        const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { signal: AbortSignal.timeout(8000) });
        if (!response.ok) throw new Error('Location search failed. Try again in a moment.');
        const [result] = await response.json();
        if (!result) throw new Error('No matching place found in India.');
        place = { lat: Number(result.lat), lng: Number(result.lon), label: result.display_name.split(',').slice(0, 2).join(', ') };
      }
      setSelectedPlace({ coords: { lat: Number(place.lat), lng: Number(place.lng) }, name: place.label || search.trim() });
      setSearch('');
      setIsRefreshing(false);
    } catch (error) { setSearchError(error.message || 'Unable to find this location.'); setIsRefreshing(false); }
  };

  const displayTemp = liveWeather?.success ? liveWeather.temp : '—';
  const displayHumidity = liveWeather?.success ? liveWeather.humidity : '—';
  const displayWind = liveWeather?.success ? liveWeather.wind : '—';
  const weatherLabel = ({0:'Clear sky',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Depositing rime fog',51:'Light drizzle',53:'Drizzle',55:'Heavy drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',71:'Light snow',80:'Rain showers',81:'Showers',82:'Heavy showers',95:'Thunderstorm',96:'Thunderstorm with hail',99:'Severe thunderstorm'})[liveWeather?.weatherCode] || 'Current conditions';

  return (
    <section className="rounded-3xl bg-white border border-slate-200 shadow-sm h-full overflow-hidden flex flex-col">
      <header className="p-5 border-b border-slate-100">
        <div className="flex items-start justify-between gap-3">
          <div><p className="text-xs font-semibold text-slate-500">Live weather outlook</p><h3 className="mt-1 text-lg font-bold text-slate-950">{placeName}</h3></div>
          <div className="flex gap-2">
            {selectedPlace && <button type="button" onClick={() => { setSelectedPlace(null); if (geoStatus !== 'success') requestUserLocation(); }} className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Use my location</button>}
            <button type="button" onClick={() => fetchWeather(point || userCoords, placeName)} disabled={isRefreshing || (!point && geoStatus !== 'success')} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40" aria-label="Refresh weather"><RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} /></button>
          </div>
        </div>
        <form onSubmit={searchPlace} className="mt-4 flex gap-2">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a place in India" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
          <button type="submit" disabled={isRefreshing} className="rounded-xl bg-slate-950 px-3.5 text-white hover:bg-slate-800 disabled:opacity-50" aria-label="Search location"><Search size={16} /></button>
        </form>
        {searchError && <p className="mt-2 text-xs text-red-700">{searchError}</p>}
      </header>

      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/80 shrink-0">
        <div>
            <span className="text-xs uppercase font-bold text-slate-500 tracking-wider block">Current temperature</span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-5xl font-bold tracking-tight text-slate-950">{liveWeather?.success ? `${displayTemp}°` : '—'}<span className="text-2xl">C</span></span>
          </div>
            <p className="text-sm text-blue-700 font-bold mt-1">{weatherLabel}</p>
        </div>

        <div className="space-y-2 text-right text-sm">
          <div className="flex items-center gap-1.5 justify-end text-slate-700 font-semibold">
            <Droplets size={13} className="text-blue-500" />
            <span>Humidity <strong className="text-slate-900 font-bold">{displayHumidity}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 justify-end text-slate-700 font-semibold">
            <Wind size={13} className="text-cyan-600" />
            <span>Wind <strong className="text-slate-900 font-bold">{displayWind}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 justify-end text-slate-700 font-semibold">
            <CloudRain size={13} className="text-indigo-600" />
            <span>Rain now <strong className="text-slate-900 font-bold">{liveWeather?.success ? liveWeather.rain : '—'}</strong></span>
          </div>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between">
          <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600">Forecast · next 24 hours</span>
          </div>

          <p className="text-sm text-slate-700 font-medium leading-relaxed">
            {liveWeather?.success ? `${liveWeather.precipitationProbability}% peak rain chance · ${liveWeather.forecastRain} mm forecast precipitation. Forecast values are model estimates.` : geoStatus === 'locating' ? 'Getting your live location…' : 'Live forecast unavailable. Allow location access or search a place.'}
          </p>
        </div>

        <div className="flex items-center justify-between text-xs font-medium text-slate-500 pt-3 mt-2 border-t border-slate-200/80">
          <span>Open-Meteo · {point ? `${point.lat.toFixed(2)}, ${point.lng.toFixed(2)}` : 'no location'}</span>
          <a href="https://mausam.imd.gov.in/" target="_blank" rel="noreferrer" className="font-semibold text-blue-700 hover:underline">Official IMD updates</a>
        </div>
      </div>
    </section>
  );
}

export default function Dashboard({ onNavigate, onOpenSOS, userCoords, geoStatus }) {
  const { selectedPlace } = useAuth();
  const nearbyCoords = selectedPlace?.coords || userCoords;
  const hasNearbyLocation = !!selectedPlace?.coords || geoStatus === 'success';
  const [areaWeather, setAreaWeather] = useState(null);
  const [nearbyTotals, setNearbyTotals] = useState(null);
  const [stats, setStats] = useState(workflowApi.getWorkflowStats());
  const [recentAlerts, setRecentAlerts] = useState(workflowApi.getAlerts().slice(0, 3));

  useEffect(() => {
    const unsub = workflowApi.subscribe(() => {
      setStats(workflowApi.getWorkflowStats());
      setRecentAlerts(workflowApi.getAlerts().slice(0, 3));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let active = true;
    if (hasNearbyLocation && nearbyCoords) {
      workflowApi.fetchRealWeather(nearbyCoords.lat, nearbyCoords.lng).then((result) => { if (active) setAreaWeather(result); });
      Promise.all([
        workflowApi.fetchNearbyPlaces('shelter', nearbyCoords.lat, nearbyCoords.lng, NEARBY_RADIUS_METERS),
        workflowApi.fetchNearbyPlaces('hospital', nearbyCoords.lat, nearbyCoords.lng, NEARBY_RADIUS_METERS),
      ]).then(([shelters, hospitals]) => { if (active) setNearbyTotals({ shelters: shelters.success ? shelters.places.length : null, hospitals: hospitals.success ? hospitals.places.length : null }); });
    }
    return () => { active = false; };
  }, [hasNearbyLocation, nearbyCoords?.lat, nearbyCoords?.lng]);

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden shadow-xl min-h-[390px] flex flex-col justify-between p-6 sm:p-9 bg-slate-900 text-white">
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-70 transition-transform duration-700 hover:scale-105"
            style={{ 
              backgroundImage: `url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80')` 
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-transparent" />

          <div 
            onClick={() => onNavigate('risk-score')}
            role="button" tabIndex={0} onKeyDown={(event) => event.key === 'Enter' && onNavigate('risk-score')}
            className="relative z-10 self-end glass-card-hover bg-white/95 backdrop-blur-md text-slate-800 p-4 px-5 rounded-2xl shadow-xl border border-white max-w-sm flex items-center gap-4 cursor-pointer group focus:outline-none focus:ring-4 focus:ring-blue-300"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Shield size={19} />
            </div>
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-800">Local hazard outlook</span>
                <span className="text-[9px] font-black text-blue-600 flex items-center gap-0.5">
                  Inspect ➔
                </span>
              </div>
              <p className="text-sm font-semibold text-blue-800">
                {areaWeather?.success ? `${areaWeather.precipitationProbability}% rain chance · next 24h` : geoStatus === 'locating' ? 'Finding your live location…' : 'Location forecast unavailable'}
              </p>
              <p className="text-xs text-slate-600 font-semibold truncate">
                {geoStatus === 'success' && userCoords ? `GPS ${userCoords.lat.toFixed(3)}, ${userCoords.lng.toFixed(3)}` : 'Enable location to get local conditions'}
              </p>
              <p className="text-xs text-slate-500 mt-1">Forecast only · Open detailed outlook</p>
            </div>
          </div>

          <div className="relative z-10 max-w-xl my-auto space-y-4 pt-4">
            <div className="space-y-1">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                <span className="text-white">Stay Informed.</span><br />
                <span className="text-red-500">Stay Safe.</span>
              </h1>
            <p className="text-sm sm:text-base text-slate-200 font-medium max-w-lg pt-2 leading-relaxed">
                Local conditions, nearby services and clear steps to get help when you need it.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={onOpenSOS}
                className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-extrabold text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-lg shadow-red-600/30 transition active:scale-95"
              >
                <Siren size={18} className="animate-pulse" />
                <span>Emergency SOS</span>
              </button>
              
              <button
                onClick={() => onNavigate('map')}
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl border border-white/30 transition active:scale-95"
              >
                <Compass size={18} />
                <span>Open Live Map</span>
              </button>

              <button
                onClick={() => onNavigate('map')}
                className="flex items-center gap-2 bg-white text-slate-900 font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-sm transition hover:bg-slate-100 active:scale-95"
              >
                <ArrowRight size={16} />
                <span>Get Started</span>
              </button>

              <button
                onClick={() => onNavigate('report')}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-bold text-xs sm:text-sm px-4 py-3 rounded-2xl border border-white/20 transition active:scale-95"
              >
                <FileEdit size={16} />
                <span>Report Incident</span>
              </button>
            </div>
          </div>

        </div>

        <div className="lg:col-span-5 flex flex-col">
          <div className="flex-1 flex flex-col min-h-[390px]">
            <InlineIMDWeatherWidget userCoords={userCoords} geoStatus={geoStatus} />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        <div
          onClick={() => onNavigate('alerts')}
          className="glass-stat bg-white border border-slate-200 text-slate-900 p-5 rounded-2xl shadow-sm cursor-pointer group relative overflow-hidden"
        >
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center mb-4">
            <span className="font-bold text-lg">!</span>
          </div>
          <p className="text-3xl font-bold text-slate-950">{stats.activeIncidents}</p>
          <p className="text-sm font-semibold text-slate-700 mt-1">Active reports in app</p>
          <span className="text-xs font-semibold text-slate-500 group-hover:text-red-700 transition mt-2 flex items-center gap-1">
            View report list <ArrowRight size={12} />
          </span>
        </div>

        <div
          onClick={() => onNavigate('alerts')}
          className="glass-stat bg-white border border-slate-200 text-slate-900 p-5 rounded-2xl shadow-sm cursor-pointer group relative overflow-hidden"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
            <AlertTriangle size={18} />
          </div>
          <p className="text-3xl font-bold text-slate-950">{stats.activeAlertsCount}</p>
          <p className="text-sm font-semibold text-slate-700 mt-1">Saved app advisories</p>
          <span className="text-xs font-semibold text-slate-500 group-hover:text-amber-700 transition mt-2 flex items-center gap-1">
            Open advisories <ArrowRight size={12} />
          </span>
        </div>

        <div
          onClick={() => onNavigate('shelters')}
          className="glass-stat bg-white border border-slate-200 text-slate-900 p-5 rounded-2xl shadow-sm cursor-pointer group relative overflow-hidden"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
            <CheckCircle size={18} />
          </div>
          <p className="text-3xl font-bold text-slate-950">{nearbyTotals?.shelters ?? '—'}</p>
          <p className="text-sm font-semibold text-slate-700 mt-1">Mapped shelters · 100 km</p>
          <span className="text-xs font-semibold text-slate-500 group-hover:text-emerald-700 transition mt-2 flex items-center gap-1">
            View nearby listings <ArrowRight size={12} />
          </span>
        </div>

        <div
          onClick={() => onNavigate('hospitals')}
          className="glass-stat bg-white border border-slate-200 text-slate-900 p-5 rounded-2xl shadow-sm cursor-pointer group relative overflow-hidden"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
            <HeartPulse size={18} />
          </div>
          <p className="text-3xl font-bold text-slate-950">{nearbyTotals?.hospitals ?? '—'}</p>
          <p className="text-sm font-semibold text-slate-700 mt-1">Mapped hospitals · 100 km</p>
          <span className="text-xs font-semibold text-slate-500 group-hover:text-blue-700 transition mt-2 flex items-center gap-1">
            Find medical care <ArrowRight size={12} />
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Quick Access Services</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

          <div
            onClick={onOpenSOS}
            className="glass-card glass-card-hover p-5 rounded-2xl transition cursor-pointer flex flex-col gap-4 group border-slate-200"
          >
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center group-hover:bg-red-100 transition">
              <Siren size={19} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-950">Emergency SOS</h3>
              <p className="text-sm text-slate-600">Call 112 for immediate help</p>
            </div>
          </div>

          <div
            onClick={() => onNavigate('shelters')}
            className="glass-card glass-card-hover p-5 rounded-2xl transition cursor-pointer flex flex-col gap-4 group border-slate-200"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-100 transition">
              <Building2 size={20} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-950">Relief shelters</h3>
              <p className="text-sm text-slate-600">Mapped places near you</p>
            </div>
          </div>

          <div
            onClick={() => onNavigate('hospitals')}
            className="glass-card glass-card-hover p-5 rounded-2xl transition cursor-pointer flex flex-col gap-4 group border-slate-200"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:bg-blue-100 transition">
              <HeartPulse size={20} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-950">Hospitals & clinics</h3>
              <p className="text-sm text-slate-600">Search medical care nearby</p>
            </div>
          </div>

          <div
            onClick={() => onNavigate('report')}
            className="glass-card glass-card-hover p-5 rounded-2xl transition cursor-pointer flex flex-col gap-4 group border-slate-200"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:bg-slate-200 transition">
              <FileEdit size={20} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-950">Report an incident</h3>
              <p className="text-sm text-slate-600">Share a report in this app</p>
            </div>
          </div>

        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">Recent in-app advisories</h2>
          <button
            onClick={() => onNavigate('alerts')}
            className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1"
          >
            View All Alerts <ArrowRight size={12} />
          </button>
        </div>

        {recentAlerts.length ? <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recentAlerts.map((alert) => {
            const isRed = alert.severity === 'RED';
            const isOrange = alert.severity === 'ORANGE';
            const accent = isRed
              ? { bar: 'bg-red-500', bg: 'border-l-4 border-l-red-500', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' }
              : isOrange
              ? { bar: 'bg-amber-500', bg: 'border-l-4 border-l-amber-500', badge: 'bg-amber-100 text-amber-700', dot: 'bg-amber-400' }
              : { bar: 'bg-yellow-400', bg: 'border-l-4 border-l-yellow-400', badge: 'bg-yellow-100 text-yellow-800', dot: 'bg-yellow-400' };

            return (
              <div
                key={alert.id}
                onClick={() => onNavigate('alerts')}
                className={`glass-card glass-card-hover rounded-3xl p-5 cursor-pointer transition flex flex-col justify-between space-y-3 ${accent.bg}`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full animate-pulse ${accent.dot}`} />
                    <h3 className="text-sm font-extrabold text-slate-900 line-clamp-1">{alert.title}</h3>
                  </div>
                  <p className="text-xs text-slate-600 font-medium line-clamp-2">{alert.description || alert.scope}</p>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/60">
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
        </div> : <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">No in-app advisories saved. For current government warnings, check <a href="https://mausam.imd.gov.in/" target="_blank" rel="noreferrer" className="font-semibold text-blue-700 underline">IMD</a> or <a href="https://sachet.ndma.gov.in/" target="_blank" rel="noreferrer" className="font-semibold text-blue-700 underline">NDMA SACHET</a>.</div>}
      </div>

        <div className="glass-card rounded-3xl p-5 border border-white/80">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
              <Shield size={18} />
            </div>
            <div>
              <h3 className="font-black text-sm text-slate-900">Stay Safe — Quick Tips</h3>
              <p className="text-xs text-slate-500 font-medium">Always be prepared during a disaster</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { emoji: '📞', tip: 'Call 112 in any emergency — it\'s free & always available' },
              { emoji: '🏃', tip: 'Move to high ground if there\'s a flood or landslide warning' },
              { emoji: '💧', tip: 'Keep a 3-day emergency kit: water, food, torch & first aid' },
              { emoji: '📻', tip: 'Follow official IMD & NDMA alerts — not social media rumours' },
            ].map(({ emoji, tip }, i) => (
              <div key={i} className="p-3 rounded-2xl bg-slate-50/80 border border-white/60 space-y-1.5">
                <span className="text-2xl">{emoji}</span>
                <p className="text-[11px] text-slate-600 font-medium leading-snug">{tip}</p>
              </div>
            ))}
          </div>
        </div>

    </div>
  );
}

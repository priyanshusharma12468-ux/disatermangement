import React, { useState, useEffect } from 'react';
import {
  Flame,
  Search,
  Volume2,
  VolumeX,
  Share2,
  Clock,
  MapPin,
  ShieldAlert,
  Radio,
  RefreshCw,
  CheckCircle,
  ChevronRight,
  Globe,
  Wind,
  CloudRain,
  Activity,
  Navigation,
} from 'lucide-react';
import workflowApi from '../../services/workflowApi';
import { useAuth } from '../../context/AuthContext';

const INDIA_HUBS = [
  { name: 'Delhi', state: 'Delhi NCR', lat: 28.6139, lng: 77.209 },
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777 },
  { name: 'Chandigarh', state: 'Punjab / HR', lat: 30.7333, lng: 76.7794 },
  { name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  { name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  { name: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.4867 },
  { name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  { name: 'Shimla', state: 'Himachal', lat: 31.1048, lng: 77.1734 },
  { name: 'Guwahati', state: 'Assam', lat: 26.1445, lng: 91.7362 },
];

export default function AlertsPage({ onNavigate }) {
  const { setSelectedPlace } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [usgsAlerts, setUsgsAlerts] = useState([]);
  const [loadingUsgs, setLoadingUsgs] = useState(false);
  const [usgsAvailable, setUsgsAvailable] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [activeSiren, setActiveSiren] = useState(null);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const [selectedHub, setSelectedHub] = useState(INDIA_HUBS[0]);
  const [hubWeather, setHubWeather] = useState(null);
  const [hubQuakes, setHubQuakes] = useState(null);
  const [loadingHub, setLoadingHub] = useState(false);
  const [indiaSearch, setIndiaSearch] = useState('');
  const [indiaSearchError, setIndiaSearchError] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingHub(true);
    setHubWeather(null);
    setHubQuakes(null);
    Promise.all([
      workflowApi.fetchRealWeather(selectedHub.lat, selectedHub.lng).then((w) => {
        if (active) setHubWeather(w);
      }),
      workflowApi.fetchNearbyEarthquakes(selectedHub.lat, selectedHub.lng, 100).then((q) => {
        if (active) setHubQuakes(q);
      }),
    ]).finally(() => {
      if (active) setLoadingHub(false);
    });
    return () => {
      active = false;
    };
  }, [selectedHub]);

  const handleIndiaCitySearch = async (e) => {
    e.preventDefault();
    if (!indiaSearch.trim()) return;
    setIndiaSearchError('');
    setLoadingHub(true);
    try {
      const params = new URLSearchParams({
        format: 'jsonv2',
        limit: '1',
        countrycodes: 'in',
        q: indiaSearch.trim(),
      });
      const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error('Search unavailable');
      const [result] = await res.json();
      if (!result) {
        setIndiaSearchError('No matching Indian city or town found.');
        setLoadingHub(false);
        return;
      }
      const parts = result.display_name.split(',').map((s) => s.trim());
      setSelectedHub({
        name: parts[0] || indiaSearch.trim(),
        state: parts[1] || 'India',
        lat: Number(result.lat),
        lng: Number(result.lon),
      });
      setIndiaSearch('');
    } catch {
      setIndiaSearchError('Location search failed. Try again.');
      setLoadingHub(false);
    }
  };

  useEffect(() => {
    setAlerts(workflowApi.getAlerts());
    const unsub = workflowApi.subscribe((event) => {
      if (event === 'ALERT_BROADCAST' || event === 'WORKFLOW_RESET') {
        setAlerts(workflowApi.getAlerts());
      }
    });

    loadLiveUSGS();
    return () => unsub();
  }, []);

  const loadLiveUSGS = async () => {
    setLoadingUsgs(true);
    const result = await workflowApi.fetchLiveUSGSTelemetry();
    setUsgsAlerts(result.features || []);
    setUsgsAvailable(result.success);
    setLoadingUsgs(false);
  };

  const handleToggleSiren = (id) => {
    if (activeSiren === id) {
      setActiveSiren(null);
    } else {
      setActiveSiren(id);

      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(650, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(850, audioCtx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.2);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.2);
      } catch (e) {
        console.warn('AudioContext not allowed without interaction');
      }
    }
  };

  const handleShare = (alert) => {
    const text = `[SAFER India local advisory] ${alert.title} — ${alert.description} Source: local app entry. Check official government alerts.`;
    navigator.clipboard.writeText(text);
    setCopiedId(alert.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredAlerts = alerts.filter((a) => {
    const matchesSearch = 
      a.title.toLowerCase().includes(search.toLowerCase()) || 
      a.description.toLowerCase().includes(search.toLowerCase()) ||
      a.scope.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || a.category.toUpperCase() === categoryFilter;
    const matchesSeverity = severityFilter === 'ALL' || a.severity.toUpperCase() === severityFilter;
    return matchesSearch && matchesCategory && matchesSeverity;
  });

  return (
    <div className="space-y-6">

      <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-black uppercase tracking-wider">
            <Radio size={14} className="animate-pulse" />
            <span>Public data & local advisories</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Alerts & seismic activity
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-2xl">
            The earthquake feed below comes from USGS. Local advisories saved in this app are not verified official warnings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadLiveUSGS}
            disabled={loadingUsgs}
            className="glass-pill px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-2 shadow-xs transition"
          >
            <RefreshCw size={14} className={loadingUsgs ? 'animate-spin text-red-600' : 'text-slate-500'} />
            <span>Sync USGS Live Feeds</span>
          </button>
        </div>
      </div>

      <div className="glass-card rounded-3xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by keywords, city, hazard type or advisory..."
            className="glass-input w-full text-xs sm:text-sm font-semibold pl-10 pr-4 py-2.5 rounded-2xl focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center gap-1.5 glass-pill p-1 rounded-2xl">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 pl-2">Severity:</span>
            {['ALL', 'RED', 'ORANGE', 'YELLOW'].map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`text-xs font-black px-2.5 py-1 rounded-xl transition ${
                  severityFilter === sev 
                    ? sev === 'RED' ? 'bg-red-600 text-white' : sev === 'ORANGE' ? 'bg-amber-500 text-white' : sev === 'YELLOW' ? 'bg-yellow-500 text-white' : 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-white/60'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 glass-pill p-1 rounded-2xl">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 pl-2">Type:</span>
            {['ALL', 'FLOOD', 'STORM', 'TRAFFIC'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`text-xs font-black px-2.5 py-1 rounded-xl transition ${
                  categoryFilter === cat ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-white/60'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ALL-INDIA LOCATION MONITOR BOX */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4 border border-slate-200/80">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Globe size={18} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                All-India Location Monitor
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Check live weather, rainfall, wind &amp; seismic activity for any city across India
              </p>
            </div>
          </div>

          <form onSubmit={handleIndiaCitySearch} className="flex items-center gap-2 w-full lg:w-80">
            <input
              type="text"
              value={indiaSearch}
              onChange={(e) => setIndiaSearch(e.target.value)}
              placeholder="Search any Indian city (e.g., Jaipur, Pune)..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shrink-0"
            >
              Check
            </button>
          </form>
        </div>

        {indiaSearchError && (
          <p className="text-xs font-semibold text-red-600">{indiaSearchError}</p>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {INDIA_HUBS.map((hub) => {
            const active = selectedHub.name === hub.name;
            return (
              <button
                key={hub.name}
                type="button"
                onClick={() => setSelectedHub(hub)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {hub.name}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <MapPin size={15} className="text-blue-600" />
              <h3 className="text-base font-black text-slate-900">
                {selectedHub.name}, {selectedHub.state}
              </h3>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {loadingHub
                ? 'Loading live conditions & USGS seismic data…'
                : hubWeather?.success
                ? `${hubWeather.condition || 'Live conditions'} · Wind ${hubWeather.wind} · 24h Rain ${hubWeather.forecastRain} mm`
                : 'Weather telemetry unavailable for this location.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Temp</span>
              <span className="font-black text-slate-900 text-sm">
                {hubWeather?.success ? `${hubWeather.temp}°C` : '—'}
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                <CloudRain size={10} /> Rain
              </span>
              <span className="font-black text-slate-900 text-sm">
                {hubWeather?.success ? `${hubWeather.precipitationProbability}%` : '—'}
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                <Wind size={10} /> Wind
              </span>
              <span className="font-black text-slate-900 text-sm">
                {hubWeather?.success ? hubWeather.wind : '—'}
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                <Activity size={10} /> Quakes (100km)
              </span>
              <span className="font-black text-slate-900 text-sm">
                {hubQuakes?.success ? `${hubQuakes.count} events` : '—'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedPlace({
                name: `${selectedHub.name}, ${selectedHub.state}`,
                coords: { lat: selectedHub.lat, lng: selectedHub.lng },
              });
              onNavigate?.('risk-score');
            }}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold transition"
          >
            <Navigation size={13} />
            <span>View Full Outlook</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <Flame size={16} className="text-red-600" />
              <span>National & Regional Emergency Bulletins ({filteredAlerts.length})</span>
            </h2>
            <span className="text-[11px] font-bold text-slate-400">{loadingUsgs ? 'Updating USGS…' : usgsAvailable ? 'USGS feed connected' : 'USGS feed unavailable'}</span>
          </div>

          {filteredAlerts.length === 0 ? (
            <div className="glass-card rounded-3xl p-8 text-center space-y-2">
              <CheckCircle size={32} className="mx-auto text-emerald-500" />
              <p className="text-sm font-bold text-slate-700">No local advisories match these filters.</p>
              <p className="text-xs text-slate-500">For official warnings, check <a href="https://mausam.imd.gov.in/" target="_blank" rel="noreferrer" className="text-blue-700 underline">IMD</a> or <a href="https://sachet.ndma.gov.in/" target="_blank" rel="noreferrer" className="text-blue-700 underline">NDMA SACHET</a>.</p>
            </div>
          ) : (
            filteredAlerts.map((alert) => {
              const isRed = alert.severity === 'RED';
              const isOrange = alert.severity === 'ORANGE';
              const borderAccent = isRed ? 'border-red-400/80 bg-red-50/30' : isOrange ? 'border-amber-400/80 bg-amber-50/30' : 'border-yellow-400/80 bg-yellow-50/30';
              const badgeClass = isRed ? 'bg-red-600 text-white' : isOrange ? 'bg-amber-500 text-white' : 'bg-yellow-500 text-white';

              return (
                <div 
                  key={alert.id}
                  className={`glass-card glass-card-hover rounded-3xl p-5 border-l-4 transition ${borderAccent}`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-lg ${badgeClass}`}>
                        {alert.severity} WARNING
                      </span>
                      <span className="text-xs font-black text-slate-500 bg-white/70 px-2 py-0.5 rounded-lg border border-slate-200">
                        {alert.category}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 font-semibold">
                        <Clock size={11} /> {alert.time}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-auto">
                      <button
                        onClick={() => handleToggleSiren(alert.id)}
                        className={`p-2 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                          activeSiren === alert.id 
                            ? 'bg-red-600 text-white shadow-md shadow-red-500/25 animate-pulse' 
                            : 'glass-pill text-slate-600 hover:text-slate-900'
                        }`}
                        title="Simulate / Sound Emergency Siren"
                      >
                        {activeSiren === alert.id ? <Volume2 size={14} /> : <VolumeX size={14} />}
                        <span className="text-[10px]">{activeSiren === alert.id ? 'Siren Active' : 'Test Siren'}</span>
                      </button>

                      <button
                        onClick={() => handleShare(alert)}
                        className="glass-pill p-2 rounded-xl text-slate-600 hover:text-slate-900 transition text-[10px] font-bold flex items-center gap-1"
                        title="Copy alert broadcast text"
                      >
                        <Share2 size={13} />
                        <span>{copiedId === alert.id ? 'Copied!' : 'Share'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="pt-3 space-y-2">
                    <h3 className="text-base font-black text-slate-900 leading-snug">
                      {alert.title}
                    </h3>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed">
                      {alert.description}
                    </p>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold pt-1">
                      <MapPin size={13} className="text-red-500 shrink-0" />
                      <span>Impacted Zone: <strong className="text-slate-800">{alert.scope}</strong></span>
                    </div>

                    {alert.actionsRequired && (
                      <div className="bg-white/80 rounded-2xl p-3 border border-slate-200/60 mt-2 space-y-1.5">
                        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                          Immediate Citizen Directives:
                        </p>
                        <ul className="text-xs text-slate-700 font-semibold space-y-1 list-disc list-inside">
                          {alert.actionsRequired.map((act, i) => (
                            <li key={i}>{act}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 text-[11px] text-slate-400 font-medium border-t border-slate-100">
                      <span>Source: <strong className="text-slate-600">Local app entry</strong></span>
                      <button
                        onClick={() => setSelectedAlert(alert)}
                        className="text-red-600 font-black flex items-center gap-1 hover:underline"
                      >
                        <span>View Protocol</span>
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <ShieldAlert size={16} className="text-blue-600" />
              <span>Live USGS Seismic Feed</span>
            </h2>
            <span className="text-[10px] bg-blue-100 text-blue-700 font-black px-2 py-0.5 rounded-full">
              {usgsAvailable ? 'LIVE' : 'OFFLINE'}
            </span>
          </div>

          <div className="glass-card rounded-3xl p-4 space-y-3">
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              Global United States Geological Survey real-time earthquake occurrences and regional tremor warnings.
            </p>

            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {usgsAlerts.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">
                  {loadingUsgs ? 'Loading the USGS earthquake feed…' : usgsAvailable ? 'No matching seismic events in the past 24 hours.' : 'USGS could not be reached. Refresh to retry.'}
                </div>
              ) : (
                usgsAlerts.map((quake) => (
                  <div
                    key={quake.id}
                    className="p-3 rounded-2xl bg-white/70 hover:bg-white border border-slate-200/80 transition space-y-1 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[11px] font-black px-2 py-0.5 rounded-md ${
                        quake.magnitude >= 5.0 ? 'bg-red-600 text-white' : quake.magnitude >= 4.0 ? 'bg-amber-500 text-white' : 'bg-blue-100 text-blue-700'
                      }`}>
                        M {quake.magnitude}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">{quake.time}</span>
                    </div>
                    <p className="text-xs font-bold text-slate-800 line-clamp-2">
                      {quake.place}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                      <span>Depth: {quake.coordinates.depth || 10} km</span>
                      <span className="font-semibold text-slate-600">Level: {quake.alertLevel}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="font-bold text-sm text-slate-950">Official warning sources</h3>
            <p className="text-sm text-slate-600">Check government bulletins before acting on weather reports or community posts.</p>
            <div className="flex flex-wrap gap-2"><a href="https://mausam.imd.gov.in/" target="_blank" rel="noreferrer" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">IMD warnings</a><a href="https://sachet.ndma.gov.in/" target="_blank" rel="noreferrer" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">NDMA SACHET</a></div>
          </div>

        </div>

      </div>

      {selectedAlert && (
        <div className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl max-w-lg w-full p-6 modal-panel space-y-4 bg-white/95 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black px-2 py-0.5 rounded-md bg-red-100 text-red-700">
                  {selectedAlert.id}
                </span>
                <h3 className="font-black text-sm text-slate-900 truncate max-w-[280px]">
                  {selectedAlert.title}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedAlert(null)}
                className="text-slate-400 hover:text-slate-700 font-black p-1 text-sm"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {selectedAlert.description}
            </p>

            <div className="space-y-1.5 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <p className="text-[10px] font-black uppercase text-slate-400">Directives & Safety Rules:</p>
              {selectedAlert.actionsRequired.map((a, i) => (
                <p key={i} className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                  {a}
                </p>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedAlert(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition"
              >
                Acknowledge Directive
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

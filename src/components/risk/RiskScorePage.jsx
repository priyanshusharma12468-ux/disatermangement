import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CloudRain,
  ExternalLink,
  Flame,
  MapPin,
  Mountain,
  RefreshCw,
  Sun,
  Tornado,
  Waves,
  Wind,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import workflowApi from '../../services/workflowApi';
import { INCIDENTS_STORAGE_KEY } from '../../store/slices/incidentsSlice';

export default function RiskScorePage({ userCoords, geoStatus, onUseMyLocation }) {
  const [weather, setWeather] = useState(null);
  const [earthquakes, setEarthquakes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chartMetric, setChartMetric] = useState('temperature');

  const { selectedPlace } = useAuth();
  const location = selectedPlace?.coords || (geoStatus === 'success' ? userCoords : null);
  const waitingForLocation = !location;
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!location) return;
    let active = true;
    setWeather(null);
    setEarthquakes(null);
    setLoading(true);
    Promise.all([
      workflowApi.fetchRealWeather(location.lat, location.lng).then(data => { if (active) setWeather(data); }),
      workflowApi.fetchNearbyEarthquakes(location.lat, location.lng, 30).then(data => { if (active) setEarthquakes(data); }),
    ]).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [location?.lat, location?.lng, revision]);
  const newest = earthquakes?.features?.[0];

  const localIncidents = useMemo(() => {
    try {
      const raw = localStorage.getItem(INCIDENTS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [revision]);

  const windKmh = parseFloat(String(weather?.wind || '0').replace(/[^\d.]/g, '')) || 0;
  const rainMm = Number(weather?.forecastRain || 0);
  const rainChance = Number(weather?.precipitationProbability || 0);
  const tempC = Number(weather?.temp || 0);

  const hazardEvents = useMemo(() => {
    const countByCat = (cats) =>
      localIncidents.filter((inc) => cats.includes(inc.category)).length;

    const floodReports = countByCat(['Flood']);
    const stormReports = countByCat(['Storm']);
    const landslideReports = countByCat(['Landslide', 'Structural Collapse']);
    const fireReports = countByCat(['Fire']);

    return [
      {
        id: 'flood',
        title: 'Floods & Waterlogging',
        subtitle: '24h rainfall forecast & local reports',
        icon: Waves,
        iconBg: 'bg-blue-50 text-blue-700',
        count: floodReports,
        unit: floodReports === 1 ? 'report' : 'reports',
        status:
          rainMm >= 35 || rainChance >= 75 || floodReports > 0
            ? { label: 'Elevated Risk', style: 'bg-amber-50 text-amber-800 border-amber-200' }
            : { label: 'Normal Conditions', style: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
        detail: weather?.success
          ? `Forecast rain: ${rainMm} mm (${rainChance}% chance). ${floodReports} local flood report(s) saved.`
          : 'Waiting for weather telemetry.',
      },
      {
        id: 'tornado',
        title: 'Tornado, Cyclone & High Winds',
        subtitle: 'Surface wind speed & storm reports',
        icon: Tornado,
        iconBg: 'bg-cyan-50 text-cyan-700',
        count: stormReports,
        unit: stormReports === 1 ? 'report' : 'reports',
        status:
          windKmh >= 45 || stormReports > 0
            ? { label: 'Wind Advisory', style: 'bg-amber-50 text-amber-800 border-amber-200' }
            : { label: 'Calm / Moderate', style: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
        detail: weather?.success
          ? `Current wind: ${weather.wind}. ${stormReports} local storm/wind report(s) saved.`
          : 'Waiting for wind telemetry.',
      },
      {
        id: 'landslide',
        title: 'Landslides & Structural',
        subtitle: 'Slope saturation & ground reports',
        icon: Mountain,
        iconBg: 'bg-stone-100 text-stone-700',
        count: landslideReports,
        unit: landslideReports === 1 ? 'report' : 'reports',
        status:
          rainMm >= 50 || landslideReports > 0
            ? { label: 'Caution', style: 'bg-amber-50 text-amber-800 border-amber-200' }
            : { label: 'No Active Events', style: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
        detail: `${landslideReports} local landslide or structural report(s) saved in this area.`,
      },
      {
        id: 'fire',
        title: 'Fire & Heatwave Hazards',
        subtitle: 'Ambient heat & local fire reports',
        icon: Flame,
        iconBg: 'bg-red-50 text-red-700',
        count: fireReports,
        unit: fireReports === 1 ? 'report' : 'reports',
        status:
          tempC >= 40 || fireReports > 0
            ? { label: 'High Alert', style: 'bg-red-50 text-red-700 border-red-200' }
            : { label: 'Normal Conditions', style: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
        detail: weather?.success
          ? `Current temperature: ${weather.temp}°C (feels like ${weather.feelsLike}°C). ${fireReports} fire report(s) saved.`
          : `${fireReports} local fire report(s) saved.`,
      },
    ];
  }, [localIncidents, weather, windKmh, rainMm, rainChance, tempC]);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div><p className="text-xs font-semibold text-slate-500">{selectedPlace?.name || 'Your location'} · 30 km radius</p><h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">Local hazard outlook</h1><p className="mt-2 max-w-2xl text-sm text-slate-600">Live forecast for this location and USGS earthquake activity within 30 km over the past 30 days.</p></div>
        <button type="button" onClick={() => waitingForLocation ? onUseMyLocation?.() : setRevision(n => n + 1)} disabled={loading} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} />{waitingForLocation ? 'Enable live location' : 'Refresh data'}</button>
      </section>

      {waitingForLocation ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">{geoStatus === 'locating' ? 'Waiting for location permission…' : 'Allow location access to view current conditions for your area.'}</div>
      ) : (
        <>
          <div className="flex items-center gap-2 text-sm text-slate-600"><MapPin size={16} className="text-blue-700" />{selectedPlace?.name || 'GPS location'} · {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</div>
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-5 items-start">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3"><span className="rounded-xl bg-blue-50 p-2.5 text-blue-700"><CloudRain size={20} /></span><div><h2 className="font-bold text-slate-950">Current weather</h2><p className="text-xs text-slate-500">Open-Meteo current conditions and forecast</p></div></div>
              {weather?.success ? <>
                <p className="mt-6 text-5xl font-bold tracking-tight text-slate-950">{weather.temp}°<span className="text-2xl">C</span></p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Metric icon={Sun} label="Feels like" value={`${weather.feelsLike}°C`} />
                  <Metric icon={Wind} label="Wind" value={weather.wind} />
                  <Metric icon={CloudRain} label="Peak rain chance · 24h" value={`${weather.precipitationProbability}%`} />
                  <Metric icon={Activity} label="Forecast rain · next 24h" value={`${weather.forecastRain} mm`} />
                </div>
                <HourlyForecastGraph forecast={weather.hourlyForecast || []} metric={chartMetric} onMetricChange={setChartMetric} />
              </> : <p className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{!weather ? 'Loading forecast…' : 'Forecast unavailable. Refresh to try again.'}</p>}
              <p className="mt-4 text-xs text-slate-500">Forecast data is a model estimate, not an official warning. <a href="https://mausam.imd.gov.in/" target="_blank" rel="noreferrer" className="font-semibold text-blue-700 underline">Check IMD bulletins</a></p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3"><span className="rounded-xl bg-amber-50 p-2.5 text-amber-700"><Activity size={20} /></span><div><h2 className="font-bold text-slate-950">Earthquakes within 30 km</h2><p className="text-xs text-slate-500">USGS records · past 30 days</p></div></div>
              {earthquakes?.success ? <>
                <p className="mt-6 text-5xl font-bold tracking-tight text-slate-950">{earthquakes.count}<span className="ml-2 text-lg font-semibold text-slate-500">events</span></p>
                {newest && <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Most recent event</p><p className="mt-1 font-semibold text-slate-900">Magnitude {newest.magnitude ?? 'not reported'}</p><p className="mt-1 text-sm text-slate-600">{newest.place}</p><p className="mt-2 text-xs text-slate-500">{new Date(newest.time).toLocaleString()}</p><a href={newest.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">USGS event details <ExternalLink size={12} /></a></div>}
                {!newest && <p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">No events returned for this area and period.</p>}
              </> : <p className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{!earthquakes ? 'Loading earthquake records…' : 'USGS unavailable. Refresh to try again.'}</p>}
            </section>
          </div>

          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-950 tracking-tight">All Hazard Events Breakdown</h2>
              <p className="text-xs text-slate-500">Separate live tracking for floods, tornadoes/cyclones, landslides, and fire hazards</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {hazardEvents.map((ev) => {
                const Icon = ev.icon;
                return (
                  <div key={ev.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className={`rounded-xl p-2.5 shrink-0 ${ev.iconBg}`}>
                          <Icon size={20} />
                        </span>
                        <div>
                          <h3 className="font-bold text-sm text-slate-950">{ev.title}</h3>
                          <p className="text-[11px] text-slate-500">{ev.subtitle}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-3xl font-bold tracking-tight text-slate-950">
                        {ev.count}
                        <span className="ml-1.5 text-sm font-semibold text-slate-500">{ev.unit}</span>
                      </p>
                    </div>

                    <div className={`rounded-xl border px-3 py-2 text-xs font-semibold ${ev.status.style}`}>
                      {ev.status.label}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{ev.detail}</p>
                  </div>
                );
              })}
            </div>
          </section>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">This view reports the data available from the listed sources. It does not calculate an official composite danger score or replace directions from emergency services.</div>
        </>
      )}
    </div>
  );
}

function Metric({ icon: Icon, label, value }) {
  return <div className="rounded-xl border border-slate-200 bg-slate-50 p-3"><p className="flex items-center gap-1.5 text-xs text-slate-500"><Icon size={14} />{label}</p><p className="mt-1 font-semibold text-slate-950">{value}</p></div>;
}

function HourlyForecastGraph({ forecast, metric, onMetricChange }) {
  const values = useMemo(() => forecast.slice(0, 24).map((hour) => ({
    ...hour,
    value: metric === 'temperature' ? hour.temperature : hour.precipitationProbability,
  })).filter((hour) => Number.isFinite(hour.value)), [forecast, metric]);

  if (!values.length) return <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">Hourly forecast graph is unavailable for this location.</div>;

  const width = 720, height = 250, left = 48, right = 38, top = 20, bottom = 42;
  const chartWidth = width - left - right, chartHeight = height - top - bottom;
  let min = Math.min(...values.map((hour) => hour.value));
  let max = Math.max(...values.map((hour) => hour.value));
  if (min === max) { min -= 1; max += 1; }
  const padding = (max - min) * 0.15;
  min = metric === 'rain' ? 0 : Math.floor(min - padding);
  max = metric === 'rain' ? 100 : Math.ceil(max + padding);
  const x = (index) => left + (values.length < 2 ? chartWidth / 2 : (index / (values.length - 1)) * chartWidth);
  const y = (value) => top + ((max - value) / (max - min)) * chartHeight;
  const points = values.map((hour, index) => [x(index), y(hour.value)]);
  const line = points.map(([px, py], index) => `${index === 0 ? 'M' : 'L'} ${px} ${py}`).join(' ');
  const area = `${line} L ${points.at(-1)[0]} ${top + chartHeight} L ${points[0][0]} ${top + chartHeight} Z`;
  const tickIndexes = [...new Set([0, 6, 12, 18, values.length - 1].filter((index) => index >= 0 && index < values.length))];
  const formatHour = (time) => new Date(time).toLocaleTimeString([], { hour: 'numeric' });

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5" aria-label="Next 24 hour weather graph">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h3 className="font-bold text-slate-950">Next 24 hours</h3><p className="mt-0.5 text-xs text-slate-500">Hourly forecast · local time</p></div>
        <div className="inline-flex rounded-lg bg-slate-100 p-1" role="group" aria-label="Forecast graph metric">
          <button type="button" aria-pressed={metric === 'temperature'} onClick={() => onMetricChange('temperature')} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${metric === 'temperature' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'}`}>Temperature</button>
          <button type="button" aria-pressed={metric === 'rain'} onClick={() => onMetricChange('rain')} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${metric === 'rain' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'}`}>Rain chance</button>
        </div>
      </div>
      <div className="mt-3 w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[490px]" role="img" aria-label={`Hourly ${metric === 'temperature' ? 'temperature in degrees Celsius' : 'rain probability in percent'} for the next 24 hours`}>
          <defs><linearGradient id="forecast-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity="0.20" /><stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" /></linearGradient></defs>
          {[0, 1, 2, 3].map((tick) => {
            const value = max - (tick / 3) * (max - min), py = y(value);
            return <g key={tick}><line x1={left} x2={width - right} y1={py} y2={py} stroke="#e2e8f0" strokeDasharray="4 5" /><text x={left - 8} y={py + 4} textAnchor="end" fontSize="15" fill="#64748b">{Math.round(value)}{metric === 'temperature' ? '°' : '%'}</text></g>;
          })}
          <path d={area} fill="url(#forecast-area)" />
          <path d={line} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {points.map(([px, py], index) => <circle key={`${values[index].time}-${index}`} cx={px} cy={py} r="3.5" fill="#fff" stroke="#2563eb" strokeWidth="2"><title>{`${formatHour(values[index].time)} · ${Math.round(values[index].value)}${metric === 'temperature' ? '°C' : '% rain chance'}`}</title></circle>)}
          {tickIndexes.map((index) => <text key={index} x={x(index)} y={height - 12} textAnchor="middle" fontSize="15" fill="#64748b">{formatHour(values[index].time)}</text>)}
        </svg>
      </div>
    </section>
  );
}

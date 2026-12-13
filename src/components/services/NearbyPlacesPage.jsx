import React, { useEffect, useState } from 'react';
import { Activity, ArrowUpRight, Building2, LocateFixed, MapPin, Phone, RefreshCw, Search, TentTree } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import workflowApi, { NEARBY_RADIUS_KM, NEARBY_RADIUS_METERS } from '../../services/workflowApi';

export default function NearbyPlacesPage({ kind }) {
  const isHospital = kind === 'hospital';
  const { userCoords, geoStatus, requestUserLocation, selectedPlace, setSelectedPlace } = useAuth();
  const activeCoords = selectedPlace?.coords || userCoords;
  const hasActiveLocation = !!selectedPlace?.coords || geoStatus === 'success';
  const activeLocationName = selectedPlace?.name || 'your live location';
  const [result, setResult] = useState(null);
  const [expandedPlaceId, setExpandedPlaceId] = useState(null);
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(18);
  const [version, setVersion] = useState(0);
  const load = () => setVersion(n => n + 1);
  const key = hasActiveLocation ? [kind, activeCoords.lat, activeCoords.lng].join(':') : null;
  const current = result?.key === key ? result : null;
  const places = current?.places || [];
  const updatedAt = current?.updatedAt;
  const busy = hasActiveLocation && current?.version !== version;
  const status = places.length ? 'ready' : busy ? 'loading' : current?.success ? 'ready' : 'error';

  useEffect(() => {
    if (!key) return;
    let active = true;
    const finish = data => {
      if (!active) return;
      setResult(previous => !data.success && previous?.key === key && previous.places.length
        ? { ...previous, stale: true, version } : { ...data, key, version });
    };
    workflowApi.fetchNearbyPlaces(kind, activeCoords.lat, activeCoords.lng, NEARBY_RADIUS_METERS)
      .then(finish).catch(() => finish({ success: false, places: [] }));
    return () => { active = false; };
  }, [key, version]);

  useEffect(() => {
    setExpandedPlaceId(null);
    setLimit(18);
  }, [key, search]);

  const visiblePlaces = places.filter(place =>
    [place.name, place.type, place.address].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const TitleIcon = isHospital ? Building2 : TentTree;
  const seasonal = current?.seasonal?.filter(site =>
    (site.name + ' Chandigarh').toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="space-y-6">
      <section className="facility-header">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-700"><TitleIcon size={24} /></span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{isHospital ? 'Hospitals & clinics' : 'Relief shelters'}</h1>
              <p className="mt-1 text-sm text-slate-600">{hasActiveLocation ? `Within ${NEARBY_RADIUS_KM} km of ${activeLocationName}` : 'Choose a city on the dashboard or enable GPS.'}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {(selectedPlace || !hasActiveLocation) && <button className="facility-action" onClick={() => { setSelectedPlace(null); requestUserLocation(); }}><LocateFixed size={16}/> Use my location</button>}
            {hasActiveLocation && <button className="facility-action primary" onClick={load} disabled={busy}><RefreshCw size={16} className={busy ? 'animate-spin' : ''}/> {busy ? 'Updating…' : 'Refresh'}</button>}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <label className="relative w-full sm:max-w-md">
            <Search size={17} className="absolute left-3 top-3.5 text-slate-400" />
            <input type="search" aria-label="Filter by name or area" value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter by name or area" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm" />
          </label>
          <p role="status" className="text-sm font-medium text-slate-600">{status === 'ready' && hasActiveLocation && `${visiblePlaces.length} listings · Nearest first`}</p>
        </div>
        {current?.snapshot ? (
          <p role="status" className="mt-3 text-sm text-slate-600">
            {isHospital ? 'India directory' : 'Selected shelter sites'} · {current.snapshot} · Limited coverage. Confirm details before travelling.{' '}
            <a className="underline" href={isHospital ? '/hospitals.json' : '/shelters.json'} download>Download data</a> ·{' '}
            <a className="underline" href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>
          </p>
        ) : (current?.stale || current?.partial) && <p role="status" className="mt-3 text-sm text-amber-800">{current.stale ? 'Refresh failed. Showing saved results. ' : ''}{current.partial && 'Limited results from Photon while the main map service is unavailable.'}</p>}
      </section>

      {!isHospital && hasActiveLocation && <p className="text-sm text-slate-600">Night shelters may have entry restrictions. Disaster relief, opening hours and vacancies are unconfirmed.</p>}
      {!hasActiveLocation ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          {geoStatus === 'locating' ? 'Waiting for location permission…' : `Allow location access to find places within ${NEARBY_RADIUS_KM} km of you.`}
        </div>
      ) : status === 'loading' ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600"><Activity className="mx-auto mb-2 animate-pulse text-blue-700" size={22} />Searching OpenStreetMap…</div>
      ) : status === 'error' ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <p className="font-semibold">Live map data is temporarily unavailable.</p>
          <p className="mt-1">Search for nearby {isHospital ? 'hospitals and clinics' : 'shelters'} on Google Maps or retry.</p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <a className="font-semibold underline underline-offset-2" href={`https://www.google.com/maps/search/${encodeURIComponent(isHospital ? 'hospitals and clinics' : 'shelters')}/@${activeCoords.lat},${activeCoords.lng},9z`} target="_blank" rel="noreferrer">Open nearby map results</a>
            <button type="button" onClick={load} className="font-semibold underline underline-offset-2">Retry</button>
          </div>
        </div>
      ) : status === 'ready' && visiblePlaces.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center"><p className="font-semibold text-slate-900">{search.trim() ? 'No matching nearby places' : 'No mapped places found nearby'}</p><p className="mt-1 text-sm text-slate-600">{search.trim() ? `Try another name or clear your search. Results stay within ${NEARBY_RADIUS_KM} km.` : 'OpenStreetMap coverage varies by area. Refresh to search again.'}</p></div>
      ) : status === 'ready' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visiblePlaces.slice(0, limit).map((place) => (
            <article key={place.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md flex flex-col gap-4">
              <div className="flex gap-3">
                <span className="h-10 w-10 shrink-0 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center"><TitleIcon size={19} /></span>
                <div className="min-w-0 break-words"><h2 className="font-semibold text-slate-950 leading-snug">{place.name}</h2><p className="mt-1 text-xs text-slate-500 capitalize">{place.type.replaceAll('_', ' ')}</p></div>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <p className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-slate-400" />{place.address || 'Address not listed'}</p>
                <p className="flex items-center gap-2"><LocateFixed size={15} className="shrink-0 text-slate-400" />{place.distanceKm.toFixed(1)} km away{place.landmarkSource && ' · Approximate landmark'}</p>
                {place.landmarkSource && <a href={place.landmarkSource} target="_blank" rel="noreferrer" className="text-blue-700 underline">Shelter report · 1 Dec 2026</a>}
                {expandedPlaceId === place.id && isHospital && <p className="flex items-center gap-2"><Activity size={15} className="shrink-0 text-slate-400" />Bed availability not provided by map data</p>}
                {expandedPlaceId === place.id && !isHospital && <p className="flex items-center gap-2"><Activity size={15} className="shrink-0 text-slate-400" />{place.type === 'community_centre' ? 'Potential venue · not designated as a shelter' : 'Mapped shelter · current open status not verified'}</p>}
              </div>
              <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <button type="button" aria-expanded={expandedPlaceId === place.id} onClick={() => setExpandedPlaceId(expandedPlaceId === place.id ? null : place.id)} className="inline-flex items-center rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">{expandedPlaceId === place.id ? 'Hide details' : 'View details'}</button>
                {place.phone ? <a href={`tel:${place.phone.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Phone size={14} /> Call</a> : <span className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">Phone not listed</span>}
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800">Directions <ArrowUpRight size={14} /></a>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {hasActiveLocation && visiblePlaces.length > limit && <button className="facility-action mx-auto" onClick={() => setLimit(n => n + 18)}>Show more listings</button>}
      {!isHospital && !!seasonal?.length && (
        <details className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          <summary className="cursor-pointer font-semibold text-slate-900">Past winter sites in Chandigarh · {seasonal.length}</summary>
          <p className="my-3">Temporary sites reported in January 2026. These may have closed. Distances are to the campuses.</p>
          {seasonal.map(site => <p key={site.name}>{site.name} · {site.distanceKm.toFixed(1)} km</p>)}
          <a className="mt-3 inline-block text-blue-700 underline" href="https://chdpr.gov.in/press/4020" target="_blank" rel="noreferrer">Chandigarh Administration report</a>
        </details>
      )}
      <p className="text-xs text-slate-500">Map data © OpenStreetMap contributors. Listing coverage and contact details may be incomplete. {updatedAt ? `Data snapshot: ${new Date(updatedAt).toLocaleString()}.` : ''} <a className="underline underline-offset-2" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">About this data</a></p>
    </div>
  );
}

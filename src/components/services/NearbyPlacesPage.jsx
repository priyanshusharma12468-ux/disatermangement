import React, { useCallback, useEffect, useState } from 'react';
import { Activity, ArrowUpRight, Building2, LocateFixed, MapPin, Phone, RefreshCw, Search, TentTree } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import workflowApi, { NEARBY_RADIUS_KM, NEARBY_RADIUS_METERS } from '../../services/workflowApi';

export default function NearbyPlacesPage({ kind }) {
  const isHospital = kind === 'hospital';
  const { userCoords, geoStatus, requestUserLocation, selectedPlace, setSelectedPlace } = useAuth();
  const activeCoords = selectedPlace?.coords || userCoords;
  const hasActiveLocation = !!selectedPlace?.coords || geoStatus === 'success';
  const activeLocationName = selectedPlace?.name || 'your live location';
  const [places, setPlaces] = useState([]);
  const [expandedPlaceId, setExpandedPlaceId] = useState(null);
  const [status, setStatus] = useState('idle');
  const [search, setSearch] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);

  const load = useCallback(async () => {
    if (!hasActiveLocation || !activeCoords) return;
    setStatus('loading');
    try {
      const result = await workflowApi.fetchNearbyPlaces(isHospital ? 'hospital' : 'shelter', activeCoords.lat, activeCoords.lng, NEARBY_RADIUS_METERS);
      setPlaces(result.success ? result.places || [] : []);
      setUpdatedAt(result.updatedAt);
      setStatus(result.success ? 'ready' : 'error');
    } catch {
      setPlaces([]);
      setStatus('error');
    }
  }, [hasActiveLocation, activeCoords?.lat, activeCoords?.lng, isHospital]);

  useEffect(() => { load(); }, [load]);

  const visiblePlaces = places.filter((place) => `${place.name} ${place.type} ${place.address}`.toLowerCase().includes(search.toLowerCase()));
  const TitleIcon = isHospital ? Building2 : TentTree;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-600"><TitleIcon size={16} className="text-blue-700" /> Nearby {isHospital ? 'medical care' : 'shelters'}</span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">{isHospital ? 'Hospitals & clinics' : 'Relief shelters'}</h1>
          <p className="text-sm text-slate-600">Real OpenStreetMap listings within {NEARBY_RADIUS_KM} km of {activeLocationName}.</p>
        </div>
        <button type="button" onClick={() => { if (selectedPlace) setSelectedPlace(null); else if (geoStatus === 'success') load(); else requestUserLocation(); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800">
          {hasActiveLocation ? <RefreshCw size={16} className={status === 'loading' ? 'animate-spin' : ''} /> : <LocateFixed size={16} />}
          {selectedPlace ? 'Use my live location' : hasActiveLocation ? 'Refresh nearby results' : 'Use my live location'}
        </button>
      </section>

      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-md">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search nearby ${isHospital ? 'hospitals and clinics' : 'shelters'}`} className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
        </div>
        <p className="text-xs text-slate-500">{status === 'ready' ? `${visiblePlaces.length} real mapped ${visiblePlaces.length === 1 ? 'place' : 'places'} · within ${NEARBY_RADIUS_KM} km` : `Searches real mapped listings near ${activeLocationName}.`}</p>
      </section>

      {!hasActiveLocation ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          {geoStatus === 'locating' ? 'Waiting for location permission…' : `Allow location access to find places within ${NEARBY_RADIUS_KM} km of you.`}
        </div>
      ) : status === 'loading' ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600"><Activity className="mx-auto mb-2 animate-pulse text-blue-700" size={22} />Searching OpenStreetMap…</div>
      ) : status === 'error' ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <p className="font-semibold">Live map data is temporarily unavailable.</p>
          <p className="mt-1">No sample places are shown. Search real nearby {isHospital ? 'hospitals and clinics' : 'shelters'} on Google Maps or retry.</p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <a className="font-semibold underline underline-offset-2" href={`https://www.google.com/maps/search/${encodeURIComponent(isHospital ? 'hospitals and clinics' : 'shelters')}/@${activeCoords.lat},${activeCoords.lng},9z`} target="_blank" rel="noreferrer">Open nearby map results</a>
            <button type="button" onClick={load} className="font-semibold underline underline-offset-2">Retry</button>
          </div>
        </div>
      ) : status === 'ready' && visiblePlaces.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center"><p className="font-semibold text-slate-900">{search.trim() ? 'No matching nearby places' : 'No mapped places found nearby'}</p><p className="mt-1 text-sm text-slate-600">{search.trim() ? `Try another name or clear your search. Results stay within ${NEARBY_RADIUS_KM} km.` : 'OpenStreetMap coverage varies by area. Refresh to search again.'}</p></div>
      ) : status === 'ready' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visiblePlaces.map((place) => (
            <article key={place.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md flex flex-col gap-4">
              <div className="flex gap-3">
                <span className="h-10 w-10 shrink-0 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center"><TitleIcon size={19} /></span>
                <div className="min-w-0"><h2 className="font-semibold text-slate-950 leading-snug">{place.name}</h2><p className="mt-1 text-xs text-slate-500 capitalize">{place.type.replaceAll('_', ' ')}</p></div>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <p className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-slate-400" />{place.address || 'Address not listed'}</p>
                <p className="flex items-center gap-2"><LocateFixed size={15} className="shrink-0 text-slate-400" />{place.distanceKm.toFixed(1)} km away</p>
                {expandedPlaceId === place.id && isHospital && <p className="flex items-center gap-2"><Activity size={15} className="shrink-0 text-slate-400" />Bed availability not provided by map data</p>}
                {expandedPlaceId === place.id && !isHospital && <p className="flex items-center gap-2"><Activity size={15} className="shrink-0 text-slate-400" />{place.type === 'community_centre' ? 'Potential venue · not designated as a shelter' : 'Mapped shelter · current open status not verified'}</p>}
              </div>
              <div className="mt-auto flex gap-2 border-t border-slate-100 pt-4">
                <button type="button" aria-expanded={expandedPlaceId === place.id} onClick={() => setExpandedPlaceId(expandedPlaceId === place.id ? null : place.id)} className="inline-flex items-center rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">{expandedPlaceId === place.id ? 'Hide details' : 'View details'}</button>
                {place.phone ? <a href={`tel:${place.phone.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Phone size={14} /> Call</a> : <span className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">Phone not listed</span>}
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800">Directions <ArrowUpRight size={14} /></a>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      <p className="text-xs text-slate-500">Map data © OpenStreetMap contributors. Listing coverage and contact details may be incomplete. {updatedAt ? `Data snapshot: ${new Date(updatedAt).toLocaleString()}.` : ''} <a className="underline underline-offset-2" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">About this data</a></p>
    </div>
  );
}

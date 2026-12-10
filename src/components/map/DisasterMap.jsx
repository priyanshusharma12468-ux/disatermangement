import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
  Search,
  Navigation,
  MapPin,
  Globe,
  RotateCcw,
  Info,
  Map as MapIcon,
  CheckCircle2,
  Building2,
  Crosshair,
} from 'lucide-react';
import workflowApi, { NEARBY_RADIUS_KM, NEARBY_RADIUS_METERS } from '../../services/workflowApi';
import { useAuth } from '../../context/AuthContext';

const createMarkerIcon = (bg, symbol, isSelected = false) => {
  const size = isSelected ? 38 : 32;
  return L.divIcon({
    className: 'custom-map-marker',
    html: `<div style="background-color:${bg}; width:${size}px; height:${size}px; border-radius:50%; border:${isSelected ? '3px solid #f59e0b' : '2px solid #fff'}; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 14px rgba(0,0,0,0.30); font-size:${size > 34 ? '16px' : '13px'}; color:#fff; cursor:pointer;">${symbol}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
};

const userIcon = createMarkerIcon('#2563eb', '📍', true);
const pinIcon  = createMarkerIcon('#ef4444', '🎯', true);
const disasterIcon = createMarkerIcon('#dc2626', '⚠️');
const shelterIcon = createMarkerIcon('#16a34a', '⛺');
const hospitalIcon = createMarkerIcon('#0284c7', '🏥');

function MapFlyTo({ targetCoords }) {
  const map = useMap();
  useEffect(() => {
    if (targetCoords) {
      map.flyTo([targetCoords.lat, targetCoords.lng], 13, { duration: 1.2 });
    }
  }, [targetCoords, map]);
  return null;
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

const MAP_STYLES = {
  standard: {
    name: 'Street',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
  satellite: {
    name: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri &mdash; Source: Esri',
  },
  dark: {
    name: 'Night',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  terrain: {
    name: 'Terrain',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
  },
};

const QUICK_HUBS = [
  { name: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
  { name: 'Delhi',      lat: 28.6139, lng: 77.2090 },
  { name: 'Mumbai',     lat: 19.0760, lng: 72.8777 },
  { name: 'Shimla',     lat: 31.1048, lng: 77.1734 },
  { name: 'Bengaluru',  lat: 12.9716, lng: 77.5946 },
  { name: 'Kolkata',    lat: 22.5726, lng: 88.3639 },
];

export default function DisasterMap({ userCoords, geoStatus, onUseMyLocation }) {
  const { selectedPlace, setSelectedPlace } = useAuth();
  const DEFAULT_CENTER = { lat: 30.7333, lng: 76.7794 };

  const [activeCenter, setActiveCenter] = useState(userCoords || DEFAULT_CENTER);
  const [activeCenterName, setActiveCenterName] = useState(geoStatus === 'success' ? 'Your live location' : 'Map preview');
  const [mapStyleKey, setMapStyleKey] = useState('standard');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [customPin, setCustomPin] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);

  const [showIncidents, setShowIncidents] = useState(true);
  const [showShelters, setShowShelters] = useState(true);
  const [showHospitals, setShowHospitals] = useState(true);

  const [incidents, setIncidents] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [facilityStatus, setFacilityStatus] = useState('idle');

  useEffect(() => {
    setIncidents(workflowApi.getIncidents());
    setShelters(workflowApi.getShelters().map((s) => ({ ...s, coordinates: s.coordinates })));
    setHospitals(workflowApi.getHospitals().map((h) => ({ ...h, coordinates: h.coordinates })));

    const unsub = workflowApi.subscribe(() => {
      setIncidents(workflowApi.getIncidents());
      setShelters(workflowApi.getShelters().map((s) => ({ ...s, coordinates: s.coordinates })));
      setHospitals(workflowApi.getHospitals().map((h) => ({ ...h, coordinates: h.coordinates })));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const center = selectedPlace?.coords || activeCenter;
    if ((!selectedPlace && geoStatus !== 'success') || !center) return;
    let active = true;
    setFacilityStatus('loading');
    Promise.all([
      workflowApi.fetchNearbyPlaces('shelter', center.lat, center.lng, NEARBY_RADIUS_METERS),
      workflowApi.fetchNearbyPlaces('hospital', center.lat, center.lng, NEARBY_RADIUS_METERS),
    ]).then(([shelterData, hospitalData]) => {
      if (!active) return;
      setShelters(shelterData.success ? shelterData.places.map((place) => ({ ...place, coordinates: { lat: place.lat, lng: place.lng } })) : []);
      setHospitals(hospitalData.success ? hospitalData.places.map((place) => ({ ...place, coordinates: { lat: place.lat, lng: place.lng } })) : []);
      setFacilityStatus(shelterData.success || hospitalData.success ? 'ready' : 'error');
    }).catch(() => { if (active) setFacilityStatus('error'); });
    return () => { active = false; };
  }, [geoStatus, activeCenter.lat, activeCenter.lng, selectedPlace?.coords?.lat, selectedPlace?.coords?.lng]);

  useEffect(() => {
    if (selectedPlace?.coords) {
      setActiveCenter(selectedPlace.coords);
      setActiveCenterName(selectedPlace.name);
      setFlyTarget(selectedPlace.coords);
    } else if (geoStatus === 'success' && userCoords) {
      setActiveCenter(userCoords);
      setActiveCenterName('Your live location');
      setFlyTarget(userCoords);
    }
  }, [selectedPlace?.coords?.lat, selectedPlace?.coords?.lng, selectedPlace?.name, geoStatus, userCoords?.lat, userCoords?.lng]);

  const handleSearchSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        const r = data[0];
        const coords = { lat: parseFloat(r.lat), lng: parseFloat(r.lon) };
        setActiveCenter(coords);
        setActiveCenterName(r.display_name.split(',')[0]);
        setSelectedPlace({ coords, name: r.display_name.split(',')[0] });
        setCustomPin(coords);
        setFlyTarget(coords);
        setShowSuggestions(false);
      } else {
        alert(`Location "${searchQuery}" not found.`);
      }
    } catch (err) {
      console.error('Geocoding search failed:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleQueryChange = async (val) => {
    setSearchQuery(val);
    if (val.trim().length > 2) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}&limit=5`);
        const data = await res.json();
        setSuggestions(data || []);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (item) => {
    const coords = { lat: parseFloat(item.lat), lng: parseFloat(item.lon) };
    setSearchQuery(item.display_name);
    setActiveCenter(coords);
    setActiveCenterName(item.display_name.split(',')[0]);
    setSelectedPlace({ coords, name: item.display_name.split(',')[0] });
    setCustomPin(coords);
    setFlyTarget(coords);
    setShowSuggestions(false);
  };

  const handleMapClick = (coords) => {
    setCustomPin(coords);
    setActiveCenter(coords);
    setActiveCenterName(`Custom Pin (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`);
    setSelectedPlace({ coords, name: `Custom Pin (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})` });
    setFlyTarget(coords);
  };

  const handleResetToDefault = () => {
    setSelectedPlace(null);
    const center = geoStatus === 'success' && userCoords ? userCoords : DEFAULT_CENTER;
    setActiveCenter(center);
    setActiveCenterName(geoStatus === 'success' ? 'Your live location' : 'Map preview');
    setCustomPin(null);
    setFlyTarget(center);
    setSearchQuery('');
  };

  return (
    <div className="space-y-4">

      <div className="glass-card rounded-3xl overflow-hidden shadow-sm">
        
        <div className="flex flex-col lg:flex-row items-stretch gap-3 p-4">
          <div className="relative flex-1">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  onFocus={() => searchQuery.length > 2 && setShowSuggestions(true)}
                  placeholder="Search any city, area, pin code or landmark via OpenStreetMap..."
                  className="glass-input w-full font-semibold text-xs sm:text-sm pl-10 pr-4 py-3 rounded-2xl focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-5 py-3 rounded-2xl shadow-md shadow-blue-500/20 transition whitespace-nowrap"
              >
                {isSearching ? 'Locating…' : 'Locate'}
              </button>
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 glass-dropdown rounded-2xl shadow-2xl p-2 z-50 space-y-0.5 max-h-60 overflow-y-auto">
                {suggestions.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectSuggestion(item)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-start gap-2.5 transition"
                  >
                    <MapPin size={14} className="text-red-500 shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{item.display_name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { setSelectedPlace(null); onUseMyLocation(); }}
              className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs px-4 py-3 rounded-2xl shadow-md transition whitespace-nowrap"
            >
              <Navigation size={14} className="animate-pulse text-blue-400" />
              <span>Use My Location</span>
            </button>

            <button
              onClick={handleResetToDefault}
              className="p-3 glass-pill hover:bg-white text-slate-700 rounded-2xl transition"
              title="Reset to default center"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Quick Hubs</span>
            {QUICK_HUBS.map((hub) => (
              <button
                key={hub.name}
                onClick={() => {
                  const c = { lat: hub.lat, lng: hub.lng };
                  setActiveCenter(c);
                  setActiveCenterName(hub.name);
                  setSelectedPlace({ coords: c, name: hub.name });
                  setFlyTarget(c);
                }}
                className="flex items-center gap-1.5 glass-pill hover:bg-white text-slate-700 font-bold text-xs px-3 py-1.5 rounded-xl transition"
              >
                {hub.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
            <Crosshair size={13} className="text-red-500" />
            <span>Click map to set a search center and drop a pin</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-50/80 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2 truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="font-semibold text-slate-500">Center:</span>
            <span className="font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-lg truncate max-w-xs">
              📍 {activeCenterName}
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-700 font-bold text-[11px]">
            <span className="text-slate-400 font-medium">Map Layers:</span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input 
                type="checkbox" 
                checked={showIncidents} 
                onChange={(e) => setShowIncidents(e.target.checked)} 
                className="rounded text-red-600"
              />
              <span className="text-red-600">Disasters ({incidents.length})</span>
            </label>
            <label className="flex items-center gap-1 cursor-pointer">
              <input 
                type="checkbox" 
                checked={showShelters} 
                onChange={(e) => setShowShelters(e.target.checked)} 
                className="rounded text-emerald-600"
              />
              <span className="text-emerald-600">Shelters ({shelters.length})</span>
            </label>
            <label className="flex items-center gap-1 cursor-pointer">
              <input 
                type="checkbox" 
                checked={showHospitals} 
                onChange={(e) => setShowHospitals(e.target.checked)} 
                className="rounded text-blue-600"
              />
              <span className="text-blue-600">Hospitals ({hospitals.length})</span>
            </label>
          </div>
        </div>

      </div>

      <div className="glass-card rounded-3xl p-3 space-y-3">
        
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <MapIcon size={16} />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Geospatial Triage Map Canvas</h2>
              <p className="text-[10px] font-medium text-slate-400">Leaflet Geospatial Layer Engine & OpenStreetMap</p>
            </div>
          </div>

          <div className="flex items-center gap-1 glass-pill p-1 rounded-xl">
            <Globe size={13} className="text-slate-400 ml-1.5 mr-1 shrink-0" />
            {Object.entries(MAP_STYLES).map(([key, style]) => (
              <button
                key={key}
                onClick={() => setMapStyleKey(key)}
                className={`flex items-center gap-1 px-3 py-1.5 text-xs font-extrabold rounded-lg transition ${
                  mapStyleKey === key ? 'bg-slate-900 text-white shadow' : 'text-slate-600 hover:bg-white/60'
                }`}
              >
                {style.name}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full h-[min(72vh,820px)] min-h-[560px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
          <MapContainer
            center={[activeCenter.lat, activeCenter.lng]}
            zoom={13}
            className="w-full h-full z-0"
            scrollWheelZoom={true}
          >
            <TileLayer
              key={mapStyleKey}
              attribution={MAP_STYLES[mapStyleKey].attribution}
              url={MAP_STYLES[mapStyleKey].url}
            />
            <MapFlyTo targetCoords={flyTarget} />
            <MapClickHandler onMapClick={handleMapClick} />

            <Marker position={[activeCenter.lat, activeCenter.lng]} icon={userIcon}>
              <Popup>
                <div className="p-1 text-center text-xs space-y-1">
                  <p className="font-extrabold text-blue-600">📍 Active Center</p>
                  <p className="text-slate-700 font-semibold">{activeCenterName}</p>
                </div>
              </Popup>
            </Marker>

            {customPin && (
              <Marker position={[customPin.lat, customPin.lng]} icon={pinIcon}>
                <Popup>
                  <div className="p-1 text-center text-xs font-bold space-y-1">
                    <p className="text-red-600">🎯 Dropped Pin</p>
                    <p className="text-[11px] text-slate-600">
                      {customPin.lat.toFixed(5)}, {customPin.lng.toFixed(5)}
                    </p>
                  </div>
                </Popup>
              </Marker>
            )}

            {showIncidents && incidents.map((inc) => (
              <Marker 
                key={inc.id}
                position={[inc.coordinates.lat, inc.coordinates.lng]}
                icon={disasterIcon}
              >
                <Popup>
                  <div className="p-2 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-red-600">{inc.id}</span>
                      <span className="text-[9px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded">{inc.status}</span>
                    </div>
                    <p className="font-extrabold text-slate-900">{inc.title}</p>
                    <p className="text-slate-500 text-[11px]">{inc.location}</p>
                    <p className="text-slate-700 font-medium pt-1">Assigned: {inc.assignedUnit}</p>
                  </div>
                </Popup>
              </Marker>
            ))}

            {showShelters && shelters.map((shl) => (
              <Marker
                key={shl.id}
                position={[shl.coordinates.lat, shl.coordinates.lng]}
                icon={shelterIcon}
              >
                <Popup>
                  <div className="p-2 space-y-1 text-xs">
                    <span className="text-[9px] bg-emerald-100 text-emerald-800 font-black px-1.5 py-0.5 rounded">OPEN MAP LISTING</span>
                    <p className="font-extrabold text-slate-900">{shl.name}</p>
                    <p className="text-slate-600">{shl.address || 'Address not listed'}</p>
                    <p className="text-[11px] text-slate-500">Capacity/open status not verified</p>
                  </div>
                </Popup>
              </Marker>
            ))}

            {showHospitals && hospitals.map((hsp) => (
              <Marker
                key={hsp.id}
                position={[hsp.coordinates.lat, hsp.coordinates.lng]}
                icon={hospitalIcon}
              >
                <Popup>
                  <div className="p-2 space-y-1 text-xs">
                    <span className="text-[9px] bg-blue-100 text-blue-800 font-black px-1.5 py-0.5 rounded">MEDICAL LISTING</span>
                    <p className="font-extrabold text-slate-900">{hsp.name}</p>
                    <p className="text-blue-600 font-bold">{hsp.address || 'Address not listed'}</p>
                    <p className="text-slate-500 text-[11px]">Bed availability not provided</p>
                  </div>
                </Popup>
              </Marker>
            ))}

          </MapContainer>

          <div className="absolute top-4 left-4 z-20 glass-card text-slate-800 p-3 rounded-2xl shadow-xl text-xs max-w-xs space-y-1 pointer-events-auto">
            <div className="flex items-center gap-1.5 font-extrabold text-blue-600">
              <CheckCircle2 size={14} className="text-emerald-500" />
              <span>{geoStatus === 'success' ? 'Live location map' : 'Map preview'}</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Map style: <strong className="text-slate-800 capitalize">{MAP_STYLES[mapStyleKey].name}</strong>
            </p>
            <p className="text-[10px] text-slate-400 font-medium">
              {facilityStatus === 'loading' ? `Loading mapped places within ${NEARBY_RADIUS_KM} km…` : facilityStatus === 'error' ? 'Nearby map data is unavailable.' : `Showing ${shelters.length} mapped shelters and ${hospitals.length} medical facilities within ${NEARBY_RADIUS_KM} km.`}
            </p>
          </div>

          <div className="absolute bottom-4 left-4 z-20 glass-card-dark text-white text-[11px] font-bold px-3.5 py-2 rounded-xl shadow-lg flex items-center gap-2">
            <Info size={13} className="text-blue-400" />
            <span>Click any marker for triage details, or click map to drop a pin</span>
          </div>

        </div>

      </div>

    </div>
  );
}

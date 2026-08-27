import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
  Search,
  Navigation,
  MapPin,
  Globe,
  Layers,
  Compass,
  Crosshair,
  Wifi,
  RotateCcw,
  Info,
  Map as MapIcon,
  CheckCircle2,
} from 'lucide-react';

const createMarkerIcon = (bg, symbol, isSelected = false) => {
  const size = isSelected ? 40 : 34;
  return L.divIcon({
    className: 'custom-map-marker',
    html: `<div style="background-color:${bg}; width:${size}px; height:${size}px; border-radius:50%; border:${isSelected ? '3px solid #f59e0b' : '2.5px solid #fff'}; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 14px rgba(0,0,0,0.30); font-size:${size > 36 ? '18px' : '14px'}; color:#fff; cursor:pointer;">${symbol}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
};

const userIcon = createMarkerIcon('#2563eb', '📍', true);
const pinIcon  = createMarkerIcon('#ef4444', '🎯', true);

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
    icon: '🗺️',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
  satellite: {
    name: 'Satellite',
    icon: '🛰️',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
  },
  dark: {
    name: 'Night',
    icon: '🌙',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  terrain: {
    name: 'Terrain',
    icon: '⛰️',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
  },
};

const QUICK_HUBS = [
  { name: 'Chandigarh', lat: 30.7333, lng: 76.7794, flag: '🏙️' },
  { name: 'Delhi',      lat: 28.6139, lng: 77.2090, flag: '🕌' },
  { name: 'Mumbai',     lat: 19.0760, lng: 72.8777, flag: '🌊' },
  { name: 'Shimla',     lat: 31.1048, lng: 77.1734, flag: '🏔️' },
  { name: 'Bengaluru',  lat: 12.9716, lng: 77.5946, flag: '🌳' },
  { name: 'Kolkata',    lat: 22.5726, lng: 88.3639, flag: '🏛️' },
];

export default function DisasterMap({ userCoords, onUseMyLocation }) {
  const DEFAULT_CENTER = { lat: 30.7333, lng: 76.7794 };

  const [activeCenter, setActiveCenter] = useState(userCoords || DEFAULT_CENTER);
  const [activeCenterName, setActiveCenterName] = useState('Sector 17, Chandigarh, India');
  const [mapStyleKey, setMapStyleKey] = useState('standard');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [customPin, setCustomPin] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);

  useEffect(() => {
    if (userCoords) {
      setActiveCenter(userCoords);
      setActiveCenterName('Your Geolocation');
      setFlyTarget(userCoords);
    }
  }, [userCoords]);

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
    setCustomPin(coords);
    setFlyTarget(coords);
    setShowSuggestions(false);
  };

  const handleMapClick = (coords) => {
    setCustomPin(coords);
    setActiveCenter(coords);
    setActiveCenterName(`Custom Pin (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`);
    setFlyTarget(coords);
  };

  const handleResetToDefault = () => {
    setActiveCenter(DEFAULT_CENTER);
    setActiveCenterName('Sector 17, Chandigarh, India');
    setCustomPin(null);
    setFlyTarget(DEFAULT_CENTER);
    setSearchQuery('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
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
                  className="w-full bg-slate-50 text-slate-900 font-semibold text-sm pl-10 pr-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition"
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
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 space-y-0.5 max-h-60 overflow-y-auto">
                {suggestions.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectSuggestion(item)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-start gap-2.5 transition"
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
              onClick={onUseMyLocation}
              className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs px-4 py-3 rounded-2xl shadow-md transition whitespace-nowrap"
            >
              <Navigation size={14} className="animate-pulse text-blue-400" />
              Use My Location
            </button>

            <button
              onClick={handleResetToDefault}
              className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl transition"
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
                  setFlyTarget(c);
                }}
                className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3 py-1.5 rounded-xl transition"
              >
                <span>{hub.flag}</span> {hub.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
            <Crosshair size={13} className="text-red-500" />
            <span>Click map anywhere to place a pin</span>
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="font-semibold text-slate-500">Center:</span>
          <span className="font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-lg truncate max-w-xs">
            📍 {activeCenterName} ({activeCenter.lat.toFixed(4)}, {activeCenter.lng.toFixed(4)})
          </span>
          <span className="ml-auto flex items-center gap-1 text-emerald-600 font-bold text-[11px]">
            <Wifi size={11} className="animate-pulse" /> Leaflet API Engine Active
          </span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <MapIcon size={16} />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Interactive Live Map Canvas</h2>
              <p className="text-[10px] font-medium text-slate-400">Leaflet Geospatial Layer Engine & OpenStreetMap</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <Globe size={13} className="text-slate-400 ml-1.5 mr-1 shrink-0" />
            {Object.entries(MAP_STYLES).map(([key, style]) => (
              <button
                key={key}
                onClick={() => setMapStyleKey(key)}
                className={`flex items-center gap-1 px-3 py-1.5 text-xs font-extrabold rounded-lg transition ${
                  mapStyleKey === key ? 'bg-slate-900 text-white shadow' : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{style.icon}</span> {style.name}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full h-[580px] rounded-2xl overflow-hidden border border-slate-200 shadow-inner">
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
                  <p className="font-extrabold text-blue-600">📍 Active Location</p>
                  <p className="text-slate-700 font-semibold">{activeCenterName}</p>
                  <p className="text-[10px] text-slate-400">
                    Lat: {activeCenter.lat.toFixed(4)}, Lng: {activeCenter.lng.toFixed(4)}
                  </p>
                </div>
              </Popup>
            </Marker>

            {customPin && (
              <Marker position={[customPin.lat, customPin.lng]} icon={pinIcon}>
                <Popup>
                  <div className="p-1 text-center text-xs font-bold space-y-1">
                    <p className="text-red-600">🎯 Selected Coordinates</p>
                    <p className="text-[11px] text-slate-600">
                      {customPin.lat.toFixed(5)}, {customPin.lng.toFixed(5)}
                    </p>
                    <p className="text-[10px] text-slate-400">Leaflet Point of Interest</p>
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>

          <div className="absolute top-4 left-4 z-20 bg-white/95 backdrop-blur-md text-slate-800 p-3 rounded-2xl shadow-xl border border-slate-200 text-xs max-w-xs space-y-1 pointer-events-auto">
            <div className="flex items-center gap-1.5 font-extrabold text-blue-600">
              <CheckCircle2 size={14} className="text-emerald-500" />
              <span>Leaflet API Connected</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Tile Provider: <strong className="text-slate-800 capitalize">{MAP_STYLES[mapStyleKey].name}</strong>
            </p>
            <p className="text-[10px] text-slate-400 font-medium">
              Ready for real-time disaster alerts, shelters, and hospital data layers.
            </p>
          </div>

          <div className="absolute bottom-4 left-4 z-20 bg-slate-900/90 backdrop-blur-sm text-white text-[11px] font-bold px-3.5 py-2 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2">
            <Info size={13} className="text-blue-400" />
            <span>Click anywhere on map to drop a pin and inspect coordinates</span>
          </div>
        </div>
      </div>
    </div>
  );
}

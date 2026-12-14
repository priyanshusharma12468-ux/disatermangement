import React, { useState, useEffect, useContext } from 'react';
import { ReactReduxContext } from 'react-redux';
import {
  MapPin,
  Clock,
  Navigation,
  Share2,
  Eye,
  Plus,
  Check,
  ExternalLink,
  Search,
  X,
  User,
  Users,
  ThumbsUp,
  MessageSquare,
  Map as MapIcon,
} from 'lucide-react';
import {
  upvoteIncident,
  incrementReaching,
  addIncidentUpdate,
  syncIncidentsFromStorage,
  INCIDENTS_STORAGE_KEY,
} from '../../store/slices/incidentsSlice';

function getSeverityAccent(severity) {
  if (severity === 'Critical') {
    return {
      bar: 'bg-rose-600',
      badge: 'bg-rose-600 text-white',
    };
  }
  if (severity === 'High' || severity === 'High Risk') {
    return {
      bar: 'bg-red-500',
      badge: 'bg-red-100 text-red-700',
    };
  }
  return {
    bar: 'bg-amber-500',
    badge: 'bg-amber-100 text-amber-800',
  };
}

function getDirectionsUrl(incident) {
  if (incident?.coordinates?.lat && incident?.coordinates?.lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${incident.coordinates.lat},${incident.coordinates.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    incident?.location || 'India'
  )}`;
}

async function shareIncidentHelper(incident) {
  const mapLink =
    incident?.coordinates?.lat && incident?.coordinates?.lng
      ? `https://maps.google.com/?q=${incident.coordinates.lat},${incident.coordinates.lng}`
      : getDirectionsUrl(incident);

  const text = `🚨 LIVE INCIDENT [${incident.severity || 'High'} - ${incident.category}]\n${incident.title}\n📍 Location: ${incident.location}\n📝 ${incident.notes || incident.description || ''}\n🗺️ Reach Location: ${mapLink}\n\nShared via SAFER Disaster Network`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: `SAFER Alert: ${incident.title}`,
        text,
        url: mapLink,
      });
      return { ok: true, method: 'native' };
    } catch (err) {
      if (err?.name === 'AbortError') return { ok: false };
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    return { ok: true, method: 'clipboard' };
  } catch {
    return { ok: false };
  }
}

const loadLocalIncidents = () => {
  try {
    const raw = localStorage.getItem(INCIDENTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item === 'object' && !/^INC-90[1-4]$/.test(item.id)) : [];
  } catch {
    return [];
  }
};

export default function LiveIncidentsSection({ onNavigate }) {
  const reduxContext = useContext(ReactReduxContext);
  const store = reduxContext?.store || null;
  const [incidents, setIncidents] = useState(() =>
    store ? store.getState().incidents.items : loadLocalIncidents()
  );

  const dispatchAction = (action) => {
    if (store) {
      store.dispatch(action);
    }
  };

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [detailShareFeedback, setDetailShareFeedback] = useState('');
  const [updateAuthor, setUpdateAuthor] = useState('');
  const [updateText, setUpdateText] = useState('');

  useEffect(() => {
    if (store) {
      store.dispatch(syncIncidentsFromStorage());
      setIncidents(store.getState().incidents.items);
      const unsubStore = store.subscribe(() => {
        setIncidents(store.getState().incidents.items);
      });
      const handleStorage = (e) => {
        if (e.key === INCIDENTS_STORAGE_KEY) {
          store.dispatch(syncIncidentsFromStorage());
        }
      };
      window.addEventListener('storage', handleStorage);
      return () => {
        unsubStore();
        window.removeEventListener('storage', handleStorage);
      };
    }

    setIncidents(loadLocalIncidents());
    const handleStorage = (e) => {
      if (e.key === INCIDENTS_STORAGE_KEY) {
        setIncidents(loadLocalIncidents());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [store]);

  const categories = [
    'All',
    'Flood',
    'Fire',
    'Storm',
    'Landslide',
    'Earthquake',
    'Medical Distress',
    'Other',
  ];

  const filteredIncidents = incidents.filter((inc) => {
    const matchesCat = categoryFilter === 'All' || inc.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (inc.title || '').toLowerCase().includes(q) ||
      (inc.location || '').toLowerCase().includes(q) ||
      (inc.notes || inc.description || '').toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const selectedIncident = incidents.find((inc) => inc.id === selectedId) || null;

  const handleQuickShare = async (e, inc) => {
    e.stopPropagation();
    const res = await shareIncidentHelper(inc);
    if (res.ok) {
      setCopiedId(inc.id);
      setTimeout(() => setCopiedId(null), 2200);
    }
  };

  const handleDetailShare = async (inc) => {
    const res = await shareIncidentHelper(inc);
    if (res.ok) {
      setDetailShareFeedback(res.method === 'clipboard' ? 'Copied alert & link!' : 'Shared!');
      setTimeout(() => setDetailShareFeedback(''), 2500);
    }
  };

  const handlePostUpdate = (e) => {
    e.preventDefault();
    if (!selectedIncident || !updateText.trim()) return;
    dispatchAction(
      addIncidentUpdate({
        id: selectedIncident.id,
        update: {
          id: `upd-${Date.now()}`,
          author: updateAuthor.trim() || 'Community Responder',
          text: updateText.trim(),
          timestamp: new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      })
    );
    setUpdateText('');
  };

  return (
    <div
      id="live-incidents-section"
      className="glass-card rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping shrink-0" />
          <div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Live Incidents</span>
              <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">
                {incidents.length} Uploaded
              </span>
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Recent incidents uploaded by users — read details, reach the location, or share alerts
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('report')}
          className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold px-4 py-2.5 rounded-2xl shadow-sm transition active:scale-95"
        >
          <Plus size={15} />
          <span>Upload Live Incident</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search incident or area..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20"
          />
        </div>
      </div>

      {/* Incident Cards */}
      {filteredIncidents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center space-y-2">
          <p className="text-sm font-bold text-slate-700">
            {incidents.length === 0
              ? 'No live incidents uploaded yet.'
              : 'No live incidents match this filter.'}
          </p>
          <p className="text-xs text-slate-500">
            Click &ldquo;Upload Live Incident&rdquo; to report a hazard so other users can read, reach, and share it.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredIncidents.map((inc) => {
            const accent = getSeverityAccent(inc.severity);
            const isCopied = copiedId === inc.id;
            return (
              <div
                key={inc.id}
                onClick={() => setSelectedId(inc.id)}
                className="group relative rounded-3xl border border-slate-200 bg-white hover:shadow-lg transition cursor-pointer flex flex-col justify-between overflow-hidden"
              >
                <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${accent.bar}`} />

                <div>
                  {inc.photoPreview && (
                    <div className="h-36 w-full overflow-hidden bg-slate-100">
                      <img
                        src={inc.photoPreview}
                        alt={inc.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    </div>
                  )}

                  <div className="p-4 pl-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {inc.category}
                      </span>
                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${accent.badge}`}>
                        {inc.severity}
                      </span>
                    </div>

                    <h3 className="text-sm font-black text-slate-900 leading-snug line-clamp-2">
                      {inc.title}
                    </h3>

                    <p className="text-xs text-slate-600 font-medium line-clamp-2">
                      {inc.notes || inc.description || 'Live citizen incident report.'}
                    </p>

                    <div className="space-y-1 pt-1 text-[11px] text-slate-500 font-semibold">
                      <p className="flex items-center gap-1.5 truncate">
                        <MapPin size={12} className="text-red-500 shrink-0" />
                        <span className="truncate">{inc.location}</span>
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>By {inc.reportedBy || 'Verified Citizen'}</span>
                        <span className="flex items-center gap-1">
                          <Clock size={10} /> {inc.timestamp || 'Just now'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer: Read (New Tab), Reach, Share */}
                <div className="px-4 pl-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                  <a
                    href={`/incidents/${inc.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1 text-[11px] font-extrabold text-slate-700 hover:text-slate-950 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 transition"
                  >
                    <Eye size={13} />
                    <span>Read</span>
                    <ExternalLink size={10} />
                  </a>

                  <a
                    href={getDirectionsUrl(inc)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 hover:text-emerald-900 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 transition"
                    title="Reach incident location via Google Maps"
                  >
                    <Navigation size={13} />
                    <span>Reach</span>
                    <ExternalLink size={10} />
                  </a>

                  <button
                    type="button"
                    onClick={(e) => handleQuickShare(e, inc)}
                    className="flex items-center gap-1 text-[11px] font-extrabold text-slate-700 hover:text-slate-950 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 transition ml-auto"
                  >
                    {isCopied ? (
                      <>
                        <Check size={13} className="text-emerald-600" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 size={13} />
                        <span>Share</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Read / Reach / Share Detail Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-auto animate-slide-up">
            <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-red-600 text-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    {selectedIncident.status || 'LIVE'}
                  </span>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800">
                    {selectedIncident.category}
                  </span>
                  <span
                    className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      getSeverityAccent(selectedIncident.severity).badge
                    }`}
                  >
                    {selectedIncident.severity}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-400">
                    {selectedIncident.id}
                  </span>
                </div>
                <h2 className="text-lg font-black text-slate-900">{selectedIncident.title}</h2>
              </div>

              <button
                onClick={() => setSelectedId(null)}
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-900 transition shrink-0"
                aria-label="Close incident details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
              {selectedIncident.photoPreview && (
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={selectedIncident.photoPreview}
                    alt={selectedIncident.title}
                    className="w-full max-h-64 object-cover"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 flex items-center gap-2.5">
                  <MapPin size={16} className="text-red-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Location
                    </span>
                    <p className="font-bold text-slate-900 truncate">{selectedIncident.location}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 flex items-center gap-2.5">
                  <User size={16} className="text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Uploaded By
                    </span>
                    <p className="font-bold text-slate-900 truncate">
                      {selectedIncident.reportedBy || 'Verified Citizen'}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 flex items-center gap-2.5">
                  <Clock size={16} className="text-amber-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Reported
                    </span>
                    <p className="font-bold text-slate-900">
                      {selectedIncident.timestamp || 'Just now'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/70 space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Incident Details
                </span>
                <p className="text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-line">
                  {selectedIncident.notes || selectedIncident.description || 'No extra description provided.'}
                </p>
                {selectedIncident.affectedPeople && (
                  <p className="text-xs text-slate-500 font-semibold pt-1">
                    Estimated affected: {selectedIncident.affectedPeople}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={getDirectionsUrl(selectedIncident)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition"
                >
                  <Navigation size={15} />
                  <span>Reach Location (Directions)</span>
                  <ExternalLink size={12} />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(null);
                    onNavigate('map');
                  }}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm transition"
                >
                  <MapIcon size={15} />
                  <span>Open Live Map</span>
                </button>

                <button
                  type="button"
                  onClick={() => dispatchAction(incrementReaching(selectedIncident.id))}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-extrabold transition"
                >
                  <Users size={15} />
                  <span>I&apos;m Reaching ({selectedIncident.reachingCount || 0})</span>
                </button>

                <button
                  type="button"
                  onClick={() => dispatchAction(upvoteIncident(selectedIncident.id))}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold transition"
                >
                  <ThumbsUp size={14} className="text-blue-600" />
                  <span>Verify ({selectedIncident.upvotes || 1})</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDetailShare(selectedIncident)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold transition ml-auto"
                >
                  {detailShareFeedback ? (
                    <Check size={15} className="text-emerald-400" />
                  ) : (
                    <Share2 size={15} />
                  )}
                  <span>{detailShareFeedback || 'Share Incident'}</span>
                </button>
              </div>

              {/* Community Updates */}
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <MessageSquare size={14} className="text-blue-600" />
                  <span>Live Field Updates ({selectedIncident.updates?.length || 0})</span>
                </h3>

                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedIncident.updates && selectedIncident.updates.length > 0 ? (
                    selectedIncident.updates.map((u) => (
                      <div
                        key={u.id}
                        className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-slate-900">{u.author}</span>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {u.timestamp}
                          </span>
                        </div>
                        <p className="text-slate-600 font-medium">{u.text}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 font-medium">
                      No field updates yet. Add an update if you are nearby or responding.
                    </p>
                  )}
                </div>

                <form onSubmit={handlePostUpdate} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={updateAuthor}
                    onChange={(e) => setUpdateAuthor(e.target.value)}
                    placeholder="Your name (optional)"
                    className="sm:w-40 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <input
                    type="text"
                    value={updateText}
                    onChange={(e) => setUpdateText(e.target.value)}
                    placeholder="Add live update (e.g., Reached site, road cleared)..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold transition shrink-0"
                  >
                    Post Update
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

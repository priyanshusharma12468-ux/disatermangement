import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Navigation,
  Share2,
  Check,
  ExternalLink,
  User,
  Users,
  ThumbsUp,
  MessageSquare,
  Map as MapIcon,
  AlertTriangle,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  selectAllIncidents,
  upvoteIncident,
  incrementReaching,
  addIncidentUpdate,
  syncIncidentsFromStorage,
  INCIDENTS_STORAGE_KEY,
} from '../../store/slices/incidentsSlice';

function getSeverityBadge(severity) {
  if (severity === 'Critical') return 'bg-rose-600 text-white';
  if (severity === 'High' || severity === 'High Risk') return 'bg-red-100 text-red-700';
  return 'bg-amber-100 text-amber-800';
}

function getDirectionsUrl(incident) {
  if (incident?.coordinates?.lat && incident?.coordinates?.lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${incident.coordinates.lat},${incident.coordinates.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    incident?.location || 'India'
  )}`;
}

export default function IncidentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const incidents = useAppSelector(selectAllIncidents);

  const [shareFeedback, setShareFeedback] = useState('');
  const [updateAuthor, setUpdateAuthor] = useState('');
  const [updateText, setUpdateText] = useState('');

  useEffect(() => {
    dispatch(syncIncidentsFromStorage());
    const handleStorage = (e) => {
      if (e.key === INCIDENTS_STORAGE_KEY) {
        dispatch(syncIncidentsFromStorage());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [dispatch]);

  const incident = incidents.find((inc) => inc.id === id) || null;

  const handleShare = async () => {
    if (!incident) return;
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
          url: window.location.href,
        });
        setShareFeedback('Shared!');
        setTimeout(() => setShareFeedback(''), 2500);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setShareFeedback('Copied alert & link!');
      setTimeout(() => setShareFeedback(''), 2500);
    } catch {}
  };

  const handlePostUpdate = (e) => {
    e.preventDefault();
    if (!incident || !updateText.trim()) return;
    dispatch(
      addIncidentUpdate({
        id: incident.id,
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

  if (!incident) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <AlertTriangle size={28} />
        </div>
        <h1 className="text-xl font-black text-slate-900">Incident not found</h1>
        <p className="text-sm text-slate-500">
          This incident report ({id}) is not saved in this browser&apos;s storage or may have been removed.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-extrabold hover:bg-slate-800 transition"
        >
          <ArrowLeft size={14} />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-600 hover:text-slate-950 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs transition"
        >
          <ArrowLeft size={14} />
          <span>Back to Dashboard</span>
        </Link>
        <span className="text-xs font-mono font-bold text-slate-400">{incident.id}</span>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-red-600 text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              {incident.status || 'LIVE'}
            </span>
            <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800">
              {incident.category}
            </span>
            <span
              className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${getSeverityBadge(
                incident.severity
              )}`}
            >
              {incident.severity}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-950">{incident.title}</h1>
        </div>

        <div className="p-6 space-y-6">
          {incident.photoPreview && (
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={incident.photoPreview}
                alt={incident.title}
                className="w-full max-h-80 object-cover"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 flex items-center gap-2.5">
              <MapPin size={16} className="text-red-600 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Location
                </span>
                <p className="font-bold text-slate-900 truncate">{incident.location}</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 flex items-center gap-2.5">
              <User size={16} className="text-blue-600 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Uploaded By
                </span>
                <p className="font-bold text-slate-900 truncate">
                  {incident.reportedBy || 'Verified Citizen'}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 flex items-center gap-2.5">
              <Clock size={16} className="text-amber-600 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Reported
                </span>
                <p className="font-bold text-slate-900">{incident.timestamp || 'Just now'}</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/70 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Incident Details
            </span>
            <p className="text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-line">
              {incident.notes || incident.description || 'No extra description provided.'}
            </p>
            {incident.affectedPeople && (
              <p className="text-xs text-slate-500 font-semibold pt-1">
                Estimated affected: {incident.affectedPeople}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={getDirectionsUrl(incident)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition"
            >
              <Navigation size={15} />
              <span>Reach Location (Google Maps)</span>
              <ExternalLink size={12} />
            </a>

            <button
              type="button"
              onClick={() => navigate('/map')}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm transition"
            >
              <MapIcon size={15} />
              <span>Open Live Map</span>
            </button>

            <button
              type="button"
              onClick={() => dispatch(incrementReaching(incident.id))}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-extrabold transition"
            >
              <Users size={15} />
              <span>I&apos;m Reaching ({incident.reachingCount || 0})</span>
            </button>

            <button
              type="button"
              onClick={() => dispatch(upvoteIncident(incident.id))}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold transition"
            >
              <ThumbsUp size={14} className="text-blue-600" />
              <span>Verify ({incident.upvotes || 1})</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold transition ml-auto"
            >
              {shareFeedback ? (
                <Check size={15} className="text-emerald-400" />
              ) : (
                <Share2 size={15} />
              )}
              <span>{shareFeedback || 'Share Incident'}</span>
            </button>
          </div>

          <div className="border-t border-slate-200 pt-5 space-y-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <MessageSquare size={14} className="text-blue-600" />
              <span>Live Field Updates ({incident.updates?.length || 0})</span>
            </h2>

            <div className="space-y-2">
              {incident.updates && incident.updates.length > 0 ? (
                incident.updates.map((u) => (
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
                className="sm:w-44 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileEdit, 
  MapPin, 
  Navigation, 
  Send, 
  CheckCircle2, 
  ArrowRight,
  Phone,
  Camera,
  Trash2,
  ThumbsUp,
  Check,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { 
  addIncident, 
  upvoteIncident, 
  selectFilteredIncidents, 
  selectIncidentsFilters,
  setCategoryFilter,
  selectIncidentStats,
  syncIncidentsFromStorage,
  INCIDENTS_STORAGE_KEY
} from '../../store/slices/incidentsSlice';
import workflowApi from '../../services/workflowApi';

const CATEGORIES = ['Flood', 'Storm', 'Landslide', 'Earthquake', 'Fire', 'Structural Collapse', 'Medical Distress', 'Other'];
const SEVERITIES = ['Moderate', 'High', 'Critical'];
const IMMEDIATE_NEEDS = [
  'First Aid & Paramedics',
  'Rescue Inflatable Boats',
  'Dewatering High-Power Pumps',
  'Drinking Water & Food Packets',
  'Earthmover / Heavy Machinery',
  'Fire Tender & Extinguishers',
  'Temporary Shelter Bedding',
  'Power Generator'
];

export default function ReportIncidentPage() {
  const navigate = useNavigate();
  const { userCoords, requestUserLocation, geoStatus } = useAuth();
  const dispatch = useAppDispatch();
  const incidents = useAppSelector(selectFilteredIncidents);
  const filters = useAppSelector(selectIncidentsFilters);
  const stats = useAppSelector(selectIncidentStats);

  const titleInputRef = useRef(null);
  const locationInputRef = useRef(null);

  useEffect(() => {
    dispatch(syncIncidentsFromStorage());
    const onStorage = (e) => {
      if (e.key === INCIDENTS_STORAGE_KEY) {
        dispatch(syncIncidentsFromStorage());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [dispatch]);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Flood',
    severity: 'High',
    location: geoStatus === 'success' && userCoords ? `GPS ${userCoords.lat.toFixed(4)}, ${userCoords.lng.toFixed(4)}` : '',
    reporterName: '',
    phone: '',
    affectedPeople: '10-25 individuals',
    description: '',
    selectedNeeds: ['First Aid & Paramedics', 'Drinking Water & Food Packets'],
    photoPreview: null,
  });

  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState(null);

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) {
      errs.title = 'Incident heading is required';
    } else if (formData.title.trim().length < 2) {
      errs.title = 'Title must be at least 2 characters';
    }

    if (!formData.location.trim()) {
      errs.location = 'Incident location is required';
    }

    if (formData.phone.trim()) {
      const cleanPhone = formData.phone.replace(/\D/g, '');
      if (cleanPhone.length !== 10) {
        errs.phone = 'Please enter a valid 10-digit mobile number';
      }
    }

    return errs;
  };

  const errors = validate();
  const isFormValid = Object.keys(errors).length === 0;

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const toggleNeed = (need) => {
    setFormData((prev) => {
      const exists = prev.selectedNeeds.includes(need);
      return {
        ...prev,
        selectedNeeds: exists
          ? prev.selectedNeeds.filter((n) => n !== need)
          : [...prev.selectedNeeds, need],
      };
    });
  };

  const handleFillGps = () => {
    requestUserLocation();
    if (userCoords) {
      const gpsString = `GPS Verified: Lat ${userCoords.lat.toFixed(4)}, Lng ${userCoords.lng.toFixed(4)} (Near Sector 17)`;
      handleInputChange('location', gpsString);
      setTouched((prev) => ({ ...prev, location: true }));
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleInputChange('photoPreview', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    handleInputChange('photoPreview', null);
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    setSubmitAttempted(true);

    setTouched({
      title: true,
      location: true,
      phone: true,
    });

    const currentErrors = validate();
    if (Object.keys(currentErrors).length > 0) {
      if (currentErrors.title) {
        titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        titleInputRef.current?.focus();
      } else if (currentErrors.location) {
        locationInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        locationInputRef.current?.focus();
      }
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const incidentPayload = {
        title: formData.title.trim(),
        category: formData.category,
        severity: formData.severity,
        location: formData.location.trim(),
        coordinates: geoStatus === 'success' ? userCoords : null,
        reportedBy: formData.reporterName.trim() || 'Verified Citizen',
        phone: formData.phone.trim() || 'Not Provided',
        affectedPeople: formData.affectedPeople,
        immediateNeeds: formData.selectedNeeds,
        notes: formData.description.trim() || 'Incident reported by citizen via online portal.',
        hasPhoto: !!formData.photoPreview,
        photoPreview: formData.photoPreview || null,
      };

      const created = workflowApi.createIncident(incidentPayload);

      dispatch(addIncident({
        ...incidentPayload,
        id: created?.id || `INC-2026-${Math.floor(100 + Math.random() * 900)}`,
        status: created?.status || 'REPORTED',
        timestamp: 'Just now',
      }));

      setSubmittedReport(created || {
        ...incidentPayload,
        id: `INC-2026-${Math.floor(100 + Math.random() * 900)}`,
        status: 'SUBMITTED',
      });

      setIsSubmitting(false);
      setSubmitAttempted(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 400);
  };

  const handleReset = () => {
    setFormData({
      title: '',
      category: 'Flood',
      severity: 'High',
      location: geoStatus === 'success' && userCoords ? `GPS ${userCoords.lat.toFixed(4)}, ${userCoords.lng.toFixed(4)}` : '',
      reporterName: '',
      phone: '',
      affectedPeople: '10-25 individuals',
      description: '',
      selectedNeeds: ['First Aid & Paramedics', 'Drinking Water & Food Packets'],
      photoPreview: null,
    });
    setTouched({});
    setSubmitAttempted(false);
    setSubmittedReport(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-up">

      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-2 border border-slate-200/80">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-bold uppercase tracking-wider">
          <FileEdit size={14} />
          <span>Local incident report</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Report Hazard, Disaster or Distress
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-2xl">
          Reports are saved in your browser so you and other users can view, reach, and share live incidents even after refreshing.
        </p>

        <div className="pt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-2.5 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Total Incidents</span>
            <p className="text-lg font-black text-slate-900">{stats.total}</p>
          </div>
          <div className="bg-red-50 border border-red-200/80 rounded-2xl p-2.5 text-center">
            <span className="text-[10px] font-bold text-red-600 uppercase">Critical Priority</span>
            <p className="text-lg font-black text-red-600">{stats.critical}</p>
          </div>
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-2.5 text-center">
            <span className="text-[10px] font-bold text-amber-600 uppercase">Active Triage</span>
            <p className="text-lg font-black text-amber-700">{stats.active}</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-2.5 text-center">
            <span className="text-[10px] font-bold text-emerald-600 uppercase">Resolved</span>
            <p className="text-lg font-black text-emerald-600">{stats.resolved}</p>
          </div>
        </div>
      </div>

      {submittedReport ? (
        <div className="glass-card rounded-3xl p-8 text-center space-y-5 animate-slide-up border-emerald-400/50">
          <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
            <CheckCircle2 size={36} />
          </div>

          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Saved in this browser
            </span>
            <h2 className="text-2xl font-black text-slate-900">Incident Tracking ID: {submittedReport.id}</h2>
            <p className="text-xs text-slate-500 font-medium max-w-md mx-auto">
              Your live incident report is saved and visible on the Dashboard. Call 112 for immediate emergency dispatch.
            </p>
          </div>

          <div className="max-w-md mx-auto bg-white/90 p-4 rounded-2xl border border-slate-200 text-left space-y-2 text-xs shadow-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Incident Heading:</span>
              <span className="font-bold text-slate-900 truncate max-w-[200px]">{submittedReport.title}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Location:</span>
              <span className="font-bold text-slate-800 truncate max-w-[200px]">{submittedReport.location}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Severity:</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                submittedReport.severity === 'Critical' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
              }`}>
                {submittedReport.severity}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={handleReset}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold text-xs transition"
            >
              Submit Another Report
            </button>
          </div>
        </div>
      ) : (
        
        <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-200/80">
          
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">Incident Details &amp; Telemetry</h2>
            <span className="text-[11px] font-semibold text-slate-400">* Required fields</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>Incident Heading / Summary *</span>
                {touched.title && errors.title && (
                  <span className="text-[11px] text-red-600 font-semibold">{errors.title}</span>
                )}
              </label>
              <input
                ref={titleInputRef}
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                onBlur={() => handleBlur('title')}
                placeholder="E.g. Flash Flood with trapped vehicles"
                className={`w-full p-3 rounded-2xl text-xs sm:text-sm font-semibold transition border ${
                  touched.title && errors.title 
                    ? 'border-red-400 bg-red-50/50 focus:ring-2 focus:ring-red-200' 
                    : 'glass-input'
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Disaster Category *</label>
              <select
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className="glass-input w-full p-3 rounded-2xl text-xs sm:text-sm font-bold text-slate-800"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Observed Urgency / Severity *</label>
              <div className="grid grid-cols-3 gap-2">
                {SEVERITIES.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => handleInputChange('severity', s)}
                    className={`py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      formData.severity === s
                        ? s === 'Critical' 
                          ? 'bg-red-600 text-white shadow-xs' 
                          : s === 'High' 
                            ? 'bg-amber-500 text-white shadow-xs' 
                            : 'bg-yellow-500 text-slate-900 shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{s}</span>
                    {formData.severity === s && <Check size={12} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Estimated People Impacted</label>
              <input
                type="text"
                value={formData.affectedPeople}
                onChange={(e) => handleInputChange('affectedPeople', e.target.value)}
                placeholder="E.g. 5-10 people, whole colony, etc."
                className="glass-input w-full p-3 rounded-2xl text-xs sm:text-sm font-semibold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
                <span>Exact Incident Location / Landmarks *</span>
                {touched.location && errors.location && (
                  <span className="text-[11px] text-red-600 font-semibold">{errors.location}</span>
                )}
              </label>
              <button
                type="button"
                onClick={handleFillGps}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition"
              >
                <Navigation size={12} className={geoStatus === 'locating' ? 'animate-spin' : ''} />
                <span>{geoStatus === 'locating' ? 'Acquiring GPS...' : 'Auto-Fill GPS Coordinates'}</span>
              </button>
            </div>
            <div className="relative">
              <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                ref={locationInputRef}
                type="text"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                onBlur={() => handleBlur('location')}
                placeholder="Street address, colony, nearby landmark or sector"
                className={`w-full text-xs sm:text-sm font-semibold pl-10 pr-4 py-3 rounded-2xl transition border ${
                  touched.location && errors.location 
                    ? 'border-red-400 bg-red-50/50 focus:ring-2 focus:ring-red-200' 
                    : 'glass-input'
                }`}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700">Immediate Equipment / Relief Needed</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {IMMEDIATE_NEEDS.map((need) => {
                const isSelected = formData.selectedNeeds.includes(need);
                return (
                  <button
                    type="button"
                    key={need}
                    onClick={() => toggleNeed(need)}
                    className={`p-2 rounded-xl text-[11px] font-semibold text-left transition flex items-center gap-2 border ${
                      isSelected 
                        ? 'bg-red-50 text-red-700 border-red-300 shadow-xs' 
                        : 'bg-white/80 text-slate-600 border-slate-200 hover:bg-white'
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded flex items-center justify-center border text-[9px] ${
                      isSelected ? 'bg-red-600 text-white border-red-600' : 'border-slate-300'
                    }`}>
                      {isSelected && '✓'}
                    </span>
                    <span className="truncate">{need}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Your Full Name</label>
              <input
                type="text"
                value={formData.reporterName}
                onChange={(e) => handleInputChange('reporterName', e.target.value)}
                placeholder="E.g. Priya Sharma"
                className="glass-input w-full p-3 rounded-2xl text-xs sm:text-sm font-semibold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>Emergency Contact Phone (Optional)</span>
                {touched.phone && errors.phone && (
                  <span className="text-[11px] text-red-600 font-semibold">{errors.phone}</span>
                )}
              </label>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  maxLength={10}
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value.replace(/\D/g, ''))}
                  onBlur={() => handleBlur('phone')}
                  placeholder="10-digit Mobile (e.g. 9876543210)"
                  className={`w-full p-3 pl-10 rounded-2xl text-xs sm:text-sm font-semibold transition border ${
                    touched.phone && errors.phone 
                      ? 'border-red-400 bg-red-50/50' 
                      : 'glass-input'
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">Ground Situation Description &amp; Details</label>
              <span className={`text-[11px] font-semibold ${
                formData.description.length > 450 ? 'text-amber-600' : 'text-slate-400'
              }`}>
                {formData.description.length} / 500 characters
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={500}
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Describe current hazards, water levels, road blocks, vulnerable children/elderly present, etc."
              className="glass-input w-full p-3 rounded-2xl text-xs sm:text-sm font-medium resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700">Attach Ground Photographic Evidence (Optional)</label>
            
            {formData.photoPreview ? (
              <div className="relative inline-block border rounded-2xl overflow-hidden shadow-sm">
                <img 
                  src={formData.photoPreview} 
                  alt="Incident Preview" 
                  className="h-28 w-44 object-cover" 
                />
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="absolute top-1.5 right-1.5 bg-red-600 text-white p-1 rounded-lg hover:bg-red-700 shadow-md transition"
                  title="Remove image"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 hover:border-slate-300 rounded-2xl p-4 cursor-pointer bg-slate-50/60 transition group">
                <Camera size={20} className="text-slate-400 group-hover:text-slate-600 transition mb-1" />
                <span className="text-xs font-semibold text-slate-600">Click to upload ground photo</span>
                <span className="text-[10px] text-slate-400">PNG, JPG or WEBP up to 5MB</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handlePhotoUpload} 
                  className="hidden" 
                />
              </label>
            )}
          </div>

          {submitAttempted && !isFormValid && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2.5 animate-shake">
              <AlertCircle size={18} className="text-red-600 shrink-0" />
              <div>
                <p className="font-bold">Please complete the required details:</p>
                <p className="text-[11px] text-red-600 font-medium">
                  {errors.title ? '• Incident Heading / Summary is required' : ''} {errors.location ? '• Location is required' : ''} {errors.phone ? '• 10-digit mobile number format' : ''}
                </p>
              </div>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition"
            >
              Reset Form Fields
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-red-500/25 transition flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Saving report…</span>
                </>
              ) : (
                <>
                  <Send size={15} />
                  <span>Save report in this app</span>
                </>
              )}
            </button>
          </div>

        </form>
      )}

      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-4 border border-slate-200/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>Reports saved in this app</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-bold border border-blue-200/60">
                Redux Toolkit Managed
              </span>
            </h2>
            <p className="text-xs text-slate-500">Reports are local to this browser and are not independently verified.</p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['All', ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                onClick={() => dispatch(setCategoryFilter(cat))}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  filters.category === cat 
                    ? 'bg-slate-900 text-white' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {incidents.length === 0 ? (
            <p className="text-center py-6 text-xs text-slate-400 font-medium">No incidents matching filter.</p>
          ) : (
            incidents.map((incident) => (
              <div 
                key={incident.id}
                className="bg-white/90 border border-slate-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs hover:border-slate-300 transition"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold font-mono text-slate-400">{incident.id}</span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.2 rounded ${
                      incident.severity === 'Critical' 
                        ? 'bg-red-100 text-red-700' 
                        : incident.severity === 'High' 
                          ? 'bg-amber-100 text-amber-700' 
                          : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {incident.severity}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.2 rounded">
                      {incident.category}
                    </span>
                    <span className="text-[10px] text-slate-400">{incident.timestamp}</span>
                  </div>

                  <p className="font-bold text-slate-900 text-sm truncate">{incident.title}</p>
                  <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                    <MapPin size={12} className="text-slate-400 shrink-0" />
                    <span>{incident.location}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => dispatch(upvoteIncident(incident.id))}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 active:scale-95 transition"
                    title="Verify / Upvote Incident"
                  >
                    <ThumbsUp size={12} className="text-blue-600" />
                    <span>{incident.upvotes}</span>
                  </button>

                  <span className={`text-[10px] font-bold px-2.5 py-1.5 rounded-xl ${
                    incident.status === 'RESOLVED' 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                      : incident.status === 'DISPATCHED' 
                        ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {incident.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}



import { searchDirectory } from './hospitalDirectory';

const STORAGE_KEYS = {
  INCIDENTS: 'safer_incidents_db',
  SHELTERS: 'safer_shelters_db',
  HOSPITALS: 'safer_hospitals_db',
  ALERTS: 'safer_alerts_db',
  WORKFLOW_LOGS: 'safer_workflow_logs_db',
  SOS_BEACONS: 'safer_sos_requests'
};

export const NEARBY_RADIUS_KM = 100;
export const NEARBY_RADIUS_METERS = NEARBY_RADIUS_KM * 1000;

const activeRequests = new Map();

function sharedRequest(url, timeout = 12000) {
  if (!activeRequests.has(url)) {
    const request = fetch(url, { signal: AbortSignal.timeout(timeout) }).then(response => {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    }).finally(() => activeRequests.delete(url));
    activeRequests.set(url, request);
  }
  return activeRequests.get(url);
}

const loadStorage = (key, fallback) => {
  try {
    const val = localStorage.getItem(key);
    const records = val && JSON.parse(val);
    return Array.isArray(records) ? records.filter(item => item && typeof item === 'object') : fallback;
  } catch {
    return fallback;
  }
};

const saveStorage = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (err) {
    console.warn(`Failed to persist key: ${key}`, err);
  }
};

class WorkflowAPIService {
  constructor() {
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(eventType, payload) {
    this.listeners.forEach((fn) => {
      try {
        fn(eventType, payload);
      } catch (e) {
        console.error('Subscriber error:', e);
      }
    });
  }

  logAction(actor, action, target, description) {
    const logs = loadStorage(STORAGE_KEYS.WORKFLOW_LOGS, []);
    const newLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      actor,
      action,
      target,
      description
    };
    const updated = [newLog, ...logs].slice(0, 50);
    saveStorage(STORAGE_KEYS.WORKFLOW_LOGS, updated);
    this.notify('LOGS_UPDATED', updated);
    return newLog;
  }

  getLogs() {
    return loadStorage(STORAGE_KEYS.WORKFLOW_LOGS, []).filter((item) => !['LOG-001', 'LOG-002', 'LOG-003'].includes(item.id));
  }

  getIncidents() {
    return loadStorage(STORAGE_KEYS.INCIDENTS, []).filter((item) => !/^INC-90[1-4]$/.test(item.id));
  }

  createIncident(data) {
    const incidents = this.getIncidents();
    const newIncident = {
      id: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
      title: data.title || 'Emergency Incident Report',
      category: data.category || 'Disaster',
      severity: data.severity || 'High',
      location: data.location || 'Reported Location',
      coordinates: data.coordinates || null,
      reportedBy: data.reportedBy || 'Citizen Reporter',
      timestamp: 'Just now',
      status: 'REPORTED',
      affectedPeople: data.affectedPeople || '1-5 persons',
      immediateNeeds: data.immediateNeeds || ['First Aid', 'Evacuation'],
      assignedUnit: 'Triage Queue (Pending Verification)',
      eta: 'Evaluating',
      verified: false,
      workflowStep: 1,
      notes: data.notes || 'Incident registered through citizen portal. Awaiting NDMA verification.'
    };

    const updated = [newIncident, ...incidents];
    saveStorage(STORAGE_KEYS.INCIDENTS, updated);
    this.logAction('Citizen Reporter', 'INCIDENT_SUBMITTED', newIncident.id, `Reported: ${newIncident.title} at ${newIncident.location}`);
    this.notify('INCIDENT_CREATED', newIncident);
    return newIncident;
  }

  advanceIncidentWorkflow(id, targetStatus = null, notes = '') {
    const incidents = this.getIncidents();
    const steps = ['REPORTED', 'VERIFIED', 'DISPATCHED', 'ON_SITE', 'RESOLVED'];

    const index = incidents.findIndex((i) => i.id === id);
    if (index === -1) return null;

    const item = incidents[index];
    let nextStatus = targetStatus;

    if (!nextStatus) {
      const currentIdx = steps.indexOf(item.status);
      if (currentIdx < steps.length - 1) {
        nextStatus = steps[currentIdx + 1];
      } else {
        nextStatus = steps[steps.length - 1];
      }
    }

    const stepNumber = steps.indexOf(nextStatus) + 1;
    let assigned = item.assignedUnit;
    let eta = item.eta;

    if (nextStatus === 'VERIFIED') {
      assigned = 'Assigned to NDRF Sector Alpha Control';
      eta = 'Dispatching in 5m';
    } else if (nextStatus === 'DISPATCHED') {
      assigned = 'NDRF Unit 04 & Ambulance 108 en route';
      eta = '6 mins';
    } else if (nextStatus === 'ON_SITE') {
      assigned = 'NDRF Unit 04 & Ambulance 108';
      eta = 'Active On Scene';
    } else if (nextStatus === 'RESOLVED') {
      assigned = 'Operation Successfully Concluded';
      eta = 'Closed';
    }

    const updatedItem = {
      ...item,
      status: nextStatus,
      workflowStep: stepNumber,
      verified: true,
      assignedUnit: assigned,
      eta,
      notes: notes || `Workflow progressed to ${nextStatus} by Authority Command.`
    };

    incidents[index] = updatedItem;
    saveStorage(STORAGE_KEYS.INCIDENTS, incidents);

    this.logAction('Authority Console', 'WORKFLOW_ADVANCE', id, `Incident status progressed to ${nextStatus}.`);
    this.notify('INCIDENT_UPDATED', updatedItem);
    return updatedItem;
  }

  getShelters() {
    return loadStorage(STORAGE_KEYS.SHELTERS, []).filter((item) => !/^SHL-10[1-4]$/.test(item.id));
  }

  updateShelterOccupancy(id, delta) {
    const shelters = this.getShelters();
    const idx = shelters.findIndex((s) => s.id === id);
    if (idx === -1) return null;

    const item = shelters[idx];
    const newOccupancy = Math.max(0, Math.min(item.totalCapacity, item.currentOccupancy + delta));
    const isFull = newOccupancy >= item.totalCapacity;
    const isNear = newOccupancy >= item.totalCapacity * 0.85;

    const updatedItem = {
      ...item,
      currentOccupancy: newOccupancy,
      status: isFull ? 'AT_CAPACITY' : isNear ? 'NEAR_CAPACITY' : 'OPEN'
    };

    shelters[idx] = updatedItem;
    saveStorage(STORAGE_KEYS.SHELTERS, shelters);
    this.logAction('Shelter Manager', 'CAPACITY_UPDATE', id, `Occupancy adjusted to ${newOccupancy}/${item.totalCapacity} (${updatedItem.status})`);
    this.notify('SHELTER_UPDATED', updatedItem);
    return updatedItem;
  }

  getHospitals() {
    return loadStorage(STORAGE_KEYS.HOSPITALS, []).filter((item) => !/^HSP-0[1-4]$/.test(item.id));
  }

  requestAmbulance(hospitalId, patientNote = 'Disaster injury response') {
    const hospitals = this.getHospitals();
    const idx = hospitals.findIndex((h) => h.id === hospitalId);
    if (idx === -1) return null;

    const h = hospitals[idx];
    if (h.ambulancesReady <= 0) {
      return { success: false, message: 'All ambulances from this facility are currently deployed.' };
    }

    hospitals[idx] = {
      ...h,
      ambulancesReady: h.ambulancesReady - 1
    };

    saveStorage(STORAGE_KEYS.HOSPITALS, hospitals);
    this.logAction('Emergency Dispatch 108', 'AMBULANCE_DISPATCH', hospitalId, `Ambulance deployed from ${h.name} for: ${patientNote}`);
    this.notify('HOSPITAL_UPDATED', hospitals[idx]);
    return {
      success: true,
      message: `Ambulance dispatched from ${h.name}. ETA 8-12 minutes.`,
      hospital: hospitals[idx]
    };
  }

  getAlerts() {
    return loadStorage(STORAGE_KEYS.ALERTS, []).filter((item) => !/^ALT-10[1-3]$/.test(item.id));
  }

  broadcastAlert(data) {
    const alerts = this.getAlerts();
    const newAlert = {
      id: `ALT-${Math.floor(100 + Math.random() * 900)}`,
      title: data.title || 'Official Emergency Advisory',
      category: data.category || 'Disaster',
      severity: data.severity || 'RED',
      issuedBy: data.issuedBy || 'National Disaster Response Authority',
      time: 'Just now',
      scope: data.scope || 'All Affected Districts',
      description: data.description || 'Emergency advisory issued. Immediate caution recommended.',
      actionsRequired: data.actionsRequired || ['Tune in to local radio/news', 'Avoid unnecessary travel'],
      audioSiren: data.audioSiren || false
    };

    const updated = [newAlert, ...alerts];
    saveStorage(STORAGE_KEYS.ALERTS, updated);
    this.logAction('NDMA Command', 'BROADCAST_ALERT', newAlert.id, `Alert Broadcast: [${newAlert.severity}] ${newAlert.title}`);
    this.notify('ALERT_BROADCAST', newAlert);
    return newAlert;
  }

  async fetchLiveUSGSTelemetry() {
    try {
      const res = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson', { signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw new Error('USGS HTTP ' + res.status);
      const data = await res.json();
      const features = (data.features || []).slice(0, 10).map((f) => ({
        id: f.id,
        magnitude: f.properties.mag,
        place: f.properties.place,
        time: new Date(f.properties.time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        coordinates: {
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
          depth: f.geometry.coordinates[2]
        },
        alertLevel: f.properties.mag >= 5.0 ? 'High' : f.properties.mag >= 4.0 ? 'Medium' : 'Low',
        url: f.properties.url
      }));
      return { success: true, count: data.metadata.count, features };
    } catch (err) {
      console.warn('USGS feed unavailable:', err.message);
      return { success: false, error: err.message, features: [] };
    }
  }

  async fetchNearbyEarthquakes(lat, lng, radiusKm = 30) {
    try {
      const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const params = new URLSearchParams({ format: 'geojson', latitude: lat, longitude: lng, maxradiuskm: radiusKm, starttime: since, minmagnitude: 1 });
      const res = await fetch(`https://earthquake.usgs.gov/fdsnws/event/1/query?${params}`, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw new Error(`USGS HTTP ${res.status}`);
      const data = await res.json();
      return { success: true, count: data.metadata?.count || 0, features: (data.features || []).map((feature) => ({
        id: feature.id,
        magnitude: feature.properties.mag,
        place: feature.properties.place,
        time: feature.properties.time,
        url: feature.properties.url,
      })) };
    } catch (error) {
      return { success: false, error: error.message, count: null, features: [] };
    }
  }

  async fetchNearbyPlaces(kind, lat, lng, radiusM = NEARBY_RADIUS_METERS) {
    const resource = kind === 'hospital' ? 'hospitals' : 'shelters';
    try {
      const params = new URLSearchParams({ lat, lng, radius: radiusM });
      const result = await sharedRequest('/api/' + resource + '/nearby?' + params, kind === 'hospital' ? 10000 : 6500);
      if (!result.success || !Array.isArray(result.places)) throw new Error('Missing listings');
      return result;
    } catch (error) {
      // Static hosts and failed serverless routes can still serve the directory.
      if (Number.isFinite(lat) && Number.isFinite(lng) &&
          Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && radiusM > 0 && radiusM <= NEARBY_RADIUS_METERS) {
        try {
          const directory = await sharedRequest('/' + resource + '.json', kind === 'hospital' ? 20000 : 3000);
          return searchDirectory(directory, lat, lng, radiusM);
        } catch {
          return { success: false, places: [], error: 'Directory unavailable' };
        }
      }
      return { success: false, places: [], error: error.message };
    }
  }

  async fetchRealWeather(lat, lng) {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,wind_speed_10m,weather_code&hourly=temperature_2m,precipitation_probability,precipitation&forecast_hours=24&timezone=auto`;
      const data = await sharedRequest(url);
      if (!Number.isFinite(data.current?.temperature_2m)) throw new Error('Current temperature unavailable');
      const hourly = data.hourly;
      const complete = values => values?.length === 24 && values.every(Number.isFinite);
      const forecastRain = complete(hourly?.precipitation)
        ? Math.round(hourly.precipitation.reduce((sum, mm) => sum + mm, 0) * 10) / 10 : '—';
      const maxRainChance = complete(hourly?.precipitation_probability)
        ? Math.max(...hourly.precipitation_probability) : '—';
      const rainNow = data.current.rain ?? data.current.precipitation ?? '—';
      return {
        success: true,
        source: 'Open-Meteo',
        temp: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        humidity: `${data.current.relative_humidity_2m}%`,
        wind: `${Math.round(data.current.wind_speed_10m)} km/h`,
        rain: `${rainNow} mm`,
        weatherCode: data.current.weather_code,
        precipitationProbability: maxRainChance,
        forecastRain,
        hourlyForecast: (data.hourly?.time || []).map((time, index) => ({
          time,
          temperature: data.hourly.temperature_2m?.[index] ?? null,
          precipitationProbability: data.hourly.precipitation_probability?.[index] ?? null,
          precipitation: data.hourly.precipitation?.[index] ?? null,
        })),
      };
    } catch (err) {
      return {
        success: false,
        source: 'Live forecast unavailable',
        error: err.message,
        hourlyForecast: [],
      };
    }
  }

  getWorkflowStats() {
    const incidents = this.getIncidents();
    const shelters = this.getShelters();
    const hospitals = this.getHospitals();
    const alerts = this.getAlerts();

    const activeIncidents = incidents.filter((i) => i.status !== 'RESOLVED').length;
    const resolvedIncidents = incidents.filter((i) => i.status === 'RESOLVED').length;
    const totalShelterCapacity = shelters.reduce((acc, s) => acc + s.totalCapacity, 0);
    const currentShelterOccupancy = shelters.reduce((acc, s) => acc + s.currentOccupancy, 0);
    const availableBeds = totalShelterCapacity - currentShelterOccupancy;
    const totalICUBeds = hospitals.reduce((acc, h) => acc + h.icuBedsAvailable, 0);
    const totalAmbulances = hospitals.reduce((acc, h) => acc + h.ambulancesReady, 0);

    return {
      activeIncidents,
      resolvedIncidents,
      totalIncidents: incidents.length,
      activeAlertsCount: alerts.length,
      totalShelters: shelters.length,
      availableBeds,
      totalShelterCapacity,
      currentShelterOccupancy,
      totalICUBeds,
      totalAmbulances
    };
  }

  resetWorkflowToDefaults() {
    saveStorage(STORAGE_KEYS.INCIDENTS, []);
    saveStorage(STORAGE_KEYS.SHELTERS, []);
    saveStorage(STORAGE_KEYS.HOSPITALS, []);
    saveStorage(STORAGE_KEYS.ALERTS, []);
    saveStorage(STORAGE_KEYS.WORKFLOW_LOGS, []);
    this.notify('WORKFLOW_RESET', {});
    this.logAction('System Administrator', 'DATABASE_RESET', 'All Collections', 'Restored pristine test telemetry and workflow state.');
  }
}

export const workflowApi = new WorkflowAPIService();
export default workflowApi;

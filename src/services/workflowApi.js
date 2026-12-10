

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

const INITIAL_INCIDENTS = [
  {
    id: 'INC-901',
    title: 'Severe Inundation & Road Blockage',
    category: 'Flood',
    severity: 'High',
    location: 'Sector 17 & 22 Subways, Chandigarh',
    coordinates: { lat: 30.7333, lng: 76.7794 },
    reportedBy: 'Citizen Patrol (Ananya Sharma)',
    timestamp: '15 mins ago',
    status: 'DISPATCHED', 
    affectedPeople: '~250 commuters',
    immediateNeeds: ['Rescue Boats', 'Dewatering Pumps', 'Traffic Diversion'],
    assignedUnit: 'NDRF Unit 07 (Mohali Base)',
    eta: '8 mins',
    verified: true,
    workflowStep: 3,
    notes: 'NDRF water rescue unit mobilized with 2 inflatable motorized boats.'
  },
  {
    id: 'INC-902',
    title: 'High-Voltage Power Pole Collapse',
    category: 'Storm',
    severity: 'Critical',
    location: 'Panchkula Sector 4 Crossing, HR',
    coordinates: { lat: 30.6942, lng: 76.8606 },
    reportedBy: 'Emergency Helpline 112',
    timestamp: '32 mins ago',
    status: 'ON_SITE',
    affectedPeople: 'Local residents & vehicles',
    immediateNeeds: ['Power Grid Shutdown', 'Fire Crew', 'Cordon'],
    assignedUnit: 'State Disaster Fire Squad 02',
    eta: 'On Scene',
    verified: true,
    workflowStep: 4,
    notes: 'Power grid isolated. Fire tender cooling transformer spill.'
  },
  {
    id: 'INC-903',
    title: 'Minor Landslide on Highway Bypass',
    category: 'Landslide',
    severity: 'Moderate',
    location: 'Kalka-Shimla Expressway Km 14',
    coordinates: { lat: 30.8350, lng: 76.9380 },
    reportedBy: 'Highway Traffic Police',
    timestamp: '1 hour ago',
    status: 'VERIFIED',
    affectedPeople: 'Interstate transport',
    immediateNeeds: ['Earthmover Bulldozers', 'Warning Beacons'],
    assignedUnit: 'NHAI Heavy Machinery Crew',
    eta: '14 mins',
    verified: true,
    workflowStep: 2,
    notes: 'Debris cleared from lane 1. Lane 2 under clearance.'
  },
  {
    id: 'INC-904',
    title: 'Urban Waterlogging Near Lowland Slum',
    category: 'Flood',
    severity: 'Moderate',
    location: 'Dhanas Colony, Chandigarh',
    coordinates: { lat: 30.7650, lng: 76.7550 },
    reportedBy: 'Civil Defense Volunteer',
    timestamp: '2 hours ago',
    status: 'RESOLVED',
    affectedPeople: '120 households',
    immediateNeeds: ['Relief Food Packets', 'Drinking Water Sachets'],
    assignedUnit: 'Municipal Relief Wing A',
    eta: 'Completed',
    verified: true,
    workflowStep: 5,
    notes: 'Evacuated 42 residents to Sector 18 Community Shelter.'
  }
];

const INITIAL_SHELTERS = [
  {
    id: 'SHL-101',
    name: 'Sector 17 Community Haven & Relief Center',
    type: 'Govt Community Hall',
    location: 'Sector 17-C, Chandigarh',
    distance: '0.8 km',
    coordinates: { lat: 30.7380, lng: 76.7820 },
    totalCapacity: 350,
    currentOccupancy: 210,
    supplies: {
      food: 'Abundant (3 Days)',
      water: 'Potable RO Active',
      medicalDesk: true,
      powerBackup: true,
      blankets: 280
    },
    inCharge: 'Col. Rajesh Verma (Retd.)',
    contact: '+91 98765-43210',
    status: 'OPEN' 
  },
  {
    id: 'SHL-102',
    name: 'Post-Graduate Govt College Multi-Purpose Shelter',
    type: 'College Complex & Gymnasium',
    location: 'Sector 11, Chandigarh',
    distance: '2.1 km',
    coordinates: { lat: 30.7550, lng: 76.7720 },
    totalCapacity: 500,
    currentOccupancy: 485,
    supplies: {
      food: 'Adequate',
      water: 'Potable RO Active',
      medicalDesk: true,
      powerBackup: true,
      blankets: 450
    },
    inCharge: 'Dr. Sunita Rao',
    contact: '+91 98765-43211',
    status: 'NEAR_CAPACITY'
  },
  {
    id: 'SHL-103',
    name: 'Panchkula Sports Complex Evacuation Center',
    type: 'Indoor Stadium',
    location: 'Sector 3, Panchkula',
    distance: '5.4 km',
    coordinates: { lat: 30.7020, lng: 76.8520 },
    totalCapacity: 800,
    currentOccupancy: 310,
    supplies: {
      food: 'Abundant (5 Days)',
      water: 'High Capacity Tanker',
      medicalDesk: true,
      powerBackup: true,
      blankets: 720
    },
    inCharge: 'Capt. Harpreet Singh',
    contact: '+91 98765-43212',
    status: 'OPEN'
  },
  {
    id: 'SHL-104',
    name: 'Mohali Phase 7 Relief Shelter',
    type: 'Civic Auditorium',
    location: 'Phase 7, SAS Nagar Mohali',
    distance: '4.8 km',
    coordinates: { lat: 30.7110, lng: 76.7150 },
    totalCapacity: 400,
    currentOccupancy: 140,
    supplies: {
      food: 'Abundant',
      water: 'Active RO',
      medicalDesk: false,
      powerBackup: true,
      blankets: 320
    },
    inCharge: 'Jaswinder Kaur',
    contact: '+91 98765-43213',
    status: 'OPEN'
  }
];

const INITIAL_HOSPITALS = [
  {
    id: 'HSP-01',
    name: 'PGIMER Trauma Center & Emergency Ward',
    type: 'Apex Government Institute',
    location: 'Madhya Marg, Sector 12, Chandigarh',
    distance: '1.9 km',
    coordinates: { lat: 30.7653, lng: 76.7745 },
    helpline: '+91 172-2746018',
    icuBedsTotal: 120,
    icuBedsAvailable: 18,
    ventilatorsAvailable: 9,
    bloodBankStatus: 'Optimal (All Types Available)',
    traumaLevel: 'Level 1 Trauma Apex',
    burnUnit: true,
    ambulancesReady: 6
  },
  {
    id: 'HSP-02',
    name: 'Govt Multi Speciality Hospital (GMSH-16)',
    type: 'District Civil Hospital',
    location: 'Sector 16, Chandigarh',
    distance: '1.2 km',
    coordinates: { lat: 30.7480, lng: 76.7850 },
    helpline: '+91 172-2766000',
    icuBedsTotal: 65,
    icuBedsAvailable: 8,
    ventilatorsAvailable: 4,
    bloodBankStatus: 'Critical O+ & AB-',
    traumaLevel: 'Level 2 Trauma Care',
    burnUnit: true,
    ambulancesReady: 4
  },
  {
    id: 'HSP-03',
    name: 'Govt Medical College & Hospital (GMCH-32)',
    type: 'Medical College & Hospital',
    location: 'Sector 32, Chandigarh',
    distance: '3.6 km',
    coordinates: { lat: 30.7100, lng: 76.7750 },
    helpline: '+91 172-2665253',
    icuBedsTotal: 90,
    icuBedsAvailable: 14,
    ventilatorsAvailable: 7,
    bloodBankStatus: 'Optimal',
    traumaLevel: 'Level 1 Trauma Care',
    burnUnit: true,
    ambulancesReady: 5
  },
  {
    id: 'HSP-04',
    name: 'Fortis Hospital Mohali Emergency & Cardiac',
    type: 'Super Speciality Hospital',
    location: 'Sector 62, Phase 8, Mohali',
    distance: '6.2 km',
    coordinates: { lat: 30.7010, lng: 76.7280 },
    helpline: '+91 172-4692222',
    icuBedsTotal: 85,
    icuBedsAvailable: 22,
    ventilatorsAvailable: 12,
    bloodBankStatus: 'Optimal',
    traumaLevel: 'Level 1 Trauma',
    burnUnit: false,
    ambulancesReady: 8
  }
];

const INITIAL_ALERTS = [
  {
    id: 'ALT-101',
    title: 'IMD Red Alert: Flash Floods & Torrential Downpours',
    category: 'Flood',
    severity: 'RED',
    issuedBy: 'India Meteorological Dept & SDMA',
    time: '8 mins ago',
    scope: 'Chandigarh, Mohali, Panchkula Tri-City Zone',
    description: 'Catchment river drainage crossing danger threshold. Underpasses and low lying streets at risk of 2-3 ft inundation.',
    actionsRequired: ['Stay indoors above ground floor', 'Do not drive through submerged underpasses', 'Keep 72-hour emergency pack ready'],
    audioSiren: true
  },
  {
    id: 'ALT-102',
    title: 'Orange Advisory: High Velocity Gale Winds (65-80 km/h)',
    category: 'Storm',
    severity: 'ORANGE',
    issuedBy: 'Disaster Management Authority',
    time: '35 mins ago',
    scope: 'Northern Plains & Shivalik Foothills',
    description: 'Gusty squalls likely to cause falling tree limbs and tin roofing dislodgement. Minor power disruptions expected.',
    actionsRequired: ['Park vehicles away from mature trees', 'Secure loose outdoor fixtures', 'Charge emergency power banks'],
    audioSiren: false
  },
  {
    id: 'ALT-103',
    title: 'Yellow Alert: Himalayan Expressway Traffic Diversion',
    category: 'Traffic',
    severity: 'YELLOW',
    issuedBy: 'Highway Traffic Command',
    time: '1 hour ago',
    scope: 'Kalka-Pinjore Bypass Section',
    description: 'Single lane traffic regulation due to precautionary boulder net installation and drainage clearing.',
    actionsRequired: ['Maintain lane discipline', 'Follow instructions of highway marshals'],
    audioSiren: false
  }
];

const INITIAL_LOGS = [
  {
    id: 'LOG-001',
    timestamp: new Date(Date.now() - 3600000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    actor: 'NDRF Central Command',
    action: 'DISPATCH_TEAM',
    target: 'INC-901',
    description: 'Dispatched Unit 07 with 2 inflatable boats and rescue paramedics.'
  },
  {
    id: 'LOG-002',
    timestamp: new Date(Date.now() - 2400000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    actor: 'IMD Telemetry Sensor',
    action: 'WEATHER_SYNC',
    target: 'Tri-City Sensor Grid',
    description: 'Rainfall intensity sensor logged 45mm/hr in catchment catchment.'
  },
  {
    id: 'LOG-003',
    timestamp: new Date(Date.now() - 900000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    actor: 'District Magistrate Office',
    action: 'ALERT_BROADCAST',
    target: 'Civic sirens & Mobile Pushes',
    description: 'Issued IMD Red Alert for low-lying urban sectors.'
  }
];

const loadStorage = (key, fallback) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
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
    this.initDatabase();
  }

  initDatabase() {
    if (!localStorage.getItem(STORAGE_KEYS.INCIDENTS)) {
      saveStorage(STORAGE_KEYS.INCIDENTS, INITIAL_INCIDENTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SHELTERS)) {
      saveStorage(STORAGE_KEYS.SHELTERS, INITIAL_SHELTERS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.HOSPITALS)) {
      saveStorage(STORAGE_KEYS.HOSPITALS, INITIAL_HOSPITALS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ALERTS)) {
      saveStorage(STORAGE_KEYS.ALERTS, INITIAL_ALERTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.WORKFLOW_LOGS)) {
      saveStorage(STORAGE_KEYS.WORKFLOW_LOGS, INITIAL_LOGS);
    }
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
    const logs = loadStorage(STORAGE_KEYS.WORKFLOW_LOGS, INITIAL_LOGS);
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
    return loadStorage(STORAGE_KEYS.WORKFLOW_LOGS, INITIAL_LOGS).filter((item) => !['LOG-001', 'LOG-002', 'LOG-003'].includes(item.id));
  }

  getIncidents() {
    return loadStorage(STORAGE_KEYS.INCIDENTS, INITIAL_INCIDENTS).filter((item) => !/^INC-90[1-4]$/.test(item.id));
  }

  createIncident(data) {
    const incidents = this.getIncidents();
    const newIncident = {
      id: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
      title: data.title || 'Emergency Incident Report',
      category: data.category || 'Disaster',
      severity: data.severity || 'High',
      location: data.location || 'Reported Location',
      coordinates: data.coordinates || { lat: 30.7333, lng: 76.7794 },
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
    return loadStorage(STORAGE_KEYS.SHELTERS, INITIAL_SHELTERS).filter((item) => !/^SHL-10[1-4]$/.test(item.id));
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
    return loadStorage(STORAGE_KEYS.HOSPITALS, INITIAL_HOSPITALS).filter((item) => !/^HSP-0[1-4]$/.test(item.id));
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
    return loadStorage(STORAGE_KEYS.ALERTS, INITIAL_ALERTS).filter((item) => !/^ALT-10[1-3]$/.test(item.id));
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
      const res = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson');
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
      const res = await fetch(`https://earthquake.usgs.gov/fdsnws/event/1/query?${params}`);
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
    if (kind === 'shelter') {
      try {
        const params = new URLSearchParams({ lat: String(lat), lng: String(lng), radius: String(Math.min(radiusM, NEARBY_RADIUS_METERS)) });
        const response = await fetch(`/api/shelters/nearby?${params}`, { signal: AbortSignal.timeout(60000) });
        const result = await response.json();
        if (!response.ok || typeof result.success !== 'boolean' || !Array.isArray(result.places)) {
          throw new Error(result.error || 'Local shelter API returned invalid data.');
        }
        return result;
      } catch (error) {
        return { success: false, places: [], error: error.message || 'Local shelter API is unavailable.', source: 'Local shelter API' };
      }
    }

    const selector = kind === 'hospital'
      ? 'nwr(around:R, LAT, LNG)["amenity"~"hospital|clinic"];nwr(around:R, LAT, LNG)["healthcare"~"hospital|clinic"];'
      : 'nwr(around:R, LAT, LNG)["amenity"="shelter"];nwr(around:R, LAT, LNG)["emergency"="shelter"];nwr(around:R, LAT, LNG)["social_facility"~"shelter|homeless_shelter"];nwr(around:R, LAT, LNG)["amenity"="community_centre"];';
    const query = `[out:json][timeout:25];(${selector.replaceAll('R', String(radiusM)).replaceAll('LAT', String(lat)).replaceAll('LNG', String(lng))});out center tags;`;
    try {
      let data = null;
      let lastError = null;
      for (const endpoint of ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter']) {
        try {
          // Match the client timeout to Overpass' own 25-second query limit.
          const response = await fetch(`${endpoint}?data=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(28000) });
          if (!response.ok) throw new Error(`OpenStreetMap query failed (${response.status})`);
          const body = await response.text();
          if (!body.trimStart().startsWith('{')) throw new Error('OpenStreetMap returned a non-data response');
          data = JSON.parse(body);
          if (!Array.isArray(data.elements)) throw new Error('OpenStreetMap returned an invalid result');
          break;
        } catch (error) { lastError = error; }
      }
      // Photon supplements Overpass because its indexed POIs can cover facilities
      // omitted from a successful but incomplete Overpass result.
      const terms = kind === 'hospital' ? ['hospital', 'clinic'] : ['shelter', 'community centre'];
      const responses = await Promise.allSettled(terms.map(async (term) => {
          const params = new URLSearchParams({ q: term, lat: String(lat), lon: String(lng), zoom: '8', limit: '50', lang: 'en' });
          const response = await fetch(`https://photon.komoot.io/api/?${params}`, { signal: AbortSignal.timeout(10000) });
          if (!response.ok) throw new Error(`Nearby map search failed (${response.status})`);
          const result = await response.json();
          if (!Array.isArray(result.features)) throw new Error('Nearby map data is unavailable');
          return result.features;
      }));
      const photonFeatures = responses.flatMap((result) => result.status === 'fulfilled' ? result.value : []);
      if (!data && !photonFeatures.length) throw lastError || new Error('Nearby map data is unavailable');
      const photonElements = photonFeatures.map((feature, index) => {
            const props = feature.properties || {};
            const [lon, latValue] = feature.geometry?.coordinates || [];
            const kindValue = props.osm_value || props.type || (kind === 'hospital' ? 'medical facility' : 'shelter');
            return {
              type: ({ N: 'node', W: 'way', R: 'relation' })[props.osm_type] || 'photon',
              id: props.osm_id || `${index}-${lon}-${latValue}`,
              center: { lat: latValue, lon },
              tags: {
                name: props.name || props.street || (kind === 'hospital' ? 'Medical facility' : 'Shelter or relief venue'),
                amenity: kindValue, healthcare: props.osm_key === 'healthcare' ? kindValue : undefined,
                'addr:street': props.street, 'addr:suburb': props.district || props.locality || props.city,
                phone: props.phone,
              },
            };
      });
      data = { ...(data || {}), elements: [...(data?.elements || []), ...photonElements] };
      const toRad = (value) => value * Math.PI / 180;
      const distance = (a, b) => {
        const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
        const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
        return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
      };
      const places = [...new Map((data.elements || []).map((item) => [`${item.type}-${item.id}`, item])).values()].map((item) => {
        const tags = item.tags || {};
        const point = item.center || item;
        return {
          id: `${item.type}-${item.id}`,
          name: tags.name || tags['name:en'] || (kind === 'hospital' ? 'Unnamed medical facility' : 'Unnamed shelter'),
          type: tags.amenity || tags.healthcare || tags.social_facility || tags.emergency || (kind === 'hospital' ? 'medical facility' : 'shelter'),
          lat: point.lat,
          lng: point.lon,
          phone: tags.phone || tags['contact:phone'] || '',
          address: [tags['addr:street'], tags['addr:suburb'] || tags['addr:city']].filter(Boolean).join(', '),
          distanceKm: distance({ lat, lng }, { lat: point.lat, lng: point.lon }),
          osmUrl: item.type === 'photon' ? '' : `https://www.openstreetmap.org/${item.type}/${item.id}`,
        };
      }).filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lng) && place.distanceKm <= radiusM / 1000)
        .sort((a, b) => a.distanceKm - b.distanceKm);
      return { success: true, places, source: 'OpenStreetMap contributors', updatedAt: data.osm3s?.timestamp_osm_base || null };
    } catch (error) {
      return { success: false, places: [], error: 'Map data service is temporarily unavailable. Please refresh in a moment.', source: 'OpenStreetMap contributors' };
    }
  }

  async fetchRealWeather(lat = 30.7333, lng = 76.7794) {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,wind_speed_10m,weather_code&hourly=temperature_2m,precipitation_probability,precipitation&forecast_hours=24&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Open-Meteo HTTP ' + res.status);
      const data = await res.json();
      const forecastRain = (data.hourly?.precipitation || []).reduce((sum, value) => sum + (Number(value) || 0), 0);
      const maxRainChance = Math.max(0, ...(data.hourly?.precipitation_probability || []).map(Number));
      const rainNow = Number(data.current.rain || data.current.precipitation || 0);
      const windSpeed = Number(data.current.wind_speed_10m || 0);
      const temperature = Number(data.current.temperature_2m || 0);
      const riskScore = Math.min(100, Math.round(Math.max(
        10,
        maxRainChance * 0.55 + Math.min(forecastRain, 100) * 0.35 + Math.max(0, windSpeed - 20) * 0.8 + Math.max(0, temperature - 35) * 1.5,
        rainNow >= 7.6 ? 72 : 0
      )));
      return {
        success: true,
        source: 'Open-Meteo Real-Time Telemetry API',
        temp: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        humidity: `${data.current.relative_humidity_2m}%`,
        wind: `${Math.round(data.current.wind_speed_10m)} km/h`,
        rain: `${rainNow} mm`,
        weatherCode: data.current.weather_code,
        precipitationProbability: maxRainChance,
        forecastRain: Math.round(forecastRain * 10) / 10,
        hourlyForecast: (data.hourly?.time || []).map((time, index) => ({
          time,
          temperature: data.hourly.temperature_2m?.[index] ?? null,
          precipitationProbability: data.hourly.precipitation_probability?.[index] ?? null,
          precipitation: data.hourly.precipitation?.[index] ?? null,
        })),
        riskScore,
        riskLevel: riskScore >= 70 ? 'HIGH' : riskScore >= 40 ? 'MODERATE' : 'LOW',
        riskBasis: 'Live weather conditions and next 24-hour forecast'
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

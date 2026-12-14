import { createSlice } from '@reduxjs/toolkit';

export const INCIDENTS_STORAGE_KEY = 'safer_incidents_db';

const loadPersistedIncidents = () => {
  try {
    const raw = localStorage.getItem(INCIDENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item === 'object' && !/^INC-90[1-4]$/.test(item.id));
  } catch {
    return [];
  }
};

const savePersistedIncidents = (items) => {
  try {
    localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn('Failed to persist incidents:', err);
  }
};

const incidentsSlice = createSlice({
  name: 'incidents',
  initialState: {
    items: loadPersistedIncidents(),
    filterCategory: 'All',
    searchQuery: '',
    statusFilter: 'All',
    sortBy: 'newest',
  },
  reducers: {
    syncIncidentsFromStorage: (state) => {
      state.items = loadPersistedIncidents();
    },
    addIncident: (state, action) => {
      const payload = action.payload || {};
      const exists = payload.id && state.items.some((inc) => inc.id === payload.id);
      if (exists) return;

      const newIncident = {
        id: payload.id || `INC-2026-${String(state.items.length + 84).padStart(3, '0')}`,
        status: payload.status || 'SUBMITTED',
        upvotes: payload.upvotes ?? 1,
        reachingCount: payload.reachingCount ?? 0,
        updates: Array.isArray(payload.updates) ? payload.updates : [],
        timestamp: payload.timestamp || 'Just now',
        createdAt: payload.createdAt || new Date().toISOString(),
        assignedUnit: payload.assignedUnit || 'NDRF Central Triage Queue',
        ...payload,
      };
      state.items.unshift(newIncident);
      savePersistedIncidents(state.items);
    },
    upvoteIncident: (state, action) => {
      const item = state.items.find((inc) => inc.id === action.payload);
      if (item) {
        item.upvotes = (item.upvotes || 0) + 1;
        savePersistedIncidents(state.items);
      }
    },
    incrementReaching: (state, action) => {
      const item = state.items.find((inc) => inc.id === action.payload);
      if (item) {
        item.reachingCount = (item.reachingCount || 0) + 1;
        savePersistedIncidents(state.items);
      }
    },
    addIncidentUpdate: (state, action) => {
      const { id, update } = action.payload;
      const item = state.items.find((inc) => inc.id === id);
      if (item && update) {
        item.updates = [...(item.updates || []), update];
        savePersistedIncidents(state.items);
      }
    },
    updateIncidentStatus: (state, action) => {
      const { id, status, assignedUnit } = action.payload;
      const item = state.items.find((inc) => inc.id === id);
      if (item) {
        item.status = status;
        if (assignedUnit) item.assignedUnit = assignedUnit;
        savePersistedIncidents(state.items);
      }
    },
    deleteIncident: (state, action) => {
      state.items = state.items.filter((inc) => inc.id !== action.payload);
      savePersistedIncidents(state.items);
    },
    setCategoryFilter: (state, action) => {
      state.filterCategory = action.payload;
    },
    setStatusFilter: (state, action) => {
      state.statusFilter = action.payload;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
  },
});

export const {
  syncIncidentsFromStorage,
  addIncident,
  upvoteIncident,
  incrementReaching,
  addIncidentUpdate,
  updateIncidentStatus,
  deleteIncident,
  setCategoryFilter,
  setStatusFilter,
  setSearchQuery,
  setSortBy,
} = incidentsSlice.actions;

export const selectAllIncidents = (state) => state.incidents.items;
export const selectIncidentsFilters = (state) => ({
  category: state.incidents.filterCategory,
  status: state.incidents.statusFilter,
  search: state.incidents.searchQuery,
  sortBy: state.incidents.sortBy,
});

export const selectFilteredIncidents = (state) => {
  const { items, filterCategory, statusFilter, searchQuery, sortBy } = state.incidents;

  return items
    .filter((inc) => {
      const matchesCategory = filterCategory === 'All' || inc.category === filterCategory;
      const matchesStatus = statusFilter === 'All' || inc.status === statusFilter;
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        (inc.title || '').toLowerCase().includes(query) ||
        (inc.location || '').toLowerCase().includes(query) ||
        (inc.category || '').toLowerCase().includes(query) ||
        (inc.id || '').toLowerCase().includes(query);
      return matchesCategory && matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'upvotes') return (b.upvotes || 0) - (a.upvotes || 0);
      if (sortBy === 'urgency') {
        const rank = { Critical: 3, High: 2, Moderate: 1 };
        return (rank[b.severity] || 0) - (rank[a.severity] || 0);
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
};

export const selectIncidentStats = (state) => {
  const items = state.incidents.items;
  return {
    total: items.length,
    critical: items.filter((i) => i.severity === 'Critical').length,
    active: items.filter((i) => i.status !== 'RESOLVED').length,
    resolved: items.filter((i) => i.status === 'RESOLVED').length,
  };
};

export default incidentsSlice.reducer;

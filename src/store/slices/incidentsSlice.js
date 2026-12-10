import { createSlice } from '@reduxjs/toolkit';

const initialIncidents = [];

const incidentsSlice = createSlice({
  name: 'incidents',
  initialState: {
    items: initialIncidents,
    filterCategory: 'All',
    searchQuery: '',
    statusFilter: 'All',
    sortBy: 'newest', 
  },
  reducers: {
    addIncident: (state, action) => {
      const newIncident = {
        id: `INC-2026-${String(state.items.length + 84).padStart(3, '0')}`,
        status: 'SUBMITTED',
        upvotes: 1,
        timestamp: 'Just now',
        createdAt: new Date().toISOString(),
        assignedUnit: 'NDRF Central Triage Queue',
        ...action.payload,
      };
      state.items.unshift(newIncident);
    },
    upvoteIncident: (state, action) => {
      const item = state.items.find((inc) => inc.id === action.payload);
      if (item) {
        item.upvotes += 1;
      }
    },
    updateIncidentStatus: (state, action) => {
      const { id, status, assignedUnit } = action.payload;
      const item = state.items.find((inc) => inc.id === id);
      if (item) {
        item.status = status;
        if (assignedUnit) item.assignedUnit = assignedUnit;
      }
    },
    deleteIncident: (state, action) => {
      state.items = state.items.filter((inc) => inc.id !== action.payload);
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
  addIncident,
  upvoteIncident,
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
      const matchesSearch = !query || 
        inc.title.toLowerCase().includes(query) || 
        inc.location.toLowerCase().includes(query) ||
        inc.category.toLowerCase().includes(query) ||
        inc.id.toLowerCase().includes(query);
      return matchesCategory && matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'upvotes') return b.upvotes - a.upvotes;
      if (sortBy === 'urgency') {
        const rank = { Critical: 3, High: 2, Moderate: 1 };
        return (rank[b.severity] || 0) - (rank[a.severity] || 0);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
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

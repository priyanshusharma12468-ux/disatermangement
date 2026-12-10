import { createSlice } from '@reduxjs/toolkit';

const initialSupplies = [
  { id: 'SUP-01', item: 'Packaged Drinking Water (20L Cans)', total: 500, allocated: 380, unit: 'Cans', location: 'Hub Sector 22' },
  { id: 'SUP-02', item: 'MRE Ready-to-Eat Food Packets', total: 1200, allocated: 950, unit: 'Meals', location: 'Central Godown' },
  { id: 'SUP-03', item: 'First Aid Trauma Packs', total: 300, allocated: 195, unit: 'Kits', location: 'GMSH 16 Relief Post' },
  { id: 'SUP-04', item: 'Inflatable Life Rafts & Vests', total: 60, allocated: 48, unit: 'Units', location: 'Sukhna Lake NDRF Dock' },
  { id: 'SUP-05', item: 'High-Output Dewatering Pumps (5HP)', total: 25, allocated: 19, unit: 'Pumps', location: 'Engineering Depot' },
];

const reliefSlice = createSlice({
  name: 'relief',
  initialState: {
    supplies: initialSupplies,
    requests: [],
  },
  reducers: {
    requestSupply: (state, action) => {
      state.requests.unshift({
        id: `REQ-${Date.now().toString().slice(-4)}`,
        status: 'PENDING',
        requestedAt: new Date().toLocaleTimeString(),
        ...action.payload,
      });
    },
    allocateSupply: (state, action) => {
      const { supplyId, quantity } = action.payload;
      const supply = state.supplies.find((s) => s.id === supplyId);
      if (supply && supply.allocated + quantity <= supply.total) {
        supply.allocated += quantity;
      }
    },
    restockSupply: (state, action) => {
      const { supplyId, quantity } = action.payload;
      const supply = state.supplies.find((s) => s.id === supplyId);
      if (supply) {
        supply.total += quantity;
      }
    },
  },
});

export const { requestSupply, allocateSupply, restockSupply } = reliefSlice.actions;
export const selectAllSupplies = (state) => state.relief.supplies;
export const selectSupplyRequests = (state) => state.relief.requests;

export default reliefSlice.reducer;

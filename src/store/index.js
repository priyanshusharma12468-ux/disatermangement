import { configureStore } from '@reduxjs/toolkit';
import incidentsReducer from './slices/incidentsSlice';
import reliefReducer from './slices/reliefSlice';

export const store = configureStore({
  reducer: {
    incidents: incidentsReducer,
    relief: reliefReducer,
  },
  devTools: import.meta.env.DEV,
});

export default store;

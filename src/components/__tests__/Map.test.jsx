import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import DisasterMap from '../map/DisasterMap';

vi.mock('react-leaflet', async () => {
  const ReactModule = await import('react');
  return {
    MapContainer: ({ children }) => ReactModule.createElement('div', { 'data-testid': 'map-container' }, children),
    TileLayer: () => null,
    Marker: ({ children }) => ReactModule.createElement('div', { 'data-testid': 'map-marker' }, children),
    Popup: ({ children }) => ReactModule.createElement('div', null, children),
    useMap: () => ({ flyTo: vi.fn() }),
    useMapEvents: () => null,
  };
});

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ selectedPlace: null, setSelectedPlace: vi.fn() }),
}));

vi.mock('../../services/workflowApi', () => ({
  default: {
    getIncidents: () => [{ id: 'incident-1', coordinates: { lat: 28.6, lng: 77.2 }, title: 'Test incident', status: 'OPEN', location: 'Delhi' }],
    getShelters: () => [],
    getHospitals: () => [],
    subscribe: () => () => {},
    fetchNearbyPlaces: async () => ({ success: true, places: [] }),
  },
  NEARBY_RADIUS_KM: 100,
  NEARBY_RADIUS_METERS: 100000,
}));

describe('Live map', () => {
  it('renders the map container', () => {
    render(<DisasterMap userCoords={{ lat: 28.6, lng: 77.2 }} geoStatus="success" onUseMyLocation={vi.fn()} />);
    expect(screen.getByTestId('map-container')).toBeInTheDocument();
  });

  it('shows location markers on the map', () => {
    render(<DisasterMap userCoords={{ lat: 28.6, lng: 77.2 }} geoStatus="success" onUseMyLocation={vi.fn()} />);
    expect(screen.getAllByTestId('map-marker').length).toBeGreaterThan(1);
  });

  it('uses the detected GPS location as the map center', () => {
    render(<DisasterMap userCoords={{ lat: 28.6, lng: 77.2 }} geoStatus="success" onUseMyLocation={vi.fn()} />);
    expect(screen.getByText('Your live location')).toBeInTheDocument();
  });
});

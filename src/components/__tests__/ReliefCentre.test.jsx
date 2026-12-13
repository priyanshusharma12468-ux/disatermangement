import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SheltersPage from '../shelters/SheltersPage';

const { fetchNearbyPlaces } = vi.hoisted(() => ({ fetchNearbyPlaces: vi.fn() }));
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ userCoords: { lat: 28.6, lng: 77.2 }, geoStatus: 'success', requestUserLocation: vi.fn(), selectedPlace: null, setSelectedPlace: vi.fn() }),
}));
vi.mock('../../services/workflowApi', () => ({ default: { fetchNearbyPlaces }, NEARBY_RADIUS_KM: 100, NEARBY_RADIUS_METERS: 100000 }));

describe('Relief centres', () => {
  it('displays returned relief centre cards', async () => {
    fetchNearbyPlaces.mockResolvedValue({ success: true, places: [{ id: 's1', name: 'North Relief Centre', type: 'shelter', address: 'Riverside Road', distanceKm: 4.2, lat: 28.61, lng: 77.21 }] });
    render(<SheltersPage />);
    expect(await screen.findByRole('heading', { name: 'North Relief Centre' })).toBeInTheDocument();
  });

  it('shows centre details when the details button is clicked', async () => {
    fetchNearbyPlaces.mockResolvedValue({ success: true, places: [{ id: 's2', name: 'Central Relief Centre', type: 'shelter', address: 'Market Street', distanceKm: 2.5, lat: 28.61, lng: 77.21 }] });
    render(<SheltersPage />);
    expect(await screen.findByText('Market Street')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'View details' }));
    expect(screen.getByText(/current open status not verified/i)).toBeInTheDocument();
    expect(screen.getByText('2.5 km away')).toBeInTheDocument();
  });

  it('shows an empty-state message when there are no centres', async () => {
    fetchNearbyPlaces.mockResolvedValue({ success: true, places: [] });
    render(<SheltersPage />);
    expect(await screen.findByText('No mapped places found nearby')).toBeInTheDocument();
  });
});

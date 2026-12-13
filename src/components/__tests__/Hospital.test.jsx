import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import HospitalsPage from '../hospitals/HospitalsPage';

const { fetchNearbyPlaces } = vi.hoisted(() => ({ fetchNearbyPlaces: vi.fn() }));
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ userCoords: { lat: 28.6, lng: 77.2 }, geoStatus: 'success', requestUserLocation: vi.fn(), selectedPlace: null, setSelectedPlace: vi.fn() }),
}));
vi.mock('../../services/workflowApi', () => ({ default: { fetchNearbyPlaces }, NEARBY_RADIUS_KM: 100, NEARBY_RADIUS_METERS: 100000 }));

describe('Nearby hospitals', () => {
  it('shows hospital cards with their listed details', async () => {
    fetchNearbyPlaces.mockResolvedValue({ success: true, places: [{ id: 'h1', name: 'City General Hospital', type: 'hospital', address: 'Central Avenue', distanceKm: 3.1, lat: 28.61, lng: 77.21 }] });
    render(<HospitalsPage />);
    expect(await screen.findByRole('heading', { name: 'City General Hospital' })).toBeInTheDocument();
    expect(screen.getByText('Central Avenue')).toBeInTheDocument();
    expect(screen.getByText('3.1 km away')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'View details' }));
    expect(screen.getByText('Bed availability not provided by map data')).toBeInTheDocument();
  });
});

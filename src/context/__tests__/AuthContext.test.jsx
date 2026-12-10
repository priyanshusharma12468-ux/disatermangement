import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from '../AuthContext';

function LocationProbe() {
  const { geoStatus, userCoords } = useAuth();
  return <p>{geoStatus === 'success' ? `Location detected: ${userCoords.lat}, ${userCoords.lng}` : 'Waiting for location'}</p>;
}

describe('GPS location detection', () => {
  it('stores the coordinates returned by the browser', () => {
    const getCurrentPosition = vi.fn((onSuccess) => onSuccess({ coords: { latitude: 28.6139, longitude: 77.209 } }));
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    });

    render(<AuthProvider><LocationProbe /></AuthProvider>);

    expect(getCurrentPosition).toHaveBeenCalledOnce();
    expect(screen.getByText('Location detected: 28.6139, 77.209')).toBeInTheDocument();
  });
});


import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Dashboard from '../../components/dashboard/Dashboard';

// Create fake functions
const { requestUserLocation, setSelectedPlace } = vi.hoisted(() => ({
  requestUserLocation: vi.fn(),
  setSelectedPlace: vi.fn()
}));

// Fake AuthContext
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    selectedPlace: {
      name: 'Test Location',
      coords: { lat: 30, lng: 76 }
    },
    setSelectedPlace,
    requestUserLocation
  })
}));

// Fake API responses
vi.mock('../../services/workflowApi', () => ({
  default: {
    getWorkflowStats: () => ({
      activeIncidents: 0,
      activeAlertsCount: 0
    }),
    getAlerts: () => [],
    subscribe: () => () => {},
    fetchRealWeather: async () => ({ success: false }),
    fetchNearbyPlaces: async () => ({
      success: true,
      places: []
    })
  },
  NEARBY_RADIUS_METERS: 100000
}));

describe('Dashboard Tests', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Test 1: Check heading
  it('should show the main heading', () => {
    render(
      <Dashboard
        onNavigate={() => {}}
        onOpenSOS={() => {}}
        geoStatus="idle"
      />
    );

    expect(
      screen.getByRole('heading', {
        name: /stay informed.*stay safe/i
      })
    ).toBeInTheDocument();
  });

  // Test 2: Check Open Live Map button
  it('should open the map when Open Live Map is clicked', () => {
    const navigate = vi.fn();

    render(
      <Dashboard
        onNavigate={navigate}
        onOpenSOS={() => {}}
        geoStatus="idle"
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /open live map/i })
    );

    expect(navigate).toHaveBeenCalledWith('map');
  });

  it('opens the SOS flow when Emergency SOS is clicked', () => {
    const openSOS = vi.fn();
    render(<Dashboard onNavigate={vi.fn()} onOpenSOS={openSOS} geoStatus="idle" />);

    fireEvent.click(screen.getByRole('button', { name: /emergency sos/i }));
    expect(openSOS).toHaveBeenCalledOnce();
  });

  // Test 3: Check GPS location request
  it('should request location when Use my location is clicked', () => {
    render(
      <Dashboard
        onNavigate={() => {}}
        onOpenSOS={() => {}}
        geoStatus="idle"
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /use my location/i })
    );

    expect(requestUserLocation).toHaveBeenCalled();
  });

});

import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem('safer_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [userCoords, setUserCoords] = useState({ lat: 30.7333, lng: 76.7794 }); 
  const [geoStatus, setGeoStatus] = useState('idle');
  const [selectedPlace, setSelectedPlace] = useState(null);

  const isAuthority = false;

  useEffect(() => {
    requestUserLocation();
  }, []);

  const requestUserLocation = () => {
    if (navigator.geolocation) {
      setGeoStatus('locating');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setGeoStatus('success');
        },
        () => {
          setGeoStatus('error');
          setUserCoords({ lat: 30.7333, lng: 76.7794 });
        },
        { timeout: 8000 }
      );
    }
  };

  const loginUser = (credentials) => {
    const user = {
      name: credentials.name || credentials.email?.split('@')[0] || 'Civic Responder',
      email: credentials.email || 'citizen@safer.gov.in',
      phone: credentials.phone || '9876543210',
      role: credentials.role || 'citizen',
      city: credentials.city || 'Chandigarh',
      joinedAt: new Date().toLocaleDateString(),
    };
    setCurrentUser(user);
    localStorage.setItem('safer_user', JSON.stringify(user));

    return { success: true, user };
  };

  const registerUser = (data) => {
    const newUser = {
      name: data.name,
      email: data.email || `${data.phone}@safer.gov.in`,
      phone: data.phone,
      city: data.city || 'Chandigarh',
      isVolunteer: !!data.isVolunteer,
      role: data.role || 'citizen',
      joinedAt: new Date().toLocaleDateString(),
    };
    setCurrentUser(newUser);
    localStorage.setItem('safer_user', JSON.stringify(newUser));
    return { success: true, user: newUser };
  };

  const logoutUser = () => {
    setCurrentUser(null);
    localStorage.removeItem('safer_user');
  };

  const value = {
    currentUser,
    loginUser,
    registerUser,
    logoutUser,
    isAuthority: false,
    userCoords,
    setUserCoords,
    geoStatus,
    requestUserLocation,
    selectedPlace,
    setSelectedPlace,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

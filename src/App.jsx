import React from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';

import AppLayout from './components/layout/AppLayout';
import RequireAuth from './components/layout/RequireAuth';
import NotFoundPage from './components/layout/NotFoundPage';

import Dashboard from './components/dashboard/Dashboard';
import DisasterMap from './components/map/DisasterMap';
import AlertsPage from './components/alerts/AlertsPage';
import SheltersPage from './components/shelters/SheltersPage';
import HospitalsPage from './components/hospitals/HospitalsPage';
import ContactsPage from './components/contacts/ContactsPage';
import ReportIncidentPage from './components/report/ReportIncidentPage';
import SafetyGuidesPage from './components/resources/SafetyGuidesPage';
import AboutPage from './components/about/AboutPage';
import EmergencySOSView from './components/sos/EmergencySOSView';
import AuthPage from './components/auth/AuthPage';
import IncidentDetailPage from './components/incidents/IncidentDetailPage';

import RiskScorePage from './components/risk/RiskScorePage';
import ActivityPage from './components/activity/ActivityPage';

import { useAuth } from './context/AuthContext';

export default function App() {
  const navigate = useNavigate();
  const { currentUser, userCoords, geoStatus, requestUserLocation } = useAuth();

  const onNavigate = (tab) => {
    const routes = {
      home: '/',
      map: '/map',
      contacts: '/services/contacts',
      hospitals: '/services/hospitals',
      shelters: '/services/shelters',
      resources: '/services/resources',
      alerts: '/operations/alerts',
      report: '/operations/report',
      'risk-score': '/risk-score',
      activity: '/activity',
      about: '/about',
      sos: '/sos',
    };

    const targetPath = routes[tab] || `/${tab}`;

    if (!currentUser && tab !== 'home' && tab !== 'about') {
      navigate('/login', { state: { from: { pathname: targetPath } } });
      return;
    }

    navigate(targetPath);
  };

  const handleOpenSOS = () => {
    if (!currentUser) {
      navigate('/login', { state: { from: { pathname: '/sos' } } });
      return;
    }
    navigate('/sos');
  };

  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        
        <Route index element={<Dashboard onNavigate={onNavigate} onOpenSOS={handleOpenSOS} userCoords={userCoords} geoStatus={geoStatus} onUseMyLocation={requestUserLocation} />} />

        <Route path="map" element={<RequireAuth><DisasterMap userCoords={userCoords} geoStatus={geoStatus} onUseMyLocation={requestUserLocation} /></RequireAuth>} />
        <Route path="risk-score" element={<RequireAuth><RiskScorePage userCoords={userCoords} geoStatus={geoStatus} onUseMyLocation={requestUserLocation} /></RequireAuth>} />

        <Route path="services">
          <Route path="contacts" element={<RequireAuth><ContactsPage /></RequireAuth>} />
          <Route path="hospitals" element={<RequireAuth><HospitalsPage onNavigate={onNavigate} /></RequireAuth>} />
          <Route path="shelters" element={<RequireAuth><SheltersPage onNavigate={onNavigate} /></RequireAuth>} />
          <Route path="resources" element={<RequireAuth><SafetyGuidesPage /></RequireAuth>} />
        </Route>

        <Route path="operations">
          <Route path="alerts" element={<RequireAuth><AlertsPage onNavigate={onNavigate} /></RequireAuth>} />
          <Route path="report" element={<RequireAuth><ReportIncidentPage /></RequireAuth>} />
        </Route>

        <Route path="activity" element={<RequireAuth><ActivityPage onNavigate={onNavigate} onOpenSOS={handleOpenSOS} /></RequireAuth>} />
        <Route path="sos" element={<RequireAuth><EmergencySOSView /></RequireAuth>} />
        <Route path="incidents/:id" element={<IncidentDetailPage />} />

        <Route path="about" element={<AboutPage onNavigate={onNavigate} />} />
        <Route path="login" element={<AuthPage />} />
        <Route path="auth" element={<AuthPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

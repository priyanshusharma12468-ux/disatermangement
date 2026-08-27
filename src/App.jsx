import React, { useState } from 'react';
import Header from './components/layout/Header';
import BottomNav from './components/layout/BottomNav';
import Dashboard from './components/dashboard/Dashboard';
import EmergencySOSView from './components/sos/EmergencySOSView';
import DisasterMap from './components/map/DisasterMap';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  const [userCoords, setUserCoords] = useState(null);

  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserCoords(coords);
        },
        () => {
          alert("Using default location: Sector 17, Chandigarh, India");
          setUserCoords({ lat: 30.7333, lng: 76.7794 });
        }
      );
    } else {
      setUserCoords({ lat: 30.7333, lng: 76.7794 });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between selection:bg-red-500/10 selection:text-red-600 pb-16 md:pb-0">
      <div>
        <Header
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenSOS={() => setActiveTab('sos')}
          onOpenAuth={() => {}}
          unreadNotifCount={0}
          onOpenNotifications={() => {}}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeTab === 'home' && (
            <div className="animate-fade-up">
              <Dashboard
                onNavigate={setActiveTab}
                onOpenSOS={() => setActiveTab('sos')}
                userCoords={userCoords}
                onUseMyLocation={handleUseMyLocation}
              />
            </div>
          )}

          {activeTab === 'map' && (
            <div className="animate-fade-up">
              <DisasterMap
                userCoords={userCoords}
                onUseMyLocation={handleUseMyLocation}
              />
            </div>
          )}

          {activeTab === 'sos' && (
            <div className="animate-fade-up">
              <EmergencySOSView />
            </div>
          )}

        </main>
      </div>

      <footer className="text-center py-6 text-xs text-slate-400 border-t border-slate-200/80 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <p className="font-bold text-slate-600">
            🛡️ SAFER — Disaster Management & Emergency Response Platform
          </p>
          <p className="font-medium text-slate-400">
            Civic-Tech Emergency System &nbsp;·&nbsp; Emergency Hotline: <strong className="text-red-600 font-bold">112</strong>
          </p>
        </div>
      </footer>

      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenSOS={() => setActiveTab('sos')}
      />
    </div>
  );
}

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Map, Flame, Siren, Radio, PhoneCall } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertsContext';

export default function BottomNav() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { openSOS } = useAlerts();

  const handleSOSClick = () => {
    if (!currentUser) {
      navigate('/login', { state: { from: { pathname: '/sos' } } });
      return;
    }
    openSOS();
  };

  const items = [
    { to: '/', label: 'Home', icon: Home, end: true, activeColor: 'text-red-600' },
    { to: '/map', label: 'Map', icon: Map, activeColor: 'text-emerald-600' },
    { isSOS: true, label: 'SOS', icon: Siren },
    { to: '/operations/alerts', label: 'Alerts', icon: Flame, activeColor: 'text-amber-600' },
    { to: '/services/contacts', label: 'Helpline', icon: PhoneCall, activeColor: 'text-blue-600' },
  ];

  return (
    <nav 
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-2 py-1 flex items-center justify-around shadow-2xl backdrop-blur-2xl border-t bg-white/95 border-slate-200 text-slate-800"
    >
      {items.map((item, idx) => {
        const Icon = item.icon;
        
        if (item.isSOS) {
          return (
            <button
              key="sos-action"
              onClick={handleSOSClick}
              className="flex flex-col items-center justify-center -mt-5 group"
              aria-label="Trigger SOS emergency"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-red-600 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-red-600/40 ring-4 ring-white group-active:scale-95 transition">
                <Siren size={20} className="animate-pulse" />
              </div>
              <span className="text-[10px] font-bold text-red-600 mt-0.5">SOS</span>
            </button>
          );
        }

        return (
          <NavLink
            key={item.to || idx}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${
              isActive 
                ? `${item.activeColor} font-bold`
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? item.activeColor : ''} />
                <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

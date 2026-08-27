import React from 'react';
import { Home, Map, PhoneCall, Siren, Building2 } from 'lucide-react';

export default function BottomNav({ activeTab, onTabChange, onOpenSOS }) {
  const items = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'map', label: 'Live Map', icon: Map },
    { id: 'sos', label: 'SOS', icon: Siren, isSOS: true },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-lg">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        
        if (item.isSOS) {
          return (
            <button
              key={item.id}
              onClick={onOpenSOS}
              className="flex flex-col items-center justify-center -mt-5"
            >
              <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/40 ring-4 ring-white animate-pulse">
                <Siren size={22} />
              </div>
              <span className="text-[10px] font-bold text-red-600 mt-0.5">SOS</span>
            </button>
          );
        }

        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition ${
              isActive ? 'text-red-600 font-bold' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Icon size={18} />
            <span className="text-[10px] font-semibold mt-0.5">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

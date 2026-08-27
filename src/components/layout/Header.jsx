import React, { useState, useRef, useEffect } from 'react';
import { 
  HeartHandshake, 
  Bell, 
  Menu, 
  X, 
  Siren, 
  User, 
  ChevronDown,
  MapPin,
  Building2,
  PhoneCall,
  Flame,
  Activity,
  Shield,
  Layers,
  FileText,
  Radio,
  BookOpen,
  UserCheck,
  Info,
  Map,
  Sparkles,
  Phone
} from 'lucide-react';

export default function Header({ 
  activeTab, 
  onTabChange, 
  onOpenSOS, 
  onOpenAuth, 
  unreadNotifCount = 0, 
  onOpenNotifications 
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [opsDropdownOpen, setOpsDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);

  const headerRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setServicesDropdownOpen(false);
        setOpsDropdownOpen(false);
        setMoreDropdownOpen(false);
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectTab = (tabId) => {
    onTabChange(tabId);
    setServicesDropdownOpen(false);
    setOpsDropdownOpen(false);
    setMoreDropdownOpen(false);
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const isServicesActive = false;
  const isOpsActive = false;
  const isMoreActive = false;

  return (
    <header ref={headerRef} className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          <div 
            onClick={() => handleSelectTab('home')}
            className="flex items-center gap-3 cursor-pointer group select-none shrink-0"
          >
            <div className="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-600 via-red-500 to-rose-500 text-white shadow-md shadow-red-500/25 group-hover:scale-105 group-hover:shadow-red-500/40 transition-all duration-300">
              <HeartHandshake size={22} className="fill-white/20 stroke-white stroke-2" />
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border-2 border-white"></span>
              </span>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-xl font-black tracking-tight text-slate-900 flex items-center gap-1.5">
                SAFER
                <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded-md bg-red-100 text-red-700 tracking-wider">INDIA</span>
              </span>
              <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                Disaster & Emergency Network
              </span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60 shadow-inner">
            
            <button
              onClick={() => handleSelectTab('home')}
              className={`px-4 py-2 text-xs font-extrabold rounded-xl transition-all duration-200 ${
                activeTab === 'home'
                  ? 'bg-white text-slate-900 shadow-sm shadow-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              Home
            </button>

            <button
              onClick={() => handleSelectTab('map')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-xl transition-all duration-200 ${
                activeTab === 'map'
                  ? 'bg-white text-blue-600 shadow-sm shadow-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Map size={14} className={activeTab === 'map' ? 'text-blue-600' : 'text-slate-400'} />
              <span>Live Map</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </button>

            <div className="relative">
              <button
                onClick={() => {
                  setServicesDropdownOpen(!servicesDropdownOpen);
                  setOpsDropdownOpen(false);
                  setMoreDropdownOpen(false);
                  setProfileDropdownOpen(false);
                }}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-xl transition-all duration-200 ${
                  isServicesActive
                    ? 'bg-white text-red-600 shadow-sm shadow-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <span>Emergency Services</span>
                <ChevronDown size={13} className={`transition-transform duration-200 ${servicesDropdownOpen ? 'rotate-180 text-red-600' : 'text-slate-400'}`} />
              </button>

              {servicesDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-3xl shadow-2xl border border-slate-100 p-2 space-y-1 z-50 animate-slide-up backdrop-blur-2xl">
                  <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Citizen Response & Helplines
                  </div>

                  <button
                    onClick={() => handleSelectTab('contacts')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs text-left transition-all ${
                      activeTab === 'contacts' ? 'bg-red-50 text-red-600 font-black' : 'text-slate-700 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                      <PhoneCall size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Govt & Emergency Contacts</p>
                      <p className="text-[10px] text-slate-400">24/7 Helplines & Official Emails</p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSelectTab('hospitals')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs text-left transition-all ${
                      activeTab === 'hospitals' ? 'bg-blue-50 text-blue-600 font-black' : 'text-slate-700 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Building2 size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Nearby Hospitals & Trauma</p>
                      <p className="text-[10px] text-slate-400">ICU Beds & Ambulance Tracker</p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSelectTab('shelters')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs text-left transition-all ${
                      activeTab === 'shelters' ? 'bg-emerald-50 text-emerald-600 font-black' : 'text-slate-700 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                      <MapPin size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Relief Shelters & Haven</p>
                      <p className="text-[10px] text-slate-400">Food, Water & Bed Availability</p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSelectTab('resources')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs text-left transition-all ${
                      activeTab === 'resources' ? 'bg-purple-50 text-purple-600 font-black' : 'text-slate-700 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                      <BookOpen size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Safety Guides & Survival</p>
                      <p className="text-[10px] text-slate-400">Flood, Fire & First Aid Kits</p>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  setOpsDropdownOpen(!opsDropdownOpen);
                  setServicesDropdownOpen(false);
                  setMoreDropdownOpen(false);
                  setProfileDropdownOpen(false);
                }}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-xl transition-all duration-200 ${
                  isOpsActive
                    ? 'bg-white text-amber-600 shadow-sm shadow-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <span>Live Operations</span>
                <ChevronDown size={13} className={`transition-transform duration-200 ${opsDropdownOpen ? 'rotate-180 text-amber-600' : 'text-slate-400'}`} />
              </button>

              {opsDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-3xl shadow-2xl border border-slate-100 p-2 space-y-1 z-50 animate-slide-up backdrop-blur-2xl">
                  <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Real-Time Telemetry & Operations
                  </div>

                  <button
                    onClick={() => handleSelectTab('alerts')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs text-left transition-all ${
                      activeTab === 'alerts' ? 'bg-amber-50 text-amber-600 font-black' : 'text-slate-700 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                      <Flame size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Disaster Feed & Alerts</p>
                      <p className="text-[10px] text-slate-400">Real-Time Hazard & Flood Feed</p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSelectTab('report')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs text-left transition-all ${
                      activeTab === 'report' ? 'bg-red-50 text-red-600 font-black' : 'text-slate-700 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                      <FileText size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Report New Incident</p>
                      <p className="text-[10px] text-slate-400">Citizen Emergency Dispatch</p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSelectTab('risk-score')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs text-left transition-all ${
                      activeTab === 'risk-score' ? 'bg-teal-50 text-teal-600 font-black' : 'text-slate-700 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                      <Activity size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Location Risk Score</p>
                      <p className="text-[10px] text-slate-400">City Hazard Vulnerability Index</p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSelectTab('command')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs text-left transition-all ${
                      activeTab === 'command' ? 'bg-slate-900 text-white font-black' : 'text-slate-700 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-slate-900 text-white border border-slate-700 flex items-center justify-center shrink-0">
                      <Radio size={16} className="text-red-400" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 flex items-center gap-1.5">
                        <span>Command Center</span>
                        <span className="text-[9px] bg-red-100 text-red-700 font-black px-1.5 py-0.5 rounded-md">🔒 Authority</span>
                      </p>
                      <p className="text-[10px] text-slate-400">NDRF & Official Agency Console</p>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  setMoreDropdownOpen(!moreDropdownOpen);
                  setServicesDropdownOpen(false);
                  setOpsDropdownOpen(false);
                  setProfileDropdownOpen(false);
                }}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-xl transition-all duration-200 ${
                  isMoreActive
                    ? 'bg-white text-slate-900 shadow-sm shadow-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <span>More</span>
                <ChevronDown size={13} className={`transition-transform duration-200 ${moreDropdownOpen ? 'rotate-180 text-slate-900' : 'text-slate-400'}`} />
              </button>

              {moreDropdownOpen && (
                <div className="absolute top-full right-0 mt-2 w-60 bg-white rounded-3xl shadow-2xl border border-slate-100 p-2 space-y-1 z-50 animate-slide-up backdrop-blur-2xl">
                  <button
                    onClick={() => handleSelectTab('activity')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs text-left transition-all ${
                      activeTab === 'activity' ? 'bg-blue-50 text-blue-600 font-black' : 'text-slate-700 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    <UserCheck size={16} className="text-blue-600 shrink-0" />
                    <span>My Activity & Reports</span>
                  </button>

                  <button
                    onClick={() => handleSelectTab('about')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs text-left transition-all ${
                      activeTab === 'about' ? 'bg-slate-100 text-slate-900 font-black' : 'text-slate-700 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    <Info size={16} className="text-slate-600 shrink-0" />
                    <span>About SAFER Platform</span>
                  </button>
                </div>
              )}
            </div>

          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            
            <a 
              href="tel:112"
              className="hidden sm:flex items-center gap-2 text-xs font-black text-red-600 bg-red-50 hover:bg-red-100 px-3.5 py-2.5 rounded-2xl border border-red-200/80 transition-all hover:scale-105 active:scale-95 shadow-xs"
              title="Call National Emergency 112"
            >
              <div className="w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center">
                <Phone size={11} className="animate-pulse" />
              </div>
              <span>112</span>
            </a>

            <button
              onClick={onOpenSOS}
              className="group relative flex items-center gap-2 bg-gradient-to-r from-red-600 via-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-black text-xs px-4 py-2.5 rounded-2xl shadow-lg shadow-red-500/25 active:scale-95 transition-all duration-200"
            >
              <Siren size={16} className="animate-bounce" />
              <span>Get Help</span>
            </button>

            <button 
              onClick={onOpenNotifications}
              className="relative p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-2xl transition-all"
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unreadNotifCount > 0 && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-600 rounded-full ring-2 ring-white animate-pulse" />
              )}
            </button>

            <div className="relative">
              <button
                onClick={() => {
                  setProfileDropdownOpen(!profileDropdownOpen);
                  setServicesDropdownOpen(false);
                  setOpsDropdownOpen(false);
                  setMoreDropdownOpen(false);
                }}
                className="flex items-center gap-1.5 p-1.5 rounded-2xl border border-slate-200/80 hover:border-slate-300 bg-slate-50 hover:bg-white transition-all shadow-xs"
                title="Account / Login"
              >
                <div className="w-7 h-7 rounded-xl bg-slate-900 text-white flex items-center justify-center text-xs font-black shadow-xs">
                  <User size={14} />
                </div>
                <ChevronDown size={12} className={`text-slate-400 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileDropdownOpen && (
                <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-3xl shadow-2xl border border-slate-100 p-2 space-y-1 z-50 animate-slide-up backdrop-blur-2xl">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="text-xs font-black text-slate-900">SAFER Identity</p>
                    <p className="text-[10px] text-slate-400 font-medium">Citizen / NDRF Official</p>
                  </div>
                  <button
                    onClick={() => {
                      onOpenAuth();
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition"
                  >
                    <User size={14} className="text-blue-600" />
                    <span>Sign In / Switch Role</span>
                  </button>
                  <button
                    onClick={() => {
                      handleSelectTab('activity');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition"
                  >
                    <Activity size={14} className="text-emerald-600" />
                    <span>My Activity & Log</span>
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-2xl text-slate-600 hover:bg-slate-100 transition"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-white/95 backdrop-blur-xl border-t border-slate-200 px-4 py-4 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto animate-slide-up">
          
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleSelectTab('home')}
              className={`p-3 rounded-2xl text-xs font-black flex items-center gap-2 transition ${
                activeTab === 'home' ? 'bg-red-50 text-red-600 shadow-xs' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>🏠 Home</span>
            </button>
            <button
              onClick={() => handleSelectTab('map')}
              className={`p-3 rounded-2xl text-xs font-black flex items-center gap-2 transition ${
                activeTab === 'map' ? 'bg-blue-50 text-blue-600 shadow-xs' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>🗺️ Interactive Map</span>
            </button>
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-1">
              Emergency Services
            </p>
            <button
              onClick={() => handleSelectTab('contacts')}
              className={`w-full text-left px-3.5 py-2.5 text-xs font-bold rounded-2xl flex items-center gap-2.5 transition ${
                activeTab === 'contacts' ? 'bg-red-50 text-red-600' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <PhoneCall size={15} className="text-red-600" />
              <span>Govt & Emergency Contacts</span>
            </button>
            <button
              onClick={() => handleSelectTab('hospitals')}
              className={`w-full text-left px-3.5 py-2.5 text-xs font-bold rounded-2xl flex items-center gap-2.5 transition ${
                activeTab === 'hospitals' ? 'bg-blue-50 text-blue-600' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Building2 size={15} className="text-blue-600" />
              <span>Hospitals & ICU Beds</span>
            </button>
            <button
              onClick={() => handleSelectTab('shelters')}
              className={`w-full text-left px-3.5 py-2.5 text-xs font-bold rounded-2xl flex items-center gap-2.5 transition ${
                activeTab === 'shelters' ? 'bg-emerald-50 text-emerald-600' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <MapPin size={15} className="text-emerald-600" />
              <span>Relief Shelters</span>
            </button>
            <button
              onClick={() => handleSelectTab('resources')}
              className={`w-full text-left px-3.5 py-2.5 text-xs font-bold rounded-2xl flex items-center gap-2.5 transition ${
                activeTab === 'resources' ? 'bg-purple-50 text-purple-600' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <BookOpen size={15} className="text-purple-600" />
              <span>Safety & Survival Guides</span>
            </button>
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-1">
              Operations & Alerts
            </p>
            <button
              onClick={() => handleSelectTab('alerts')}
              className={`w-full text-left px-3.5 py-2.5 text-xs font-bold rounded-2xl flex items-center gap-2.5 transition ${
                activeTab === 'alerts' ? 'bg-amber-50 text-amber-600' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Flame size={15} className="text-amber-500" />
              <span>Live Disaster Alerts</span>
            </button>
            <button
              onClick={() => handleSelectTab('report')}
              className={`w-full text-left px-3.5 py-2.5 text-xs font-bold rounded-2xl flex items-center gap-2.5 transition ${
                activeTab === 'report' ? 'bg-red-50 text-red-600' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FileText size={15} className="text-red-500" />
              <span>Report Incident</span>
            </button>
            <button
              onClick={() => handleSelectTab('risk-score')}
              className={`w-full text-left px-3.5 py-2.5 text-xs font-bold rounded-2xl flex items-center gap-2.5 transition ${
                activeTab === 'risk-score' ? 'bg-teal-50 text-teal-600' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Activity size={15} className="text-teal-600" />
              <span>Risk Score Index</span>
            </button>
            <button
              onClick={() => handleSelectTab('command')}
              className={`w-full text-left px-3.5 py-2.5 text-xs font-bold rounded-2xl flex items-center gap-2.5 transition ${
                activeTab === 'command' ? 'bg-slate-900 text-white font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Radio size={15} className="text-red-400" />
              <span>Agency Command Center</span>
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => handleSelectTab('activity')}
              className="text-xs font-bold text-slate-600 hover:text-slate-900"
            >
              My Activity
            </button>
            <button
              onClick={() => handleSelectTab('about')}
              className="text-xs font-bold text-slate-600 hover:text-slate-900"
            >
              About SAFER
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

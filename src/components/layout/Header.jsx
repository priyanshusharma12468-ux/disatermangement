import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  HeartHandshake, 
  Bell, 
  Menu, 
  X, 
  Siren, 
  User, 
  ChevronDown, 
  Building2, 
  PhoneCall, 
  Flame, 
  Activity, 
  FileText, 
  Radio, 
  BookOpen, 
  UserCheck, 
  Info, 
  MapPin, 
  Map, 
  Phone, 
  ShieldCheck, 
  Shield, 
  Lock 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertsContext';

const SERVICES_LINKS = [
  { path: '/services/contacts', icon: PhoneCall, label: 'Govt & Emergency Contacts', desc: '24/7 Helplines & Official Desks' },
  { path: '/services/hospitals', icon: Building2, label: 'Nearby Hospitals & ICU', desc: 'Bed Vacancies & Telemetry' },
  { path: '/services/shelters', icon: MapPin, label: 'Relief Havens & Shelters', desc: 'Food, Water & Bed Vacancies' },
  { path: '/services/resources', icon: BookOpen, label: 'Safety & Survival Guides', desc: 'Flood, Fire & First Aid Kits' },
];

export default function Header() {
  const { isAuthority, currentUser, logoutUser } = useAuth();
  const { alerts, openSOS } = useAlerts();
  const navigate = useNavigate();
  const location = useLocation();

  const [activeMenu, setActiveMenu] = useState(null); 
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setActiveMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeMenus = () => {
    setActiveMenu(null);
    setMobileOpen(false);
  };

  const toggleMenu = (name) => {
    setActiveMenu((prev) => (prev === name ? null : name));
  };

  const isServices = location.pathname.startsWith('/services');
  const isOps = location.pathname.startsWith('/operations');
  const isMore = ['/activity', '/about'].includes(location.pathname);

  const headerBg = isAuthority
    ? 'bg-slate-950/95 border-b border-slate-800 text-white shadow-sm'
    : 'bg-white/95 border-b border-slate-200/80 text-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)]';

  const getNavItemClass = (section, isActive) => {
    const base = 'px-3.5 py-1.5 text-xs rounded-full transition-all duration-200 whitespace-nowrap font-medium';
    if (!isActive) {
      return `${base} ${
        isAuthority
          ? 'text-slate-400 hover:text-white hover:bg-slate-800/70'
          : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
      }`;
    }

    if (isAuthority) {
      switch (section) {
        case 'home':
          return `${base} bg-red-600/30 text-red-300 border border-red-500/40 font-bold shadow-xs`;
        case 'map':
          return `${base} bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-bold shadow-xs`;
        case 'services':
          return `${base} bg-blue-600/30 text-blue-300 border border-blue-500/40 font-bold shadow-xs`;
        case 'ops':
          return `${base} bg-amber-500 text-slate-950 font-black shadow-xs`;
        case 'more':
          return `${base} bg-purple-600/30 text-purple-300 border border-purple-500/40 font-bold shadow-xs`;
        default:
          return `${base} bg-slate-800 text-amber-400 font-bold border border-slate-700/60 shadow-xs`;
      }
    }

    switch (section) {
      case 'home':
        return `${base} bg-red-600 text-white font-bold shadow-sm shadow-red-500/25`;
      case 'map':
        return `${base} bg-emerald-600 text-white font-bold shadow-sm shadow-emerald-500/25`;
      case 'services':
        return `${base} bg-blue-600 text-white font-bold shadow-sm shadow-blue-500/25`;
      case 'ops':
        return `${base} bg-amber-600 text-white font-bold shadow-sm shadow-amber-500/25`;
      case 'more':
        return `${base} bg-purple-600 text-white font-bold shadow-sm shadow-purple-500/25`;
      default:
        return `${base} bg-slate-900 text-white font-bold shadow-xs`;
    }
  };

  const dropdownClass = isAuthority ? 'glass-dropdown-dark' : 'glass-dropdown';

  return (
    <header ref={headerRef} className={`sticky top-0 z-50 backdrop-blur-xl transition-all duration-200 ${headerBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">

          <Link to="/" onClick={closeMenus} className="flex items-center gap-3 cursor-pointer group select-none shrink-0">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 text-white shadow-sm shadow-red-500/20 group-hover:scale-105 transition-transform duration-200">
              <HeartHandshake size={20} className="fill-white/20 stroke-white stroke-2" />
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border-2 border-white"></span>
              </span>
            </div>
            <div className="flex flex-col leading-tight">
              <div className="flex items-center gap-1.5">
                <span className={`text-lg font-black tracking-tight ${isAuthority ? 'text-white' : 'text-slate-900'}`}>SAFER</span>
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-red-100 text-red-700 tracking-wider">INDIA</span>
                {isAuthority && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-400 border border-amber-400/40 tracking-wider flex items-center gap-1">
                    <Shield size={10} className="text-amber-400" /> AUTHORITY
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-semibold tracking-wider uppercase ${isAuthority ? 'text-amber-400/80' : 'text-slate-400'}`}>
                {isAuthority ? 'NDRF Command & Agency Console' : 'Disaster Alert & Relief Network'}
              </span>
            </div>
          </Link>

          <nav className={`hidden lg:flex items-center p-1 rounded-full ${isAuthority ? 'bg-slate-900/90 border border-slate-800' : 'bg-slate-100/80 border border-slate-200/70'}`}>
            <NavLink to="/" end onClick={closeMenus} className={({ isActive }) => getNavItemClass('home', isActive)}>
              Home
            </NavLink>

            <NavLink to="/map" onClick={closeMenus} className={({ isActive }) => `${getNavItemClass('map', isActive)} flex items-center gap-1.5`}>
              {({ isActive }) => (
                <>
                  <Map size={13} className={isActive ? 'text-white' : 'text-slate-400'} />
                  <span>Live Map</span>
                  <span className="relative flex h-1.5 w-1.5">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isActive ? 'bg-white' : 'bg-emerald-400'}`}></span>
                    <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${isActive ? 'bg-white' : 'bg-emerald-500'}`}></span>
                  </span>
                </>
              )}
            </NavLink>

            <div className="relative">
              <button onClick={() => toggleMenu('services')} className={`${getNavItemClass('services', isServices)} flex items-center gap-1.5`}>
                <span>Services</span>
                <ChevronDown size={12} className={`opacity-70 transition-transform ${activeMenu === 'services' ? 'rotate-180' : ''}`} />
              </button>
              {activeMenu === 'services' && (
                <div className={`absolute top-full left-0 mt-2.5 w-72 rounded-2xl p-2 space-y-1 z-50 animate-slide-up shadow-xl ${dropdownClass}`}>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Citizen Helplines</div>
                  {SERVICES_LINKS.map(({ path, icon: Icon, label, desc }) => (
                    <NavLink
                      key={path}
                      to={path}
                      onClick={closeMenus}
                      className={({ isActive }) => `w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition ${
                        isActive 
                          ? isAuthority ? 'bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30' : 'bg-blue-50 text-blue-700 font-bold border border-blue-200/70'
                          : isAuthority ? 'text-slate-300 hover:bg-slate-800/70 font-medium' : 'text-slate-700 hover:bg-slate-50 font-medium'
                      }`}
                    >
                      <Icon size={14} className="text-blue-500 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className={`font-semibold truncate ${isAuthority ? 'text-white' : 'text-slate-900'}`}>{label}</p>
                        <p className="text-[10px] truncate text-slate-400">{desc}</p>
                      </div>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <button onClick={() => toggleMenu('ops')} className={`${getNavItemClass('ops', isOps)} flex items-center gap-1.5`}>
                <span>Operations</span>
                <ChevronDown size={12} className={`opacity-70 transition-transform ${activeMenu === 'ops' ? 'rotate-180' : ''}`} />
              </button>
              {activeMenu === 'ops' && (
                <div className={`absolute top-full left-0 mt-2.5 w-72 rounded-2xl p-2 space-y-1 z-50 animate-slide-up shadow-xl ${dropdownClass}`}>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Operations & Dispatch</div>
                  <NavLink 
                    to="/operations/alerts" 
                    onClick={closeMenus} 
                    className={({ isActive }) => `w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition ${
                      isActive 
                        ? isAuthority ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30' : 'bg-amber-50 text-amber-800 font-bold border border-amber-200/70'
                        : isAuthority ? 'text-slate-300 hover:bg-slate-800/70' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Flame size={14} className="text-amber-500 shrink-0" />
                    <div>
                      <p className={`font-semibold ${isAuthority ? 'text-white' : 'text-slate-900'}`}>Live Disaster Alerts</p>
                      <p className="text-[10px] text-slate-400">Real-Time Hazard & USGS Feed</p>
                    </div>
                  </NavLink>
                  <NavLink 
                    to="/operations/report" 
                    onClick={closeMenus} 
                    className={({ isActive }) => `w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition ${
                      isActive 
                        ? isAuthority ? 'bg-red-500/20 text-red-300 font-bold border border-red-500/30' : 'bg-red-50 text-red-800 font-bold border border-red-200/70'
                        : isAuthority ? 'text-slate-300 hover:bg-slate-800/70' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <FileText size={14} className="text-red-500 shrink-0" />
                    <div>
                      <p className={`font-semibold ${isAuthority ? 'text-white' : 'text-slate-900'}`}>Report New Incident</p>
                      <p className="text-[10px] text-slate-400">Citizen Emergency Dispatch</p>
                    </div>
                  </NavLink>
                  <NavLink to="/risk-score" onClick={closeMenus} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-slate-50 transition">
                    <Activity size={14} className="text-teal-600 shrink-0" />
                    <span>Area Risk Estimate</span>
                  </NavLink>
                </div>
              )}
            </div>

            <div className="relative">
              <button onClick={() => toggleMenu('more')} className={`${getNavItemClass('more', isMore)} flex items-center gap-1.5`}>
                <span>More</span>
                <ChevronDown size={12} className={`opacity-70 transition-transform ${activeMenu === 'more' ? 'rotate-180' : ''}`} />
              </button>
              {activeMenu === 'more' && (
                <div className={`absolute top-full right-0 mt-2.5 w-52 rounded-2xl p-2 space-y-1 z-50 animate-slide-up shadow-xl ${dropdownClass}`}>
                  {isAuthority && (
                    <NavLink to="/activity" onClick={closeMenus} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-white hover:bg-slate-800/70 transition">
                      <UserCheck size={14} className="text-blue-400 shrink-0" />
                      <span>Activity Log</span>
                    </NavLink>
                  )}
                  <NavLink 
                    to="/about" 
                    onClick={closeMenus} 
                    className={({ isActive }) => `w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition ${
                      isActive 
                        ? isAuthority ? 'bg-purple-500/20 text-purple-300 font-bold' : 'bg-purple-50 text-purple-700 font-bold border border-purple-200/70'
                        : isAuthority ? 'text-white hover:bg-slate-800/70' : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Info size={14} className="text-purple-500 shrink-0" />
                    <span className={isAuthority ? 'text-white' : 'text-slate-800'}>About Platform</span>
                  </NavLink>
                </div>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-2">

            <a 
              href="tel:112" 
              className={`hidden md:flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-bold transition hover:scale-[1.02] shadow-xs ${
                isAuthority ? 'border-red-900/60 bg-red-950/40 text-red-400 hover:bg-red-900/50' : 'border-red-200/80 bg-red-50/70 hover:bg-red-100/80 text-red-600'
              }`}
            >
              <Phone size={12} className="fill-current" />
              <span>112</span>
            </a>

            <button
              onClick={() => {
                if (!currentUser) {
                  navigate('/login', { state: { from: { pathname: '/sos' } } });
                } else {
                  navigate('/sos');
                }
              }}
              className="h-9 px-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-red-500/25 active:scale-95 transition"
            >
              <Siren size={14} className="animate-pulse" />
              <span>Get Help</span>
            </button>

            <div className="relative">
              <button 
                onClick={() => toggleMenu('notifications')} 
                className={`h-9 w-9 rounded-xl flex items-center justify-center transition border ${
                  isAuthority ? 'text-slate-300 bg-slate-900 border-slate-800 hover:bg-slate-800' : 'text-slate-600 bg-white hover:bg-slate-50 border-slate-200/80 shadow-xs'
                }`}
                aria-label="Notifications"
              >
                <Bell size={15} />
                {alerts.length > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-600 rounded-full ring-2 ring-white" />}
              </button>
              {activeMenu === 'notifications' && (
                <div className={`absolute top-full right-0 mt-2.5 w-80 sm:w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl p-3 space-y-2 z-50 animate-slide-up shadow-xl ${dropdownClass}`}>
                  <div className={`flex items-center justify-between px-2 py-1.5 border-b ${isAuthority ? 'border-slate-800' : 'border-slate-100'}`}>
                    <span className={`text-xs font-bold ${isAuthority ? 'text-white' : 'text-slate-800'}`}>Active Live Bulletins</span>
                    <span className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-200/70 px-2 py-0.5 rounded-full whitespace-nowrap">
                      {alerts.length} Active
                    </span>
                  </div>
                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
                    {alerts.slice(0, 3).map((a) => (
                      <div 
                        key={a.id} 
                        onClick={() => { navigate('/operations/alerts'); closeMenus(); }} 
                        className={`p-2.5 rounded-xl border cursor-pointer text-xs space-y-1 transition ${
                          isAuthority 
                            ? 'border-slate-800 hover:bg-slate-800/80 text-white' 
                            : 'border-slate-100 hover:bg-slate-50 text-slate-800 hover:border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            a.severity === 'RED' ? 'bg-red-100 text-red-700' : a.severity === 'ORANGE' ? 'bg-orange-100 text-orange-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {a.severity}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">{a.time || 'Live'}</span>
                        </div>
                        <p className="font-semibold line-clamp-1">{a.title}</p>
                      </div>
                    ))}
                  </div>
                  <button 
                    onClick={() => { navigate('/operations/alerts'); closeMenus(); }} 
                    className={`w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 ${
                      isAuthority 
                        ? 'bg-slate-800 hover:bg-slate-700 text-white' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    <span>View All Live Bulletins</span>
                    <span>➔</span>
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <button 
                onClick={() => toggleMenu('profile')} 
                className={`h-9 px-2 rounded-xl border flex items-center gap-1.5 transition ${
                  isAuthority ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-200/80 bg-white hover:bg-slate-50 text-slate-700 shadow-xs'
                }`}
              >
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${isAuthority ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 text-slate-700'}`}>
                  {isAuthority ? <Shield size={12} /> : <User size={12} />}
                </div>
                <ChevronDown size={12} className="opacity-50" />
              </button>
              {activeMenu === 'profile' && (
                <div className={`absolute top-full right-0 mt-2.5 w-60 rounded-2xl p-2.5 space-y-2 z-50 animate-slide-up shadow-xl ${dropdownClass}`}>
                  {currentUser ? (
                    <div className="px-2 py-1.5 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                      <p className="text-[10px] text-slate-500 truncate">{currentUser.email || currentUser.phone}</p>
                    </div>
                  ) : (
                    <NavLink
                      to="/login"
                      onClick={closeMenus}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition"
                    >
                      <User size={13} />
                      <span>Sign In / Register</span>
                    </NavLink>
                  )}

                  {currentUser && (
                    <div className="pt-1 border-t border-slate-100">
                      <button
                        onClick={() => { logoutUser(); closeMenus(); }}
                        className="w-full text-left px-2.5 py-1.5 text-xs rounded-xl text-red-600 hover:bg-red-50 font-semibold transition"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden h-9 w-9 rounded-xl flex items-center justify-center border border-slate-200 bg-white text-slate-700 shadow-xs">
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

        </div>
      </div>

      {mobileOpen && (
        <div className={`lg:hidden border-t px-4 py-4 space-y-3 shadow-2xl max-h-[80vh] overflow-y-auto animate-slide-up ${
          isAuthority ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
        }`}>
          <div className="grid grid-cols-2 gap-2">
            <NavLink
              to="/"
              end
              onClick={closeMenus}
              className={({ isActive }) => `p-2.5 rounded-xl text-xs font-bold text-center transition ${
                isActive ? 'bg-red-600 text-white shadow-xs' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Home
            </NavLink>
            <NavLink
              to="/map"
              onClick={closeMenus}
              className={({ isActive }) => `p-2.5 rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 ${
                isActive ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Map size={13} />
              <span>Live Map</span>
            </NavLink>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 px-1">Services</p>
            {SERVICES_LINKS.map(({ path, label, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={closeMenus}
                className={({ isActive }) => `w-full text-left px-3 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition ${
                  isActive ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200/70' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Icon size={14} className="text-blue-500" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 px-1">Operations</p>
            <NavLink
              to="/operations/alerts"
              onClick={closeMenus}
              className={({ isActive }) => `w-full text-left px-3 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition ${
                isActive ? 'bg-amber-50 text-amber-800 font-bold border border-amber-200/70' : 'hover:bg-slate-50 text-slate-700'
              }`}
            >
              <Flame size={14} className="text-amber-500" /> Live Disaster Alerts
            </NavLink>
            <NavLink
              to="/operations/report"
              onClick={closeMenus}
              className={({ isActive }) => `w-full text-left px-3 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition ${
                isActive ? 'bg-red-50 text-red-800 font-bold border border-red-200/70' : 'hover:bg-slate-50 text-slate-700'
              }`}
            >
              <FileText size={14} className="text-red-500" /> Report Incident
            </NavLink>
          </div>
          <div className="pt-2 border-t border-slate-100">
            <NavLink
              to="/login"
              onClick={closeMenus}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
            >
              <User size={13} />
              <span>{currentUser ? `Account: ${currentUser.name}` : 'Sign In / Register'}</span>
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}

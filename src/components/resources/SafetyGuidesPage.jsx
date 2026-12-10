import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  CheckSquare, 
  Square, 
  Flame, 
  CloudRain, 
  Activity, 
  Sun, 
  HeartHandshake, 
  ShieldCheck, 
  Sparkles,
  Download,
  CheckCircle2
} from 'lucide-react';

const GUIDES = [
  {
    id: 'flood',
    title: 'Flood & Urban Waterlogging Survival',
    icon: CloudRain,
    color: 'text-blue-600 bg-blue-100',
    dos: [
      'Turn off main electricity switch and LPG cylinder valves before evacuating.',
      'Drink only boiled or chlorinated bottled water to prevent cholera/typhoid.',
      'Move elderly, children, and essential medications to the highest floor.',
      'Keep mobile phones fully charged inside waterproof ziploc pouches.'
    ],
    donts: [
      'Never attempt to walk or drive through flowing water (just 6 inches can sweep away an adult).',
      'Do not touch submerged electrical poles, wires, or fallen power cables.',
      'Do not eat food that has come into direct contact with flood waters.'
    ]
  },
  {
    id: 'earthquake',
    title: 'Earthquake Drop, Cover & Hold On',
    icon: Activity,
    color: 'text-amber-600 bg-amber-100',
    dos: [
      'DROP to your hands and knees immediately.',
      'COVER your head and neck under a sturdy table, desk, or against an interior wall.',
      'HOLD ON until shaking completely ceases.',
      'If outdoors, move to an open area away from high-rises, utility poles, and glass facades.'
    ],
    donts: [
      'Do not run outside or use elevators during active shaking.',
      'Do not stand in doorways (modern doorways are not structurally stronger).',
      'Do not light matches or turn on electrical switches immediately after (gas leak hazard).'
    ]
  },
  {
    id: 'fire',
    title: 'Building Fire & Smoke Inhalation',
    icon: Flame,
    color: 'text-red-600 bg-red-100',
    dos: [
      'Crawl low under smoke towards the nearest emergency stairwell.',
      'Test door handles with the back of your hand before opening (if hot, do not open).',
      'If clothes catch fire: STOP, DROP to the ground, and ROLL.',
      'Call Fire Brigade immediately at 101 or 112 once at a safe muster point.'
    ],
    donts: [
      'Never take elevators during a fire evacuation.',
      'Do not re-enter a burning structure for personal possessions.',
      'Do not throw water on electrical or oil cooking fires (use dry powder extinguisher or lid).'
    ]
  },
  {
    id: 'heatwave',
    title: 'Extreme Heatwave & Dehydration Defense',
    icon: Sun,
    color: 'text-orange-600 bg-orange-100',
    dos: [
      'Drink ORS (Oral Rehydration Salts), lemon water, buttermilk, and coconut water regularly.',
      'Wear lightweight, loose-fitting, light-colored cotton clothing.',
      'Keep curtains and shutters closed during peak solar hours (12 PM - 4 PM).'
    ],
    donts: [
      'Avoid strenuous outdoor work or direct midday sun exposure.',
      'Do not leave children or pets inside parked vehicles even for a few minutes.',
      'Avoid caffeinated, carbonated, or excessively sugary drinks that worsen dehydration.'
    ]
  }
];

const DEFAULT_KIT_ITEMS = [
  { id: 'k1', text: '3-Day supply of potable bottled water (3 liters per person/day)', checked: true },
  { id: 'k2', text: 'Non-perishable ready-to-eat dry rations (nuts, biscuits, canned goods)', checked: true },
  { id: 'k3', text: 'Battery-powered FM emergency radio & spare AA/AAA cells', checked: false },
  { id: 'k4', text: 'High-lumen LED flashlight with strobe mode & extra batteries', checked: true },
  { id: 'k5', text: 'First-aid kit with bandages, antiseptic, pain relievers, and burns cream', checked: false },
  { id: 'k6', text: '7-day personal prescription medications & copies of medical history', checked: false },
  { id: 'k7', text: 'High-frequency emergency whistle (to signal search & rescue teams)', checked: true },
  { id: 'k8', text: 'Heavy-duty 20,000mAh waterproof power bank with cables', checked: false },
  { id: 'k9', text: 'Laminated photocopies of Aadhaar, Passport, insurance, and bank cards', checked: false },
  { id: 'k10', text: 'Multi-tool knife, duct tape, and waterproof matches', checked: false },
];

export default function SafetyGuidesPage() {
  const [activeTab, setActiveTab] = useState('flood');
  const [kitItems, setKitItems] = useState(() => {
    try {
      const saved = localStorage.getItem('safer_survival_kit');
      return saved ? JSON.parse(saved) : DEFAULT_KIT_ITEMS;
    } catch {
      return DEFAULT_KIT_ITEMS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('safer_survival_kit', JSON.stringify(kitItems));
    } catch (e) {}
  }, [kitItems]);

  const toggleItem = (id) => {
    setKitItems(kitItems.map((item) => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const completedCount = kitItems.filter((i) => i.checked).length;
  const progressPct = Math.round((completedCount / kitItems.length) * 100);
  const currentGuide = GUIDES.find((g) => g.id === activeTab) || GUIDES[0];

  return (
    <div className="space-y-6">

      <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 text-xs font-black uppercase tracking-wider">
            <BookOpen size={14} />
            <span>Preparedness guide</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Practical safety guides
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-2xl">
            Concise steps for common emergencies and a personal go-bag checklist saved in this browser. Check official advisories for current instructions.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="glass-pill px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-2 shadow-xs transition"
        >
          <Download size={14} />
          <span>Print / Save PDF Guides</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        <div className="lg:col-span-7 space-y-4">

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {GUIDES.map((g) => {
              const Icon = g.icon;
              const isActive = activeTab === g.id;
              return (
                <button
                  key={g.id}
                  onClick={() => setActiveTab(g.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black whitespace-nowrap transition ${
                    isActive ? 'bg-slate-900 text-white shadow-md' : 'glass-pill text-slate-600 hover:bg-white'
                  }`}
                >
                  <Icon size={14} className={isActive ? 'text-white' : 'text-slate-500'} />
                  <span>{g.title.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>

          <div className="glass-card rounded-3xl p-6 sm:p-7 space-y-6 animate-slide-up">
            <div className="flex items-center gap-3.5 border-b border-slate-100 pb-4">
              <div className={`w-12 h-12 rounded-2xl ${currentGuide.color} flex items-center justify-center shrink-0`}>
                <currentGuide.icon size={24} />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Survival Protocol</span>
                <h2 className="text-lg font-black text-slate-900">{currentGuide.title}</h2>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 size={15} />
                <span>Critical Actions — WHAT TO DO</span>
              </h3>
              <div className="space-y-2">
                {currentGuide.dos.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/60 text-xs text-slate-800 font-semibold flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">
                      ✓
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-red-600 flex items-center gap-1.5">
                <Flame size={15} />
                <span>Avoid these risks</span>
              </h3>
              <div className="space-y-2">
                {currentGuide.donts.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-red-50/70 border border-red-200/60 text-xs text-slate-800 font-semibold flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">
                      ✕
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="glass-card rounded-3xl p-6 space-y-4">
            
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">
                  Personal Readiness
                </span>
                <span className="text-xs font-black text-slate-900">{progressPct}% Prepared</span>
              </div>
              <h3 className="text-base font-black text-slate-900">
                72-Hour Survival "Go-Bag" Checklist
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Keep these essential items packed in a grab-and-go backpack near your home entrance.
              </p>
            </div>

            <div className="w-full bg-slate-200/80 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-purple-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="space-y-2 pt-1 max-h-[460px] overflow-y-auto pr-1">
              {kitItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className={`p-3 rounded-2xl border transition cursor-pointer flex items-start gap-3 select-none ${
                    item.checked 
                      ? 'bg-purple-50/60 border-purple-200 text-purple-950 font-bold' 
                      : 'bg-white/70 border-slate-200/80 hover:bg-white text-slate-700 font-medium'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {item.checked ? (
                      <CheckSquare size={16} className="text-purple-600" />
                    ) : (
                      <Square size={16} className="text-slate-400" />
                    )}
                  </div>
                  <span className={`text-xs leading-relaxed ${item.checked ? 'line-through text-slate-500' : ''}`}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
              <span>{completedCount} of {kitItems.length} items packed</span>
              <button
                onClick={() => setKitItems(DEFAULT_KIT_ITEMS)}
                className="text-purple-600 font-bold hover:underline"
              >
                Reset Checklist
              </button>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}

import React, { useState } from 'react';
import {
  MapPin,
  Filter,
  Layers,
  Activity,
  Shield,
  Construction,
  Lightbulb,
  Trash2,
  Droplets,
  TrafficCone,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { Report, ProblemCategory } from '../../types';

interface CityMapViewProps {
  reports: Report[];
  onSelectTrack: (ticketNumber: string) => void;
}

const categoryIcons: Record<ProblemCategory, React.ElementType> = {
  road: Construction,
  light: Lightbulb,
  garbage: Trash2,
  water: Droplets,
  traffic: TrafficCone,
  safety: Shield,
  park: MapPin,
  building: MapPin,
  other: MapPin,
};

export const CityMapView: React.FC<CityMapViewProps> = ({ reports, onSelectTrack }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedIncident, setSelectedIncident] = useState<Report | null>(reports[0] || null);

  const filtered = reports.filter((r) => {
    if (selectedCategory !== 'all' && r.category !== selectedCategory) return false;
    if (selectedPriority !== 'all' && r.priority !== selectedPriority) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Map Control Bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 border border-slate-800">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-400" />
          <div>
            <h3 className="text-sm font-bold">Municipal Geospatial Command Canvas</h3>
            <p className="text-xs text-slate-400">Real-time incident distribution & infrastructure hot zones</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-800 text-xs font-semibold text-white border border-slate-700 rounded-xl px-3 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Infrastructure</option>
            <option value="road">Roads</option>
            <option value="light">Lighting</option>
            <option value="water">Water</option>
            <option value="garbage">Sanitation</option>
            <option value="traffic">Traffic</option>
          </select>

          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="bg-slate-800 text-xs font-semibold text-white border border-slate-700 rounded-xl px-3 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Priorities</option>
            <option value="critical">🔴 Critical</option>
            <option value="high">🟠 High</option>
            <option value="medium">🟡 Medium</option>
          </select>
        </div>
      </div>

      {/* Main Map View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Vector Map Canvas */}
        <div className="lg:col-span-8 bg-slate-950 rounded-2xl p-4 border border-slate-800 relative min-h-[460px] overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 z-10">
            <span className="font-mono uppercase tracking-widest text-[11px] font-bold text-sky-400">
              Active Incidents: {filtered.length}
            </span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" /> Critical</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> High</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Resolved</span>
            </div>
          </div>

          {/* Interactive Simulated Map */}
          <div className="relative w-full h-[380px] bg-slate-900/90 rounded-xl border border-slate-800/80 my-2 overflow-hidden">
            {/* Grid & City Sectors */}
            <svg className="w-full h-full opacity-20 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="admin-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#818cf8" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#admin-grid)" />
              {/* Main Highways & Outer Ring Road */}
              <circle cx="50%" cy="50%" r="140" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="4 4" />
              <path d="M 0 120 Q 300 180 700 140" fill="none" stroke="#94a3b8" strokeWidth="4" />
              <path d="M 200 0 Q 240 200 320 400" fill="none" stroke="#94a3b8" strokeWidth="4" />
            </svg>

            {/* Ward Boundaries */}
            <div className="absolute top-4 left-6 text-[10px] font-mono text-slate-500 uppercase tracking-widest pointer-events-none">
              North Corridor / Indiranagar
            </div>
            <div className="absolute bottom-6 left-6 text-[10px] font-mono text-slate-500 uppercase tracking-widest pointer-events-none">
              South Sector / Koramangala
            </div>
            <div className="absolute bottom-6 right-6 text-[10px] font-mono text-slate-500 uppercase tracking-widest pointer-events-none">
              East IT Hub / Whitefield
            </div>

            {/* Pins */}
            {filtered.map((r, idx) => {
              const Icon = categoryIcons[r.category] || MapPin;
              const isSelected = selectedIncident?.id === r.id;

              let x = 25 + ((idx * 23) % 60);
              let y = 20 + ((idx * 29) % 65);
              if (r.location.area.toLowerCase().includes('indira')) { x = 25 + (idx * 6) % 25; y = 20 + (idx * 6) % 25; }
              if (r.location.area.toLowerCase().includes('kora')) { x = 28 + (idx * 5) % 25; y = 60 + (idx * 6) % 25; }
              if (r.location.area.toLowerCase().includes('hsr')) { x = 65 + (idx * 4) % 20; y = 60 + (idx * 5) % 20; }
              if (r.location.area.toLowerCase().includes('white')) { x = 70 + (idx * 4) % 20; y = 25 + (idx * 6) % 20; }

              const colorClass =
                r.priority === 'critical'
                  ? 'bg-rose-600 text-white ring-rose-400'
                  : r.priority === 'high'
                  ? 'bg-amber-500 text-slate-950 ring-amber-400'
                  : r.status === 'resolved'
                  ? 'bg-emerald-500 text-white ring-emerald-400'
                  : 'bg-sky-500 text-white ring-sky-400';

              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedIncident(r)}
                  style={{ top: `${y}%`, left: `${x}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 p-2 rounded-full shadow-lg transition-all duration-200 ${colorClass} ${
                    isSelected ? 'scale-125 ring-8 ring-white/30 z-20' : 'hover:scale-110 z-10'
                  }`}
                  title={`${r.ticketNumber}: ${r.title}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Incident Drawer */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          {selectedIncident ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                    {selectedIncident.ticketNumber}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      selectedIncident.priority === 'critical'
                        ? 'bg-rose-100 text-rose-800'
                        : selectedIncident.priority === 'high'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {selectedIncident.priority}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 mt-2">{selectedIncident.title}</h4>
                <p className="text-xs text-slate-600 mt-1">{selectedIncident.description}</p>
              </div>

              {/* Photo */}
              <div className="h-36 rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                <img src={selectedIncident.photoUrl} alt="Incident" className="w-full h-full object-cover" />
              </div>

              <div className="text-xs space-y-1.5 text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <p className="font-semibold text-slate-800 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedIncident.location.address}</span>
                </p>
                <p>Zone: <span className="font-bold text-slate-700">{selectedIncident.location.area}</span></p>
                <p>Assigned Worker: <span className="font-bold text-slate-700">{selectedIncident.assignedWorkerName || 'Unassigned'}</span></p>
                <p>Status: <span className="font-bold text-sky-700 capitalize">{selectedIncident.status.replace('_', ' ')}</span></p>
              </div>

              <button
                onClick={() => onSelectTrack(selectedIncident.ticketNumber)}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-2"
              >
                <span>View Full Audit Lifecycle</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs">
              Select a pin on the map to inspect details
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

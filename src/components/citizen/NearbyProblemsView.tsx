import React, { useState } from 'react';
import {
  MapPin,
  Filter,
  ThumbsUp,
  ExternalLink,
  Layers,
  Shield,
  Construction,
  Lightbulb,
  Trash2,
  Droplets,
  TrafficCone,
  Trees,
  Building2,
  HelpCircle,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { Report, ProblemCategory, ProblemPriority, ProblemStatus } from '../../types';
import { api } from '../../services/api';
import { SupportedLanguage, translations } from '../../i18n';

interface NearbyProblemsViewProps {
  reports: Report[];
  onSelectReportToTrack: (ticketNumber: string) => void;
  onOpenReportModal: () => void;
  currentLang: SupportedLanguage;
}

const categoryIcons: Record<ProblemCategory, React.ElementType> = {
  road: Construction,
  light: Lightbulb,
  garbage: Trash2,
  water: Droplets,
  traffic: TrafficCone,
  safety: Shield,
  park: Trees,
  building: Building2,
  other: HelpCircle,
};

export const NearbyProblemsView: React.FC<NearbyProblemsViewProps> = ({
  reports,
  onSelectReportToTrack,
  onOpenReportModal,
  currentLang,
}) => {
  const t = translations[currentLang] || translations.en;

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [activePinId, setActivePinId] = useState<string | null>(reports[0]?.id || null);

  const areas = ['all', 'Indiranagar', 'Koramangala', 'HSR Layout', 'Whitefield', 'Central Business District'];

  // Filtered reports
  const filteredReports = reports.filter((r) => {
    if (selectedCategory !== 'all' && r.category !== selectedCategory) return false;
    if (selectedPriority !== 'all' && r.priority !== selectedPriority) return false;
    if (selectedStatus !== 'all' && r.status !== selectedStatus) return false;
    if (selectedArea !== 'all' && r.location.area.toLowerCase() !== selectedArea.toLowerCase()) return false;
    return true;
  });

  const activeReport = reports.find((r) => r.id === activePinId) || filteredReports[0] || null;

  // Upvote report handler
  const handleUpvote = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.upvoteReport(id);
      const r = reports.find((item) => item.id === id);
      if (r) r.upvotes = (r.upvotes || 0) + 1;
    } catch (err) {
      console.warn('Upvote error:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-xs border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {t.problemsNearMe}
            </h2>
            <p className="text-xs text-slate-500">
              Interactive civic issue pins across Metro City sectors. Passersby can corroborate reports to raise resolution priority.
            </p>
          </div>

          <button
            onClick={onOpenReportModal}
            className="bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition shrink-0"
          >
            + Report New Issue
          </button>
        </div>

        {/* Filter controls */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-sky-500 font-medium"
            >
              <option value="all">All Categories</option>
              <option value="road">Roads & Potholes</option>
              <option value="light">Street Lights</option>
              <option value="water">Water & Drainage</option>
              <option value="garbage">Garbage & Waste</option>
              <option value="traffic">Traffic & Signals</option>
              <option value="safety">Public Safety</option>
              <option value="park">Parks & Trees</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Priority</label>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-sky-500 font-medium"
            >
              <option value="all">All Priorities</option>
              <option value="critical">🔴 CRITICAL</option>
              <option value="high">🟠 HIGH</option>
              <option value="medium">🟡 MEDIUM</option>
              <option value="low">🟢 LOW</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-sky-500 font-medium"
            >
              <option value="all">All Statuses</option>
              <option value="reported">Reported</option>
              <option value="reviewed">Under Review</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">Work Started</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Neighborhood Area</label>
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-sky-500 font-medium"
            >
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a === 'all' ? 'All City Areas' : a}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Map & Incident Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Vector City Canvas / Map */}
        <div className="lg:col-span-7 bg-slate-900 rounded-2xl p-4 sm:p-5 shadow-xs border border-slate-800 flex flex-col justify-between overflow-hidden relative min-h-[420px]">
          {/* Map Title & Legend */}
          <div className="flex items-center justify-between z-10">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-300">
                Live Geographic Grid (Bangalore Urban Zone)
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" /> Critical</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> High</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Resolved</span>
            </div>
          </div>

          {/* Interactive Map Surface */}
          <div className="relative w-full h-80 my-4 bg-slate-950/80 rounded-xl border border-slate-800 overflow-hidden">
            {/* Grid & Road Network Simulation */}
            <svg className="w-full h-full opacity-30 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#38bdf8" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              {/* Arterial Highway Lines */}
              <path d="M 0 100 Q 200 150 500 120 T 900 200" fill="none" stroke="#64748b" strokeWidth="4" />
              <path d="M 150 0 Q 220 180 300 400" fill="none" stroke="#64748b" strokeWidth="4" />
              <path d="M 400 0 L 400 400" fill="none" stroke="#64748b" strokeWidth="3" />
              <path d="M 0 250 L 900 250" fill="none" stroke="#64748b" strokeWidth="3" />
            </svg>

            {/* Zone Labels */}
            <span className="absolute top-4 left-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest pointer-events-none">
              Indiranagar Ward 82
            </span>
            <span className="absolute bottom-6 left-10 text-[10px] font-bold text-slate-500 uppercase tracking-widest pointer-events-none">
              Koramangala Ward 84
            </span>
            <span className="absolute bottom-8 right-8 text-[10px] font-bold text-slate-500 uppercase tracking-widest pointer-events-none">
              HSR Layout Zone
            </span>
            <span className="absolute top-6 right-8 text-[10px] font-bold text-slate-500 uppercase tracking-widest pointer-events-none">
              Whitefield Corridor
            </span>

            {/* Incident Map Pins */}
            {filteredReports.map((r, idx) => {
              const Icon = categoryIcons[r.category] || HelpCircle;
              const isSelected = activePinId === r.id;

              // Normalized pseudo coordinates based on area or lat/lng
              let x = 30 + ((idx * 27) % 55);
              let y = 25 + ((idx * 33) % 50);
              if (r.location.area.toLowerCase().includes('indira')) { x = 25 + (idx * 5) % 20; y = 25 + (idx * 7) % 20; }
              if (r.location.area.toLowerCase().includes('kora')) { x = 30 + (idx * 5) % 20; y = 60 + (idx * 6) % 20; }
              if (r.location.area.toLowerCase().includes('hsr')) { x = 70 + (idx * 4) % 15; y = 65 + (idx * 5) % 20; }
              if (r.location.area.toLowerCase().includes('white')) { x = 75 + (idx * 4) % 15; y = 25 + (idx * 6) % 20; }

              const colorClass =
                r.priority === 'critical'
                  ? 'bg-rose-600 text-white ring-rose-400/40'
                  : r.priority === 'high'
                  ? 'bg-amber-500 text-slate-950 ring-amber-400/40'
                  : r.status === 'resolved'
                  ? 'bg-emerald-500 text-white ring-emerald-400/40'
                  : 'bg-sky-500 text-white ring-sky-400/40';

              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActivePinId(r.id)}
                  style={{ top: `${y}%`, left: `${x}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 p-2 rounded-full shadow-lg transition-all duration-300 ${colorClass} ${
                    isSelected ? 'scale-125 ring-8 ring-white/30 z-20' : 'hover:scale-110 z-10'
                  }`}
                  title={`${r.ticketNumber}: ${r.title}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          {/* Active Pin Mini Callout Bar */}
          {activeReport && (
            <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3 flex items-center justify-between text-white text-xs z-10">
              <div className="flex items-center gap-3 truncate">
                <span className="font-mono font-bold text-sky-400 shrink-0">
                  {activeReport.ticketNumber}
                </span>
                <span className="truncate font-semibold text-slate-200">
                  {activeReport.title}
                </span>
              </div>
              <button
                onClick={() => onSelectReportToTrack(activeReport.ticketNumber)}
                className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-3 py-1.5 rounded-lg shrink-0 transition"
              >
                Track Lifecycle →
              </button>
            </div>
          )}
        </div>

        {/* Right: Incident Cards Feed */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Reports in this area ({filteredReports.length})
            </span>
            <span className="text-[11px] text-slate-400">Click card to highlight</span>
          </div>

          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {filteredReports.map((report) => {
              const Icon = categoryIcons[report.category] || HelpCircle;
              const isSelected = activePinId === report.id;

              return (
                <div
                  key={report.id}
                  onClick={() => setActivePinId(report.id)}
                  className={`bg-white rounded-xl p-4 border transition cursor-pointer shadow-xs ${
                    isSelected
                      ? 'border-sky-500 ring-2 ring-sky-500/20 bg-sky-50/20'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-[11px] font-bold text-sky-700">
                            {report.ticketNumber}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                              report.priority === 'critical'
                                ? 'bg-rose-100 text-rose-800'
                                : report.priority === 'high'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {report.priority}
                          </span>
                          <span className="text-[10px] text-slate-400 capitalize">
                            • {report.status.replace('_', ' ')}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 mt-0.5 line-clamp-1">
                          {report.title}
                        </h4>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleUpvote(report.id, e)}
                      className="flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold shrink-0 transition"
                      title="Corroborate issue"
                    >
                      <ThumbsUp className="w-3 h-3 text-sky-600" />
                      <span>{report.upvotes}</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-600 mt-2 line-clamp-2">
                    {report.description}
                  </p>

                  <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-100 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1 truncate max-w-[200px]">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{report.location.address}</span>
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectReportToTrack(report.ticketNumber);
                      }}
                      className="text-sky-600 hover:text-sky-800 font-bold flex items-center gap-1 shrink-0"
                    >
                      <span>Track</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

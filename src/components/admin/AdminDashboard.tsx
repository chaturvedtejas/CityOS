import React, { useState } from 'react';
import {
  FileText,
  MapPin,
  Building2,
  Sparkles,
  Search,
  Radio,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Users,
  HardHat,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
  Cell,
} from 'recharts';
import { Report, Worker, Department, CityStats, CityInsight, CivicAlert } from '../../types';
import { AdminReportsTable } from './AdminReportsTable';
import { CityMapView } from './CityMapView';
import { DepartmentManager } from './DepartmentManager';
import { SmartInsightsView } from './SmartInsightsView';
import { NaturalLanguageQueryView } from './NaturalLanguageQueryView';
import { AlertBroadcastModal } from './AlertBroadcastModal';
import { SupportedLanguage, translations } from '../../i18n';

interface AdminDashboardProps {
  reports: Report[];
  workers: Worker[];
  departments: Department[];
  stats: CityStats | null;
  insights: CityInsight[];
  alerts: CivicAlert[];
  onReportUpdated: (report: Report) => void;
  onAlertBroadcast: (alert: CivicAlert) => void;
  onRefreshAll: () => void;
  onSelectTrack: (ticketNumber: string) => void;
  currentLang: SupportedLanguage;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  reports,
  workers,
  departments,
  stats,
  insights,
  alerts,
  onReportUpdated,
  onAlertBroadcast,
  onRefreshAll,
  onSelectTrack,
  currentLang,
}) => {
  const t = translations[currentLang] || translations.en;
  const [activeTab, setActiveTab] = useState<'reports' | 'map' | 'departments' | 'insights' | 'query'>('reports');
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState<boolean>(false);

  // Category counts for Recharts
  const categoryData = [
    { name: 'Roads', count: reports.filter((r) => r.category === 'road').length, color: '#f59e0b' },
    { name: 'Lighting', count: reports.filter((r) => r.category === 'light').length, color: '#eab308' },
    { name: 'Water', count: reports.filter((r) => r.category === 'water').length, color: '#0284c7' },
    { name: 'Sanitation', count: reports.filter((r) => r.category === 'garbage').length, color: '#10b981' },
    { name: 'Traffic', count: reports.filter((r) => r.category === 'traffic').length, color: '#f97316' },
    { name: 'Safety', count: reports.filter((r) => r.category === 'safety').length, color: '#ef4444' },
    { name: 'Other', count: reports.filter((r) => ['park', 'building', 'other'].includes(r.category)).length, color: '#94a3b8' },
  ];

  const trendData = stats?.trend ?? [];

  const totalOpen = reports.filter((r) => r.status !== 'resolved').length;
  const totalResolved = reports.filter((r) => r.status === 'resolved' && !r.mergedInto).length;
  const criticalOpen = reports.filter((r) => r.priority === 'critical' && r.status !== 'resolved').length;

  return (
    <div className="space-y-6">
      {/* Top Banner & KPI Metrics */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2.5 py-0.5 rounded-lg">
                Municipal Operations Center
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 tracking-tight">
              CityOS Command & Triage Dashboard
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Sort reports, assign workers and see how repairs are going.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsBroadcastModalOpen(true)}
              className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md shadow-rose-600/20 transition"
            >
              <Radio className="w-4 h-4 animate-pulse" />
              <span>Broadcast City Alert</span>
            </button>

            <button
              onClick={onRefreshAll}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition border border-slate-700"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Executive KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Active Open Queue</span>
              <FileText className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-white">{totalOpen}</p>
            <span className="text-[10px] text-rose-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> {criticalOpen} Critical Pending
            </span>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Resolved Tickets</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400">{totalResolved}</p>
            <span className="text-[10px] text-emerald-300 font-medium">{stats?.onTimePercent == null ? 'No data yet' : `${stats.onTimePercent}% on time`}</span>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Avg Resolution Time</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-300">{stats?.avgResolutionHours ?? '–'} <span className="text-sm font-semibold text-slate-400">Hours</span></p>
            <span className="text-[10px] text-slate-400">Target: 12 to 72 hours, by priority</span>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Field Squads On-Duty</span>
              <HardHat className="w-4 h-4 text-indigo-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-indigo-300">{workers.filter((w) => w.status === 'on_duty').length}</p>
            <span className="text-[10px] text-indigo-300 font-medium">{departments.length} departments</span>
          </div>
        </div>

        {/* Recharts Analytics Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
          {/* Category Distribution Chart */}
          <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Reports by category
            </span>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', color: '#fff' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 7-Day Influx vs Remediation Trend */}
          <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Last 7 days: <span className="text-sky-400">● reported</span> <span className="text-emerald-400">● repaired</span>
            </span>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorReported" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34d399" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="reported" stroke="#38bdf8" fillOpacity={1} fill="url(#colorReported)" name="Reported" />
                  <Area type="monotone" dataKey="resolved" stroke="#34d399" fillOpacity={1} fill="url(#colorResolved)" name="Resolved" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Module Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('reports')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
            activeTab === 'reports'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>All Reports & Dispatch ({reports.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('map')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
            activeTab === 'map'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Geospatial Command Map</span>
        </button>

        <button
          onClick={() => setActiveTab('departments')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
            activeTab === 'departments'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Departments & Rosters ({departments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('insights')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
            activeTab === 'insights'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Things to Check</span>
        </button>

        <button
          onClick={() => setActiveTab('query')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
            activeTab === 'query'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>Plain English Query</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'reports' && (
          <AdminReportsTable
            reports={reports}
            workers={workers}
            departments={departments}
            onReportUpdated={onReportUpdated}
            onRefreshAll={onRefreshAll}
            onSelectTrack={onSelectTrack}
          />
        )}

        {activeTab === 'map' && (
          <CityMapView reports={reports} onSelectTrack={onSelectTrack} />
        )}

        {activeTab === 'departments' && (
          <DepartmentManager
            departments={departments}
            workers={workers}
            reports={reports}
          />
        )}

        {activeTab === 'insights' && (
          <SmartInsightsView
            insights={insights}
            reports={reports}
            onSelectTrack={onSelectTrack}
          />
        )}

        {activeTab === 'query' && (
          <NaturalLanguageQueryView />
        )}
      </div>

      {/* Broadcast Alert Modal */}
      {isBroadcastModalOpen && (
        <AlertBroadcastModal
          isOpen={true}
          onClose={() => setIsBroadcastModalOpen(false)}
          onAlertBroadcast={(newAlert) => {
            onAlertBroadcast(newAlert);
            setIsBroadcastModalOpen(false);
          }}
        />
      )}
    </div>
  );
};

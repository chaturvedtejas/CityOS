import React, { useState } from 'react';
import {
  FileText,
  MapPin,
  Search,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  TrendingUp,
  Building,
  HardHat,
  ChevronRight,
  Shield,
  Construction,
  Lightbulb,
  Trash2,
  Droplets,
  TrafficCone,
} from 'lucide-react';
import { Report, CivicAlert, CityStats } from '../../types';
import { SupportedLanguage, translations } from '../../i18n';

interface CitizenHomeProps {
  onNavigateTab: (tab: 'report' | 'near' | 'track' | 'alerts') => void;
  onSelectReportToTrack: (ticketNumber: string) => void;
  reports: Report[];
  alerts: CivicAlert[];
  stats: CityStats | null;
  currentLang: SupportedLanguage;
}

export const CitizenHome: React.FC<CitizenHomeProps> = ({
  onNavigateTab,
  onSelectReportToTrack,
  reports,
  alerts,
  stats,
  currentLang,
}) => {
  const t = translations[currentLang] || translations.en;
  const [quickTicketInput, setQuickTicketInput] = useState<string>('');

  const recentResolved = reports.filter((r) => r.status === 'resolved').slice(0, 3);
  const criticalOpen = reports.filter((r) => r.priority === 'critical' && r.status !== 'resolved').slice(0, 2);

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickTicketInput.trim()) {
      onSelectReportToTrack(quickTicketInput.trim());
    }
  };

  return (
    <div className="space-y-8">
      {/* Friendly Hero Greeting */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white p-6 sm:p-10 shadow-xl border border-slate-800">
        {/* Decorative civic backdrop graphic */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-sky-500/20 text-sky-300 border border-sky-500/30 px-3 py-1 rounded-full text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>Demo city, sample data</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            {t.howCanWeHelp}
          </h1>

          <p className="text-slate-300 text-xs sm:text-base leading-relaxed max-w-2xl">
            {t.appSubtitle} Report broken streetlights, potholes, water leaks, or waste build-up directly to municipal field crews.
          </p>

          {/* Quick Ticket Tracker Bar */}
          <form onSubmit={handleQuickTrack} className="pt-2 flex flex-col sm:flex-row items-center gap-2 max-w-xl">
            <div className="relative w-full">
              <input
                type="text"
                value={quickTicketInput}
                onChange={(e) => setQuickTicketInput(e.target.value)}
                placeholder="Have a Ticket ID? Enter (e.g. CITY-2026-001245)..."
                className="w-full text-xs sm:text-sm bg-slate-800/90 border border-slate-700 rounded-2xl px-4 py-3 pl-10 focus:outline-none focus:border-sky-400 text-white placeholder-slate-400 font-mono shadow-inner"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-2xl transition shrink-0 shadow-lg shadow-sky-600/30"
            >
              Track Report
            </button>
          </form>
        </div>

        {/* Live municipal KPIs bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-8 border-t border-slate-800/80 text-xs">
          <div className="space-y-0.5">
            <span className="text-slate-400 text-[11px] uppercase font-bold tracking-wider">Reports Logged</span>
            <p className="text-xl font-extrabold text-white">{stats?.totalReports ?? '–'}</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-slate-400 text-[11px] uppercase font-bold tracking-wider">Resolved This Week</span>
            <p className="text-xl font-extrabold text-emerald-400">{stats?.resolvedThisWeek ?? '–'}</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-slate-400 text-[11px] uppercase font-bold tracking-wider">Avg Fix Duration</span>
            <p className="text-xl font-extrabold text-sky-400">{stats?.avgResolutionHours == null ? '–' : `${stats.avgResolutionHours} hours`}</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-slate-400 text-[11px] uppercase font-bold tracking-wider">Repaired on time</span>
            <p className="text-xl font-extrabold text-indigo-400">{stats?.onTimePercent == null ? '–' : `${stats.onTimePercent}%`}</p>
          </div>
        </div>
      </div>

      {/* Large 4 Main Action Cards */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
          Quick Civic Actions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Report a Problem */}
          <div
            id="card-action-report"
            onClick={() => onNavigateTab('report')}
            className="group bg-white hover:bg-sky-50/50 p-6 rounded-2xl border-2 border-sky-500/20 hover:border-sky-500 transition-all duration-300 shadow-sm cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center mb-4 shadow-md shadow-sky-600/30 group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                📝 {t.reportProblem}
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                {t.reportProblemDesc}
              </p>
            </div>
            <div className="pt-4 mt-2 flex items-center text-xs font-bold text-sky-600 group-hover:translate-x-1 transition-transform">
              <span>Start Report</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </div>

          {/* Card 2: Problems Near Me */}
          <div
            id="card-action-near"
            onClick={() => onNavigateTab('near')}
            className="group bg-white hover:bg-amber-50/50 p-6 rounded-2xl border border-slate-200 hover:border-amber-400 transition-all duration-300 shadow-sm cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center mb-4 shadow-md shadow-amber-500/30 group-hover:scale-110 transition-transform">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                📍 {t.problemsNearMe}
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                {t.problemsNearMeDesc}
              </p>
            </div>
            <div className="pt-4 mt-2 flex items-center text-xs font-bold text-amber-600 group-hover:translate-x-1 transition-transform">
              <span>Explore Map</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </div>

          {/* Card 3: Track My Report */}
          <div
            id="card-action-track"
            onClick={() => onNavigateTab('track')}
            className="group bg-white hover:bg-indigo-50/50 p-6 rounded-2xl border border-slate-200 hover:border-indigo-400 transition-all duration-300 shadow-sm cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mb-4 shadow-md shadow-indigo-600/30 group-hover:scale-110 transition-transform">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                🔎 {t.trackMyReport}
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                {t.trackMyReportDesc}
              </p>
            </div>
            <div className="pt-4 mt-2 flex items-center text-xs font-bold text-indigo-600 group-hover:translate-x-1 transition-transform">
              <span>View Lifecycle</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </div>

          {/* Card 4: Important Alerts */}
          <div
            id="card-action-alerts"
            onClick={() => onNavigateTab('alerts')}
            className="group bg-white hover:bg-rose-50/50 p-6 rounded-2xl border border-slate-200 hover:border-rose-400 transition-all duration-300 shadow-sm cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white flex items-center justify-center mb-4 shadow-md shadow-rose-500/30 group-hover:scale-110 transition-transform">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-rose-700 transition-colors">
                🚨 {t.importantAlerts}
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                {t.importantAlertsDesc}
              </p>
            </div>
            <div className="pt-4 mt-2 flex items-center text-xs font-bold text-rose-600 group-hover:translate-x-1 transition-transform">
              <span>View Bulletins ({alerts.length})</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Grid: Critical Active Notices + Recently Fixed Civic Works */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Critical Active Issues */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
              Active High Priority Issues
            </h3>
            <button
              onClick={() => onNavigateTab('near')}
              className="text-xs font-bold text-sky-600 hover:underline"
            >
              View all on map →
            </button>
          </div>

          <div className="space-y-3">
            {criticalOpen.map((report) => (
              <div
                key={report.id}
                onClick={() => onSelectReportToTrack(report.ticketNumber)}
                className="p-3.5 rounded-xl border border-rose-200 bg-rose-50/40 hover:bg-rose-50 transition cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="space-y-1 truncate">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-rose-700 bg-white px-1.5 py-0.2 rounded border border-rose-200">
                      {report.ticketNumber}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-rose-900 bg-rose-200 px-1.5 py-0.2 rounded">
                      CRITICAL
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 truncate">
                    {report.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span>{report.location.address}</span>
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Recently Resolved Works with Photographic Proof */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Recently Resolved Works
            </h3>
            <button
              onClick={() => onNavigateTab('alerts')}
              className="text-xs font-bold text-sky-600 hover:underline"
            >
              View transparency log →
            </button>
          </div>

          <div className="space-y-3">
            {recentResolved.map((report) => (
              <div
                key={report.id}
                onClick={() => onSelectReportToTrack(report.ticketNumber)}
                className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50 transition cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="space-y-1 truncate">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-800 bg-white px-1.5 py-0.2 rounded border border-emerald-200">
                      {report.ticketNumber}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-emerald-900 bg-emerald-200 px-1.5 py-0.2 rounded">
                      RESOLVED ✓
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 truncate">
                    {report.title}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Remediation verified by {report.assignedWorkerName || 'City Field Crew'}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

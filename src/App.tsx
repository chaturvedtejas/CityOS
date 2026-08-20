import React, { useState, useEffect } from 'react';
import {
  UserRole,
  Report,
  Worker,
  Department,
  CivicAlert,
  CityInsight,
  CityStats,
} from './types';
import { SupportedLanguage, translations } from './i18n';
import { api } from './services/api';

import { Navbar } from './components/Navbar';
import { CitizenHome } from './components/citizen/CitizenHome';
import { ReportProblemModal } from './components/citizen/ReportProblemModal';
import { TrackReportView } from './components/citizen/TrackReportView';
import { NearbyProblemsView } from './components/citizen/NearbyProblemsView';
import { AlertsAndUpdatesView } from './components/citizen/AlertsAndUpdatesView';
import { WorkerView } from './components/worker/WorkerView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { DocsAndPortfolioModal } from './components/DocsAndPortfolioModal';
import { Loader2, AlertTriangle, CheckCircle2, FileText, MapPin, Search } from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('citizen');
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>('en');
  const [citizenTab, setCitizenTab] = useState<'home' | 'report' | 'near' | 'track' | 'alerts'>('home');
  const [activeTrackTicket, setActiveTrackTicket] = useState<string>('CITY-2026-001245');

  // Modals & Drawers
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);
  const [isDocsOpen, setIsDocsOpen] = useState<boolean>(false);

  // App Data State
  const [reports, setReports] = useState<Report[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [alerts, setAlerts] = useState<CivicAlert[]>([]);
  const [insights, setInsights] = useState<CityInsight[]>([]);
  const [stats, setStats] = useState<CityStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' } | null>(null);

  const t = translations[currentLang] || translations.en;

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Initial Data Fetch
  const loadAllData = async () => {
    try {
      const [rData, wData, dData, aData, iData, sData] = await Promise.all([
        api.getReports(),
        api.getWorkers(),
        api.getDepartments(),
        api.getAlerts(),
        api.getInsights(),
        api.getStats(),
      ]);
      setReports(rData);
      setWorkers(wData);
      setDepartments(dData);
      setAlerts(aData);
      setInsights(iData);
      setStats(sData);
    } catch (err) {
      console.error('Error initializing city data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Handle Report Created
  const handleReportCreated = (newReport: Report) => {
    setReports((prev) => [newReport, ...prev]);
    setActiveTrackTicket(newReport.ticketNumber);
    showToast(`Ticket ${newReport.ticketNumber} created successfully! Dispatched to ${newReport.category.toUpperCase()} Department.`);
  };

  // Handle Report Updated (by worker or admin)
  const handleReportUpdated = (updatedReport: Report) => {
    setReports((prev) => prev.map((r) => (r.id === updatedReport.id ? updatedReport : r)));
    showToast(`Work order ${updatedReport.ticketNumber} updated to ${updatedReport.status.replace('_', ' ').toUpperCase()}`);
  };

  // Handle Alert Broadcast
  const handleAlertBroadcast = (newAlert: CivicAlert) => {
    setAlerts((prev) => [newAlert, ...prev]);
    showToast(`Broadcast published across ${newAlert.affectedAreas.join(', ')}!`, 'info');
  };

  // Handle Demo Reset
  const handleResetDemo = async () => {
    if (window.confirm('Reset all demo complaints and field worker assignments back to initial sample state?')) {
      setIsLoading(true);
      await api.resetDemoData();
      await loadAllData();
      showToast('Civic sample database reset to baseline.');
    }
  };

  // Handle Tracking a Ticket from any view
  const handleSelectTrack = (ticketNumber: string) => {
    setActiveTrackTicket(ticketNumber);
    if (currentRole !== 'citizen') {
      setCurrentRole('citizen');
    }
    setCitizenTab('track');
  };

  const activeEmergencyAlert = alerts.find((a) => a.type === 'emergency' || a.type === 'warning')?.message;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-sky-500/20 animate-bounce">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <div className="text-center space-y-1">
          <h2 className="text-lg font-bold">Connecting to CityOS Municipal Network...</h2>
          <p className="text-xs text-slate-400">Loading civic telemetry, worker rosters, and municipal map coordinates.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col antialiased selection:bg-sky-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-slate-900 text-white border border-slate-700 shadow-2xl rounded-2xl px-4 py-3 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Global Navbar */}
      <Navbar
        currentRole={currentRole}
        onSelectRole={setCurrentRole}
        currentLang={currentLang}
        onSelectLang={setCurrentLang}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        onOpenDocs={() => setIsDocsOpen(true)}
        onResetDemo={handleResetDemo}
        activeEmergencyAlert={activeEmergencyAlert}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* ================= CITIZEN PERSONA ================= */}
        {currentRole === 'citizen' && (
          <div className="space-y-6">
            {/* Citizen Secondary Nav Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
              <button
                id="tab-citizen-home"
                onClick={() => setCitizenTab('home')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                  citizenTab === 'home'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                🏠 Home
              </button>

              <button
                id="tab-citizen-report"
                onClick={() => setIsReportModalOpen(true)}
                className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 shadow-xs"
              >
                📝 {t.reportProblem}
              </button>

              <button
                id="tab-citizen-near"
                onClick={() => setCitizenTab('near')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                  citizenTab === 'near'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                📍 {t.problemsNearMe}
              </button>

              <button
                id="tab-citizen-track"
                onClick={() => setCitizenTab('track')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                  citizenTab === 'track'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                🔎 {t.trackMyReport}
              </button>

              <button
                id="tab-citizen-alerts"
                onClick={() => setCitizenTab('alerts')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                  citizenTab === 'alerts'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                🚨 {t.importantAlerts} ({alerts.length})
              </button>
            </div>

            {/* Tab Views */}
            {citizenTab === 'home' && (
              <CitizenHome
                onNavigateTab={(tab) => {
                  if (tab === 'report') setIsReportModalOpen(true);
                  else setCitizenTab(tab);
                }}
                onSelectReportToTrack={handleSelectTrack}
                reports={reports}
                alerts={alerts}
                stats={stats}
                currentLang={currentLang}
              />
            )}

            {citizenTab === 'near' && (
              <NearbyProblemsView
                reports={reports}
                onSelectReportToTrack={handleSelectTrack}
                onOpenReportModal={() => setIsReportModalOpen(true)}
                currentLang={currentLang}
              />
            )}

            {citizenTab === 'track' && (
              <TrackReportView
                initialTicketId={activeTrackTicket}
                onOpenReportModal={() => setIsReportModalOpen(true)}
                currentLang={currentLang}
              />
            )}

            {citizenTab === 'alerts' && (
              <AlertsAndUpdatesView
                alerts={alerts}
                resolvedReports={reports.filter((r) => r.status === 'resolved')}
                onSelectReportToTrack={handleSelectTrack}
                currentLang={currentLang}
              />
            )}
          </div>
        )}

        {/* ================= FIELD WORKER PERSONA ================= */}
        {currentRole === 'worker' && (
          <WorkerView
            reports={reports}
            workers={workers}
            onReportUpdated={handleReportUpdated}
            currentLang={currentLang}
          />
        )}

        {/* ================= CITY ADMINISTRATOR PERSONA ================= */}
        {currentRole === 'admin' && (
          <AdminDashboard
            reports={reports}
            workers={workers}
            departments={departments}
            stats={stats}
            insights={insights}
            alerts={alerts}
            onReportUpdated={handleReportUpdated}
            onAlertBroadcast={handleAlertBroadcast}
            onRefreshAll={loadAllData}
            onSelectTrack={handleSelectTrack}
            currentLang={currentLang}
          />
        )}
      </main>

      {/* Citizen Report Modal */}
      <ReportProblemModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onReportCreated={(rep) => {
          handleReportCreated(rep);
        }}
        currentLang={currentLang}
      />

      {/* Floating AI Municipal Assistant */}
      <AIAssistantDrawer
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        currentRole={currentRole}
      />

      {/* Portfolio & Architecture Specs Modal */}
      <DocsAndPortfolioModal
        isOpen={isDocsOpen}
        onClose={() => setIsDocsOpen(false)}
      />

      {/* Simple Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-xs mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 CityOS Platform. Digital Municipal Governance System.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <button onClick={() => setIsDocsOpen(true)} className="hover:text-white transition">
              System Architecture
            </button>
            <span>•</span>
            <button onClick={() => setCurrentRole('citizen')} className="hover:text-white transition">
              Citizen Portal
            </button>
            <span>•</span>
            <button onClick={() => setCurrentRole('worker')} className="hover:text-white transition">
              Worker Field Crew
            </button>
            <span>•</span>
            <button onClick={() => setCurrentRole('admin')} className="hover:text-white transition">
              Command Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

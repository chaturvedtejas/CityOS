import React, { useEffect, useState } from 'react';
import {
  Search,
  CheckCircle2,
  Clock,
  UserCheck,
  HardHat,
  MapPin,
  Camera,
  Calendar,
  ThumbsUp,
  AlertCircle,
  ExternalLink,
  Shield,
  Construction,
  Lightbulb,
  Trash2,
  Droplets,
  TrafficCone,
  Trees,
  Building2,
  HelpCircle,
  Loader2,
} from 'lucide-react';
import { Report, ProblemCategory, ProblemStatus } from '../../types';
import { Photo } from '../Photo';
import { api, hasVoted } from '../../services/api';
import { SupportedLanguage, translations } from '../../i18n';

interface TrackReportViewProps {
  initialTicketId?: string;
  onOpenReportModal: () => void;
  onUpvoted: (id: string, upvotes: number) => void;
  currentLang: SupportedLanguage;
}

const statusSteps: Array<{ key: ProblemStatus; label: string; icon: React.ElementType }> = [
  { key: 'reported', label: 'Reported', icon: Clock },
  { key: 'reviewed', label: 'Being Reviewed', icon: UserCheck },
  { key: 'assigned', label: 'Assigned', icon: HardHat },
  { key: 'in_progress', label: 'Work Started', icon: Construction },
  { key: 'resolved', label: 'Resolved', icon: CheckCircle2 },
];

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

export const TrackReportView: React.FC<TrackReportViewProps> = ({
  initialTicketId = '',
  onOpenReportModal,
  onUpvoted,
  currentLang,
}) => {
  const t = translations[currentLang] || translations.en;

  const [searchQuery, setSearchQuery] = useState<string>(initialTicketId || 'CITY-2026-001245');
  const [activeReport, setActiveReport] = useState<Report | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [userUpvoted, setUserUpvoted] = useState<boolean>(false);
  const [feedbackGiven, setFeedbackGiven] = useState<boolean>(false);

  // Quick search
  const handleSearch = async (ticketToSearch?: string) => {
    const query = ticketToSearch || searchQuery;
    if (!query.trim()) return;

    setIsLoading(true);
    setErrorMessage('');
    try {
      const report = await api.getReportById(query.trim());
      setActiveReport(report);
      setUserUpvoted(hasVoted(report.id));
      setFeedbackGiven(false);
    } catch (err: any) {
      setActiveReport(null);
      setErrorMessage(err.message || `No municipal report found matching "${query}".`);
    } finally {
      setIsLoading(false);
    }
  };

  // Show the chosen ticket right away
  useEffect(() => {
    handleSearch(initialTicketId);
  }, []);

  // Upvote
  const handleUpvote = async () => {
    if (!activeReport || userUpvoted) return;
    try {
      const res = await api.upvoteReport(activeReport.id);
      setActiveReport({ ...activeReport, upvotes: res.upvotes });
      setUserUpvoted(true);
      onUpvoted(activeReport.id, res.upvotes);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Helper to determine active step index in lifecycle
  const getStepIndex = (status: ProblemStatus): number => {
    const order: ProblemStatus[] = ['reported', 'reviewed', 'assigned', 'in_progress', 'resolved'];
    return order.indexOf(status);
  };

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200">
        <div className="max-w-2xl mx-auto text-center space-y-2">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Track Your Report Lifecycle
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Enter your unique Ticket ID (e.g. <span className="font-mono font-bold text-sky-600">CITY-2026-001245</span>) to see real-time updates and proof of completion.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="flex items-center gap-2 pt-3"
          >
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter Ticket ID (e.g. CITY-2026-001245)..."
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 pl-10 focus:outline-none focus:border-sky-500 focus:bg-white text-slate-900 font-mono"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl flex items-center gap-2 shadow-sm transition shrink-0"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>Track</span>
            </button>
          </form>

          {/* Quick preset lookup links for demo */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2 text-xs text-slate-500">
            <span>Try sample tickets:</span>
            {['CITY-2026-001245', 'CITY-2026-001246', 'CITY-2026-001249'].map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSearchQuery(id);
                  handleSearch(id);
                }}
                className="font-mono text-sky-600 hover:text-sky-800 hover:underline px-1 py-0.5"
              >
                {id}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error display */}
      {errorMessage && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-center max-w-lg mx-auto">
          <AlertCircle className="w-6 h-6 text-rose-500 mx-auto mb-1" />
          <p className="text-xs font-semibold text-rose-800">{errorMessage}</p>
        </div>
      )}

      {/* Report Details Card */}
      {activeReport && (
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden space-y-6">
          {/* Top Ticket Header Banner */}
          <div className="bg-slate-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold text-sm bg-sky-500/20 text-sky-300 border border-sky-500/30 px-2.5 py-0.5 rounded-lg">
                  {activeReport.ticketNumber}
                </span>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-lg uppercase tracking-wide ${
                    activeReport.priority === 'critical'
                      ? 'bg-rose-500 text-white'
                      : activeReport.priority === 'high'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-emerald-500 text-slate-950'
                  }`}
                >
                  {activeReport.priority} Priority
                </span>
                <span className="text-xs text-slate-400">
                  Target SLA: {activeReport.slaHours} Hours
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mt-2">
                {activeReport.title}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>{activeReport.location.address} ({activeReport.location.area})</span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleUpvote}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                  userUpvoted
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{userUpvoted ? 'Corroborated!' : 'I see this too'}</span>
                <span className="bg-slate-950/50 px-1.5 py-0.2 rounded text-[10px] font-mono">
                  {activeReport.upvotes}
                </span>
              </button>
            </div>
          </div>

          {/* 5-Step Visual Lifecycle Timeline */}
          <div className="px-6 py-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
              Resolution Progress Status
            </h4>

            <div className="relative flex items-center justify-between max-w-3xl mx-auto">
              {/* Connecting Background Line */}
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 z-0" />
              {/* Active Colored Progress Line */}
              <div
                className="absolute top-1/2 left-0 h-1 bg-sky-600 -translate-y-1/2 z-0 transition-all duration-500"
                style={{
                  width: `${(getStepIndex(activeReport.status) / (statusSteps.length - 1)) * 100}%`,
                }}
              />

              {statusSteps.map((step, idx) => {
                const isCurrent = activeReport.status === step.key;
                const isPast = getStepIndex(activeReport.status) >= idx;
                const Icon = step.icon;

                return (
                  <div key={step.key} className="relative z-10 flex flex-col items-center">
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all shadow-sm ${
                        isCurrent
                          ? 'bg-sky-600 text-white ring-4 ring-sky-100 scale-110'
                          : isPast
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white border-2 border-slate-300 text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span
                      className={`text-[10px] sm:text-xs font-bold mt-2 text-center max-w-[70px] sm:max-w-none ${
                        isCurrent
                          ? 'text-sky-700 font-extrabold'
                          : isPast
                          ? 'text-slate-800'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Photo Verification & Details Grid */}
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100">
            {/* Left: Photos (Citizen Reported vs Proof of Resolution) */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Photographic Record
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Original Citizen Photo */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <div className="bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700 flex items-center justify-between border-b border-slate-200">
                    <span>1. Citizen Photo</span>
                    <span className="text-slate-400">At Reporting</span>
                  </div>
                  <div className="h-40 bg-slate-900">
                    <Photo
                      src={activeReport.photoUrl}
                      alt="Citizen report"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* Worker Proof of Completion Photo */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <div className="bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700 flex items-center justify-between border-b border-slate-200">
                    <span>2. Resolution Proof</span>
                    <span className={activeReport.proofOfWorkPhotoUrl ? 'text-emerald-600 font-bold' : 'text-slate-400'}>
                      {activeReport.proofOfWorkPhotoUrl ? 'Added ✓' : 'Pending'}
                    </span>
                  </div>
                  <div className="h-40 bg-slate-900 flex items-center justify-center text-center p-4">
                    {activeReport.proofOfWorkPhotoUrl ? (
                      <Photo
                        src={activeReport.proofOfWorkPhotoUrl}
                        alt="Resolution proof"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-slate-400 text-xs space-y-1">
                        <Camera className="w-6 h-6 mx-auto text-slate-600" />
                        <p>Proof photo will be uploaded upon field completion</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {activeReport.completionNotes && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-950">
                  <span className="font-bold block mb-1">Field Specialist Completion Notes:</span>
                  <p>{activeReport.completionNotes}</p>
                </div>
              )}
            </div>

            {/* Right: Detailed Audit Trail & Timeline */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Audit History & Municipal Actions
                </h4>
                {activeReport.assignedWorkerName && (
                  <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                    Assigned Worker: {activeReport.assignedWorkerName}
                  </span>
                )}
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {activeReport.timeline.map((event, idx) => (
                  <div key={event.id || idx} className="flex items-start gap-3 text-xs">
                    <div className="w-6 h-6 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center shrink-0 font-bold text-[11px] mt-0.5">
                      {idx + 1}
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 capitalize">
                          {event.status.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(event.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-slate-700 text-[11px]">{event.note}</p>
                      <span className="text-[10px] text-slate-500 block">
                        Actor: {event.actor}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Citizen feedback rating */}
              {activeReport.status === 'resolved' && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-center space-y-2">
                  <p className="font-bold text-slate-800">Was this civic issue resolved to your satisfaction?</p>
                  {!feedbackGiven ? (
                    <div className="flex justify-center gap-3">
                      <button
                        onClick={() => setFeedbackGiven(true)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition"
                      >
                        👍 Yes, satisfied
                      </button>
                      <button
                        onClick={() => setFeedbackGiven(true)}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs px-3 py-1.5 rounded-lg transition"
                      >
                        👎 Needs more work
                      </button>
                    </div>
                  ) : (
                    <span className="text-emerald-700 font-bold text-xs">
                      ✓ Thank you for keeping our city accountable!
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

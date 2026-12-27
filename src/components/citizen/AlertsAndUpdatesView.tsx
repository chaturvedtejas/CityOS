import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Calendar,
  MapPin,
  Clock,
  ShieldAlert,
  ArrowRight,
  Info,
  Wrench,
  Sparkles,
} from 'lucide-react';
import { CivicAlert, Report } from '../../types';
import { Photo } from '../Photo';
import { SupportedLanguage, translations } from '../../i18n';

interface AlertsAndUpdatesViewProps {
  alerts: CivicAlert[];
  resolvedReports: Report[];
  onSelectReportToTrack: (ticketNumber: string) => void;
  currentLang: SupportedLanguage;
}

export const AlertsAndUpdatesView: React.FC<AlertsAndUpdatesViewProps> = ({
  alerts,
  resolvedReports,
  onSelectReportToTrack,
  currentLang,
}) => {
  const t = translations[currentLang] || translations.en;
  const [activeTab, setActiveTab] = useState<'alerts' | 'updates'>('alerts');

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Citywide Alerts & Completed Improvements
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Verified municipal advisories, emergency alerts, and transparent records of resolved civic works.
            </p>
          </div>

          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
            <button
              onClick={() => setActiveTab('alerts')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === 'alerts'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span>Active Advisories ({alerts.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('updates')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === 'updates'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Recent Fixes ({resolvedReports.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: IMPORTANT ALERTS */}
      {activeTab === 'alerts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((alert) => {
            const isWarning = alert.type === 'warning';
            const isMaintenance = alert.type === 'maintenance';
            const isEmergency = alert.type === 'emergency';

            const borderColor = isEmergency
              ? 'border-rose-400 bg-rose-50/50'
              : isWarning
              ? 'border-amber-300 bg-amber-50/40'
              : 'border-sky-300 bg-sky-50/40';

            const badgeColor = isEmergency
              ? 'bg-rose-500 text-white'
              : isWarning
              ? 'bg-amber-500 text-slate-950'
              : 'bg-sky-500 text-white';

            return (
              <div
                key={alert.id}
                className={`rounded-2xl p-5 border shadow-xs transition space-y-3 ${borderColor}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-lg uppercase tracking-wider ${badgeColor}`}>
                      {alert.type}
                    </span>
                    {alert.isSimulated && (
                      <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                        Simulated Notice
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3" />
                    {new Date(alert.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900">{alert.title}</h3>
                  <p className="text-xs text-slate-700 mt-1 leading-relaxed">{alert.message}</p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-600">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold">{alert.affectedAreas.join(', ')}</span>
                  </div>
                  <span className="text-slate-400 text-[10px]">
                    Valid until {new Date(alert.validUntil).toLocaleDateString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: RECENTLY COMPLETED RESOLUTIONS */}
      {activeTab === 'updates' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resolvedReports.map((report) => (
              <div
                key={report.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-lg">
                      {report.ticketNumber}
                    </span>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      RESOLVED
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Fixed: {report.resolvedAt ? new Date(report.resolvedAt).toLocaleDateString() : 'Today'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900">{report.title}</h3>

                {/* Before vs After Photo comparison if proof exists */}
                {report.photoUrl && report.proofOfWorkPhotoUrl && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="rounded-lg overflow-hidden border border-slate-200">
                      <span className="text-[10px] font-bold bg-slate-900 text-white block px-2 py-0.5">
                        1. Reported Issue
                      </span>
                      <Photo src={report.photoUrl} alt="Reported" className="w-full h-28 object-cover" />
                    </div>
                    <div className="rounded-lg overflow-hidden border border-slate-200">
                      <span className="text-[10px] font-bold bg-emerald-700 text-white block px-2 py-0.5">
                        2. After the repair
                      </span>
                      <Photo
                        src={report.proofOfWorkPhotoUrl}
                        alt="Completed"
                        className="w-full h-28 object-cover"
                      />
                    </div>
                  </div>
                )}

                {report.completionNotes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-800">Resolution Summary: </span>
                    {report.completionNotes}
                  </p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{report.location.address}</span>
                  </span>
                  <button
                    onClick={() => onSelectReportToTrack(report.ticketNumber)}
                    className="text-xs font-bold text-sky-600 hover:text-sky-800 flex items-center gap-1"
                  >
                    <span>View Audit Trail</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

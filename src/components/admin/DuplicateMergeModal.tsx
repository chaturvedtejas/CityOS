import React, { useState } from 'react';
import {
  X,
  GitMerge,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Sparkles,
  Loader2,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { Report } from '../../types';
import { api } from '../../services/api';

interface DuplicateMergeModalProps {
  primaryReport: Report;
  allReports: Report[];
  isOpen: boolean;
  onClose: () => void;
  onMerged: () => void;
}

export const DuplicateMergeModal: React.FC<DuplicateMergeModalProps> = ({
  primaryReport,
  allReports,
  isOpen,
  onClose,
  onMerged,
}) => {
  const [selectedDuplicateId, setSelectedDuplicateId] = useState<string>('');
  const [reason, setReason] = useState<string>('Geographic proximity and identical defect symptom corroborated by citizens.');
  const [isMerging, setIsMerging] = useState<boolean>(false);

  if (!isOpen) return null;

  // Find candidate duplicate reports (same category or nearby area)
  const candidateDuplicates = allReports.filter(
    (r) => r.id !== primaryReport.id && (r.category === primaryReport.category || r.location.area === primaryReport.location.area)
  );

  const handleMerge = async () => {
    if (!selectedDuplicateId) {
      alert('Please select a duplicate report to merge into this master ticket.');
      return;
    }
    setIsMerging(true);
    try {
      await api.mergeDuplicateReport(primaryReport.id, selectedDuplicateId, reason);
      onMerged();
      onClose();
    } catch (err: any) {
      alert('Merge failed: ' + err.message);
    } finally {
      setIsMerging(false);
    }
  };

  const selectedDupReport = candidateDuplicates.find((r) => r.id === selectedDuplicateId);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white text-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-indigo-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold">
              <GitMerge className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold">AI Duplicate Complaint Consolidation</h2>
              <p className="text-xs text-indigo-300">Merge multiple citizen complaints into single master work order</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-indigo-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Master Primary Report Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              Master Ticket (Will absorb upvotes & duplicate reference)
            </span>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-sky-700">{primaryReport.ticketNumber}</span>
              <span className="text-xs bg-sky-100 text-sky-800 px-2 py-0.5 rounded font-bold uppercase">{primaryReport.category}</span>
            </div>
            <h4 className="text-sm font-bold text-slate-900">{primaryReport.title}</h4>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{primaryReport.location.address} ({primaryReport.location.area})</span>
            </p>
          </div>

          {/* Candidate Duplicate Selector */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Select Duplicate Incident Report to Merge:
            </label>
            {candidateDuplicates.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No similar incidents found in same sector.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {candidateDuplicates.map((dup) => {
                  const isSelected = selectedDuplicateId === dup.id;
                  return (
                    <div
                      key={dup.id}
                      onClick={() => setSelectedDuplicateId(dup.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition text-xs ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-indigo-900">{dup.ticketNumber}</span>
                        <span className="text-slate-500 text-[11px]">{dup.location.area}</span>
                      </div>
                      <p className="font-semibold text-slate-800 mt-1">{dup.title}</p>
                      <p className="text-slate-500 text-[11px] truncate">{dup.location.address}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reason Input */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Consolidation Audit Reason
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="pt-2 flex justify-between items-center">
            <button
              type="button"
              onClick={onClose}
              className="text-slate-600 hover:text-slate-900 text-xs font-semibold px-4 py-2"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleMerge}
              disabled={isMerging || !selectedDuplicateId}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition"
            >
              {isMerging ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitMerge className="w-4 h-4" />}
              <span>Execute One-Click Merge</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

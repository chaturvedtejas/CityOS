import React, { useState } from 'react';
import {
  X,
  MapPin,
  Camera,
  CheckCircle2,
  Play,
  Upload,
  AlertCircle,
  Clock,
  Send,
  Loader2,
  FileCheck,
} from 'lucide-react';
import { Report, ProblemStatus } from '../../types';
import { Photo, readPhoto } from '../Photo';
import { api } from '../../services/api';

interface TaskDetailModalProps {
  report: Report;
  isOpen: boolean;
  onClose: () => void;
  onTaskUpdated: (updatedReport: Report) => void;
  workerName: string;
}

const sampleCompletionPhotos = [
  {
    name: 'Asphalt Pothole Patch Complete',
    url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&auto=format&fit=crop&q=80',
    notes: 'Hot-mix asphalt laid and compacted with vibratory roller. Safety barricades removed.',
  },
  {
    name: 'Streetlight Fixture Replaced',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&auto=format&fit=crop&q=80',
    notes: 'Replaced burnt LED ballast and rewired line connection. Photocell sensor verified active.',
  },
  {
    name: 'Pipeline Valve Repaired',
    url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&auto=format&fit=crop&q=80',
    notes: 'Damaged high-pressure coupler replaced with ductile iron sleeve. Pressure tested at 6 bar.',
  },
  {
    name: 'Waste Cleared & Sanitized',
    url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600&auto=format&fit=crop&q=80',
    notes: '3.2 metric tons of debris cleared with compact loader. Lime bleaching powder applied.',
  },
];

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  report,
  isOpen,
  onClose,
  onTaskUpdated,
  workerName,
}) => {
  const [status, setStatus] = useState<ProblemStatus>(report.status);
  const [proofPhotoUrl, setProofPhotoUrl] = useState<string>(report.proofOfWorkPhotoUrl || '');
  const [completionNotes, setCompletionNotes] = useState<string>(report.completionNotes || '');
  const [interimNote, setInterimNote] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleStartWork = async () => {
    setIsUpdating(true);
    try {
      const updated = await api.updateReport(report.id, {
        status: 'in_progress',
        actorName: `Worker (${workerName})`,
        note: `Field technician ${workerName} arrived on site and commenced remediation.`,
      });
      setStatus('in_progress');
      onTaskUpdated(updated);
    } catch (err: any) {
      alert('Failed to update task status: ' + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddInterimNote = async () => {
    if (!interimNote.trim()) return;
    setIsUpdating(true);
    try {
      const updated = await api.updateReport(report.id, {
        actorName: `Worker (${workerName})`,
        note: interimNote.trim(),
      });
      setInterimNote('');
      onTaskUpdated(updated);
    } catch (err: any) {
      alert('Failed to log note: ' + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCompleteWork = async () => {
    if (!completionNotes.trim()) {
      alert('Please provide completion details/notes.');
      return;
    }
    setIsUpdating(true);
    try {
      const updated = await api.updateReport(report.id, {
        status: 'resolved',
        proofOfWorkPhotoUrl: proofPhotoUrl || undefined,
        completionNotes: completionNotes.trim(),
        actorName: `Worker (${workerName})`,
        note: `Work completed by ${workerName}${proofPhotoUrl ? ', with a photo' : ''}.`,
      });
      setStatus('resolved');
      onTaskUpdated(updated);
      onClose();
    } catch (err: any) {
      alert('Failed to complete task: ' + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white text-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-amber-600 text-slate-950 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-black bg-slate-950 text-amber-400 px-2 py-0.5 rounded">
              {report.ticketNumber}
            </span>
            <h2 className="text-base font-extrabold text-white truncate">
              Task Work Order
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-950 hover:text-white p-1 rounded-lg hover:bg-amber-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Title & Priority Badge */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${
                  report.priority === 'critical'
                    ? 'bg-rose-100 text-rose-800'
                    : report.priority === 'high'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {report.priority} Priority
              </span>
              <span className="text-xs text-slate-500 font-medium">
                SLA Target: {report.slaHours}h
              </span>
              <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded uppercase">
                Status: {status.replace('_', ' ')}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">{report.title}</h3>
            <p className="text-xs text-slate-600">{report.description}</p>
          </div>

          {/* Location & Navigation */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <span className="font-bold text-slate-700 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-sky-600" />
                <span>{report.location.address}</span>
              </span>
              {report.location.landmark && (
                <p className="text-slate-500 text-[11px]">Landmark: {report.location.landmark}</p>
              )}
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${report.location.lat},${report.location.lng}`}
              target="_blank"
              rel="noreferrer"
              className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shrink-0 transition"
            >
              <span>GPS Directions</span>
            </a>
          </div>

          {/* Citizen Photo Record */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
              Citizen Reported Defect Photo
            </span>
            <div className="h-44 rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
              <Photo src={report.photoUrl} alt="Reported issue" className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Action Step 1: Start Work */}
          {status !== 'in_progress' && status !== 'resolved' && (
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-sky-950">Ready to begin repair work?</h4>
                <p className="text-[11px] text-sky-700">Click to notify citizen that worker is on-site.</p>
              </div>
              <button
                type="button"
                onClick={handleStartWork}
                disabled={isUpdating}
                className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition"
              >
                {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>Start Work</span>
              </button>
            </div>
          )}

          {/* Action Step 2: Upload Proof & Complete Task */}
          {status === 'in_progress' && (
            <div className="bg-emerald-50/70 border border-emerald-300 rounded-2xl p-4 sm:p-5 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Resolution & Photographic Verification
                </h4>
                <p className="text-[11px] text-emerald-800 mt-0.5">
                  Provide completed repair proof and field notes to close this work order.
                </p>
              </div>

              {/* Preset completion photo selector */}
              <div>
                <span className="text-[11px] font-bold text-slate-700 block mb-1.5">
                  Photo of the repair (or a sample, to try the app):
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {sampleCompletionPhotos.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setProofPhotoUrl(preset.url);
                        setCompletionNotes(preset.notes);
                      }}
                      className={`text-left p-2 rounded-lg border text-xs transition ${
                        proofPhotoUrl === preset.url
                          ? 'bg-white border-emerald-600 ring-1 ring-emerald-600 text-emerald-950 font-bold'
                          : 'bg-white/60 border-slate-200 text-slate-700'
                      }`}
                    >
                      <p className="truncate font-semibold">{preset.name}</p>
                    </button>
                  ))}
                </div>
              </div>

              <label className="cursor-pointer inline-flex items-center gap-1.5 bg-white border border-emerald-600 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-lg">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      setProofPhotoUrl(await readPhoto(file));
                    } catch (err: any) {
                      alert(err.message);
                    }
                  }}
                />
              </label>

              {/* Proof Photo Preview */}
              <div className="h-36 rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                <Photo src={proofPhotoUrl} alt="Proof" className="w-full h-full object-cover" />
              </div>

              {/* Completion Notes */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Field Remediation Summary & Materials Used *
                </label>
                <textarea
                  rows={2}
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  placeholder="e.g. Cleared obstruction, welded guardrail, replaced wiring..."
                  className="w-full text-xs bg-white border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600 text-slate-900"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleCompleteWork}
                  disabled={isUpdating}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-md transition"
                >
                  {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCheck className="w-4 h-4" />}
                  <span>Mark Task Resolved & Submit Proof</span>
                </button>
              </div>
            </div>
          )}

          {/* Already Resolved State */}
          {status === 'resolved' && (
            <div className="bg-emerald-100 border border-emerald-300 rounded-xl p-4 text-emerald-950 text-xs space-y-1 text-center font-semibold">
              <CheckCircle2 className="w-6 h-6 text-emerald-700 mx-auto" />
              <p className="font-bold text-sm">Work Order Fully Resolved</p>
              <p className="text-slate-600">{report.completionNotes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

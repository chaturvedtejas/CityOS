import React, { useState } from 'react';
import {
  HardHat,
  CheckCircle2,
  Clock,
  MapPin,
  Filter,
  ArrowRight,
  Phone,
  Radio,
  Play,
  Check,
  AlertTriangle,
  Layers,
  ChevronRight,
  Construction,
  Lightbulb,
  Trash2,
  Droplets,
  TrafficCone,
  Shield,
} from 'lucide-react';
import { Report, Worker } from '../../types';
import { Photo } from '../Photo';
import { TaskDetailModal } from './TaskDetailModal';
import { SupportedLanguage, translations } from '../../i18n';

interface WorkerViewProps {
  reports: Report[];
  workers: Worker[];
  onReportUpdated: (report: Report) => void;
  currentLang: SupportedLanguage;
}

export const WorkerView: React.FC<WorkerViewProps> = ({
  reports,
  workers,
  onReportUpdated,
  currentLang,
}) => {
  const t = translations[currentLang] || translations.en;

  // Selected Worker in Field (Default to Kavita Sundaram / Roads or Rajesh Kumar / Sanitation)
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>(workers[0]?.id || 'w-1');
  const [activeFilter, setActiveFilter] = useState<'all' | 'in_progress' | 'critical' | 'resolved'>('all');
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [selectedTask, setSelectedTask] = useState<Report | null>(null);

  const activeWorker = workers.find((w) => w.id === selectedWorkerId) || workers[0];

  // Worker's assigned or relevant department tasks
  const workerTasks = reports.filter((r) => {
    // Show tasks assigned directly to this worker OR unassigned in their department
    if (r.assignedWorkerId === activeWorker?.id) return true;
    if (!r.assignedWorkerId && r.departmentId === activeWorker?.departmentId) return true;
    return false;
  });

  // Filter tasks
  const filteredTasks = workerTasks.filter((task) => {
    if (activeFilter === 'in_progress') return task.status === 'in_progress';
    if (activeFilter === 'critical') return task.priority === 'critical' && task.status !== 'resolved';
    if (activeFilter === 'resolved') return task.status === 'resolved';
    return true;
  });

  const inProgressCount = workerTasks.filter((t) => t.status === 'in_progress').length;
  const criticalCount = workerTasks.filter((t) => t.priority === 'critical' && t.status !== 'resolved').length;
  const resolvedCount = workerTasks.filter((t) => t.status === 'resolved').length;

  return (
    <div className="space-y-6">
      {/* Worker Identity & Status Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-xl shadow-lg shadow-amber-500/20">
            <HardHat className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-bold">{activeWorker?.name || 'Field Technician'}</h2>
              <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] uppercase font-extrabold px-2 py-0.5 rounded">
                Field worker
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
              <span>{activeWorker?.departmentName}</span>
              <span>•</span>
              <span className="flex items-center gap-1 font-mono text-slate-300">
                <Phone className="w-3 h-3 text-slate-400" />
                {activeWorker?.phone}
              </span>
            </p>
          </div>
        </div>

        {/* Worker Switcher & Duty Toggle */}
        <div className="flex items-center gap-3">
          <select
            value={selectedWorkerId}
            onChange={(e) => setSelectedWorkerId(e.target.value)}
            className="bg-slate-800 text-xs font-semibold text-white border border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            {workers.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.departmentName?.split(' ')[0]})
              </option>
            ))}
          </select>

          <button
            onClick={() => setIsOnline(!isOnline)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition border ${
              isOnline
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-white animate-pulse' : 'bg-slate-500'}`} />
            <span>{isOnline ? 'On Duty' : 'Off Duty'}</span>
          </button>
        </div>
      </div>

      {/* Task Filters & Counts Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveFilter('all')}
          className={`p-4 rounded-xl border text-left transition ${
            activeFilter === 'all'
              ? 'bg-amber-500 text-slate-950 border-amber-500 font-bold shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-80 block">All Queue</span>
          <p className="text-2xl font-extrabold mt-0.5">{workerTasks.length}</p>
        </button>

        <button
          onClick={() => setActiveFilter('in_progress')}
          className={`p-4 rounded-xl border text-left transition ${
            activeFilter === 'in_progress'
              ? 'bg-sky-600 text-white border-sky-600 font-bold shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-80 block">In Progress</span>
          <p className="text-2xl font-extrabold mt-0.5">{inProgressCount}</p>
        </button>

        <button
          onClick={() => setActiveFilter('critical')}
          className={`p-4 rounded-xl border text-left transition ${
            activeFilter === 'critical'
              ? 'bg-rose-600 text-white border-rose-600 font-bold shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-80 block">Critical Urgent</span>
          <p className="text-2xl font-extrabold mt-0.5">{criticalCount}</p>
        </button>

        <button
          onClick={() => setActiveFilter('resolved')}
          className={`p-4 rounded-xl border text-left transition ${
            activeFilter === 'resolved'
              ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-80 block">Completed Today</span>
          <p className="text-2xl font-extrabold mt-0.5">{resolvedCount}</p>
        </button>
      </div>

      {/* Field Work Orders Task Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Active Field Work Orders ({filteredTasks.length})
          </h3>
          <span className="text-xs text-slate-500">Tap work order to inspect, add notes, or upload proof photo</span>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-800">No active work orders in this filter</h4>
            <p className="text-xs text-slate-500 mt-0.5">All municipal tasks have been attended to.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                onClick={() => setSelectedTask(task)}
                className={`bg-white rounded-2xl p-5 border transition-all cursor-pointer shadow-xs hover:shadow-md flex flex-col justify-between space-y-4 ${
                  task.priority === 'critical' && task.status !== 'resolved'
                    ? 'border-rose-300 ring-1 ring-rose-200'
                    : 'border-slate-200 hover:border-amber-400'
                }`}
              >
                <div className="space-y-3">
                  {/* Card Header Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-lg border border-sky-200">
                        {task.ticketNumber}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase ${
                          task.priority === 'critical'
                            ? 'bg-rose-100 text-rose-800'
                            : task.priority === 'high'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded capitalize ${
                        task.status === 'resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : task.status === 'in_progress'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{task.title}</h4>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">{task.description}</p>
                  </div>

                  {/* Photo Thumbnail + Address */}
                  <div className="flex items-center gap-3 pt-1">
                    <Photo
                      src={task.photoUrl}
                      alt="Defect"
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="text-xs space-y-1 truncate">
                      <p className="font-bold text-slate-800 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{task.location.address}</span>
                      </p>
                      <p className="text-slate-500 text-[11px]">Area: {task.location.area}</p>
                      <p className="text-slate-400 text-[10px] flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        SLA Target: {task.slaHours}h
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px]">
                    {task.assignedWorkerName ? `Assigned: ${task.assignedWorkerName}` : 'Unassigned'}
                  </span>
                  <button
                    type="button"
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
                  >
                    <span>Inspect & Update</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Task Detail & Work Order Completion Modal */}
      {selectedTask && (
        <TaskDetailModal
          report={selectedTask}
          isOpen={true}
          onClose={() => setSelectedTask(null)}
          onTaskUpdated={(updated) => {
            onReportUpdated(updated);
            setSelectedTask(null);
          }}
          workerName={activeWorker?.name || 'Field Technician'}
        />
      )}
    </div>
  );
};

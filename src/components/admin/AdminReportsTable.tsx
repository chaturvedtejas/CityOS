import React, { useState } from 'react';
import {
  Search,
  Filter,
  UserCheck,
  GitMerge,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MapPin,
  ExternalLink,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { Report, Worker, Department, ProblemStatus, ProblemPriority } from '../../types';
import { Photo } from '../Photo';
import { api } from '../../services/api';
import { DuplicateMergeModal } from './DuplicateMergeModal';

interface AdminReportsTableProps {
  reports: Report[];
  workers: Worker[];
  departments: Department[];
  onReportUpdated: (updated: Report) => void;
  onRefreshAll: () => void;
  onSelectTrack: (ticketNumber: string) => void;
}

export const AdminReportsTable: React.FC<AdminReportsTableProps> = ({
  reports,
  workers,
  departments,
  onReportUpdated,
  onRefreshAll,
  onSelectTrack,
}) => {
  const [search, setSearch] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');

  // Merge modal state
  const [mergeReport, setMergeReport] = useState<Report | null>(null);

  // Filter logic
  const filtered = reports.filter((r) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchText = `${r.ticketNumber} ${r.title} ${r.location.address} ${r.location.area} ${r.description}`.toLowerCase();
      if (!matchText.includes(q)) return false;
    }
    if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
    if (priorityFilter !== 'all' && r.priority !== priorityFilter) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (departmentFilter !== 'all' && r.departmentId !== departmentFilter) return false;
    return true;
  });

  // Assign worker handler
  const handleAssignWorker = async (reportId: string, workerId: string) => {
    const worker = workers.find((w) => w.id === workerId);
    try {
      const updated = await api.updateReport(reportId, {
        assignedWorkerId: workerId || null,
        status: workerId ? 'assigned' : 'reviewed',
        actorName: 'City Operations Dispatch',
        note: workerId
          ? `Dispatched field worker ${worker?.name || workerId} (${worker?.departmentName || ''}).`
          : 'Worker assignment removed.',
      });
      onReportUpdated(updated);
    } catch (err: any) {
      alert('Failed to assign worker: ' + err.message);
    }
  };

  // Status transition handler
  const handleStatusChange = async (reportId: string, newStatus: ProblemStatus) => {
    try {
      const updated = await api.updateReport(reportId, {
        status: newStatus,
        actorName: 'City Administrator',
        note: `Administrative status override to "${newStatus.replace('_', ' ')}".`,
      });
      onReportUpdated(updated);
    } catch (err: any) {
      alert('Failed to change status: ' + err.message);
    }
  };

  // Priority transition handler
  const handlePriorityChange = async (reportId: string, newPriority: ProblemPriority) => {
    try {
      const updated = await api.updateReport(reportId, {
        priority: newPriority,
        actorName: 'City Administrator',
        note: `Priority level adjusted to "${newPriority.toUpperCase()}".`,
      });
      onReportUpdated(updated);
    } catch (err: any) {
      alert('Failed to update priority: ' + err.message);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Ticket ID, address, area, or description..."
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 pl-9 focus:outline-none focus:border-indigo-500 font-medium text-slate-900"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          </div>

          <span className="text-xs font-semibold text-slate-500 shrink-0">
            Showing {filtered.length} of {reports.length} records
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Categories</option>
              <option value="road">Roads</option>
              <option value="light">Street Light</option>
              <option value="water">Water</option>
              <option value="garbage">Garbage</option>
              <option value="traffic">Traffic</option>
              <option value="safety">Safety</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Priority</label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="reported">Reported</option>
              <option value="reviewed">Under Review</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Department</label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-white font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Ticket & Problem</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Assign Worker</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((report) => (
                <tr key={report.id} className="hover:bg-slate-50/80 transition">
                  {/* Ticket & Details */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-start gap-2.5">
                      <Photo
                        src={report.photoUrl}
                        alt="Thumbnail"
                        className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0 mt-0.5"
                      />
                      <div className="space-y-0.5 max-w-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-sky-700">{report.ticketNumber}</span>
                          <span className="text-[10px] uppercase font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                            {report.category}
                          </span>
                        </div>
                        <p className="font-bold text-slate-900 line-clamp-1">{report.title}</p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          Upvotes: {report.upvotes} • SLA: {report.slaHours}h
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Location */}
                  <td className="px-4 py-3.5">
                    <div className="space-y-0.5 max-w-[180px]">
                      <p className="font-semibold text-slate-800 truncate">{report.location.address}</p>
                      <p className="text-[11px] text-slate-500">{report.location.area}</p>
                    </div>
                  </td>

                  {/* Priority Select */}
                  <td className="px-4 py-3.5">
                    <select
                      value={report.priority}
                      onChange={(e) => handlePriorityChange(report.id, e.target.value as ProblemPriority)}
                      className={`text-[11px] font-bold rounded-lg px-2 py-1 border focus:outline-none cursor-pointer ${
                        report.priority === 'critical'
                          ? 'bg-rose-50 text-rose-800 border-rose-300'
                          : report.priority === 'high'
                          ? 'bg-amber-50 text-amber-800 border-amber-300'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      }`}
                    >
                      <option value="critical">🔴 CRITICAL</option>
                      <option value="high">🟠 HIGH</option>
                      <option value="medium">🟡 MEDIUM</option>
                      <option value="low">🟢 LOW</option>
                    </select>
                  </td>

                  {/* Status Select */}
                  <td className="px-4 py-3.5">
                    <select
                      value={report.status}
                      onChange={(e) => handleStatusChange(report.id, e.target.value as ProblemStatus)}
                      className={`text-[11px] font-bold rounded-lg px-2 py-1 border focus:outline-none cursor-pointer ${
                        report.status === 'resolved'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : report.status === 'in_progress'
                          ? 'bg-sky-50 text-sky-800 border-sky-300'
                          : 'bg-slate-100 text-slate-800 border-slate-300'
                      }`}
                    >
                      <option value="reported">Reported</option>
                      <option value="reviewed">Under Review</option>
                      <option value="assigned">Assigned</option>
                      <option value="in_progress">Work Started</option>
                      <option value="resolved">Resolved ✓</option>
                    </select>
                  </td>

                  {/* Worker Dispatch */}
                  <td className="px-4 py-3.5">
                    <select
                      value={report.assignedWorkerId || ''}
                      onChange={(e) => handleAssignWorker(report.id, e.target.value)}
                      className="text-[11px] bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-slate-800 focus:outline-none focus:border-indigo-500 font-medium max-w-[150px] truncate"
                    >
                      <option value="">-- Unassigned --</option>
                      {workers.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.name} ({w.departmentName?.split(' ')[0]})
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setMergeReport(report)}
                        className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition"
                        title="Merge Duplicates"
                      >
                        <GitMerge className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onSelectTrack(report.ticketNumber)}
                        className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-slate-100 rounded-lg transition"
                        title="View Public Audit Lifecycle"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Duplicate Merge Modal */}
      {mergeReport && (
        <DuplicateMergeModal
          primaryReport={mergeReport}
          allReports={reports}
          isOpen={true}
          onClose={() => setMergeReport(null)}
          onMerged={onRefreshAll}
        />
      )}
    </div>
  );
};

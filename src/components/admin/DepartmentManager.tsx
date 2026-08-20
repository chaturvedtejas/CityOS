import React from 'react';
import {
  Building2,
  Users,
  Clock,
  CheckCircle2,
  Phone,
  Mail,
  Shield,
  Activity,
} from 'lucide-react';
import { Department, Worker, Report } from '../../types';

interface DepartmentManagerProps {
  departments: Department[];
  workers: Worker[];
  reports: Report[];
}

export const DepartmentManager: React.FC<DepartmentManagerProps> = ({
  departments,
  workers,
  reports,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">Municipal Departments & Field Crew Squads</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Staffing allocations, target SLAs, and active task load across city agencies.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map((dept) => {
          const deptWorkers = workers.filter((w) => w.departmentId === dept.id);
          const deptReports = reports.filter((r) => r.departmentId === dept.id);
          const openReports = deptReports.filter((r) => r.status !== 'resolved');
          const resolvedReports = deptReports.filter((r) => r.status === 'resolved');

          return (
            <div
              key={dept.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Department Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug">{dept.name}</h3>
                      <p className="text-[11px] text-slate-500 font-mono">Head: {dept.headOfDepartment}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                    SLA: {dept.avgSlaHours}h
                  </span>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl text-center text-xs">
                  <div>
                    <span className="text-[10px] uppercase text-slate-400 font-bold block">Crew</span>
                    <span className="font-extrabold text-slate-800">{deptWorkers.length}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-slate-400 font-bold block">Active</span>
                    <span className="font-extrabold text-amber-600">{openReports.length}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-slate-400 font-bold block">Fixed</span>
                    <span className="font-extrabold text-emerald-600">{resolvedReports.length}</span>
                  </div>
                </div>

                {/* Worker Roster */}
                <div>
                  <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                    Field Squad Roster ({deptWorkers.length}):
                  </span>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {deptWorkers.map((worker) => (
                      <div
                        key={worker.id}
                        className="text-xs bg-slate-100/70 p-2 rounded-lg flex items-center justify-between"
                      >
                        <div className="truncate">
                          <span className="font-bold text-slate-800">{worker.name}</span>
                          <span className="text-[10px] text-slate-500 block truncate">{worker.role.replace('_', ' ')}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-600 shrink-0">{worker.phone}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Department Contact */}
              <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" />
                  <span>{dept.emergencyContact}</span>
                </span>
                <span className="flex items-center gap-1 truncate max-w-[140px]">
                  <Mail className="w-3 h-3 text-slate-400" />
                  <span className="truncate">{dept.email}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

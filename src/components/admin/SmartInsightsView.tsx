import React, { useState } from 'react';
import {
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  ArrowRight,
  Shield,
  Layers,
  BrainCircuit,
  MapPin,
  Calendar,
} from 'lucide-react';
import { CityInsight, Report } from '../../types';

interface SmartInsightsViewProps {
  insights: CityInsight[];
  reports: Report[];
  onSelectTrack: (ticketNumber: string) => void;
}

export const SmartInsightsView: React.FC<SmartInsightsViewProps> = ({
  insights,
  reports,
  onSelectTrack,
}) => {
  const [selectedInsight, setSelectedInsight] = useState<CityInsight>(insights[0]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 text-white rounded-2xl p-6 shadow-md border border-indigo-800/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI Predictive Urban Intelligence</span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">Civic Hotspots & Predictive Trend Detector</h2>
          <p className="text-xs text-slate-300">
            Synthesizes temporal clusters, monsoon risk zones, repeat infrastructure failures, and recommends proactive budget allocations.
          </p>
        </div>
      </div>

      {/* Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Insight Cards */}
        <div className="space-y-3 lg:col-span-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
            Generated City Insights ({insights.length})
          </span>

          <div className="space-y-3">
            {insights.map((item) => {
              const isSelected = selectedInsight?.id === item.id;
              const isHigh = item.severity === 'high';

              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedInsight(item)}
                  className={`p-4 rounded-2xl border transition cursor-pointer shadow-xs ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase ${
                        isHigh ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.severity} Severity
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">{item.area}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mt-2">{item.title}</h4>
                  <p className="text-[11px] text-slate-600 line-clamp-2 mt-1">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Detailed Deep Dive & Actionable Strategy */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
          {selectedInsight ? (
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">
                    Target Sector: {selectedInsight.area}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Detected: {selectedInsight.createdAt}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-2">{selectedInsight.title}</h3>
                <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                  {selectedInsight.description}
                </p>
              </div>

              {/* Recommended Municipal Action Box */}
              <div className="bg-emerald-50/80 border border-emerald-300 rounded-2xl p-5 space-y-2">
                <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Recommended Operational Action Plan
                </h4>
                <p className="text-xs text-emerald-900 leading-relaxed font-medium">
                  {selectedInsight.actionableRecommendation}
                </p>
              </div>

              {/* Corroborating Field Reports */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-3">
                  Corroborating Incident Data Points ({selectedInsight.relatedReportIds.length})
                </span>

                <div className="space-y-2">
                  {selectedInsight.relatedReportIds.map((repId) => {
                    const r = reports.find((item) => item.id === repId);
                    if (!r) return null;

                    return (
                      <div
                        key={r.id}
                        onClick={() => onSelectTrack(r.ticketNumber)}
                        className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-between text-xs cursor-pointer transition"
                      >
                        <div className="truncate">
                          <span className="font-mono font-bold text-sky-700 mr-2">{r.ticketNumber}</span>
                          <span className="font-semibold text-slate-800">{r.title}</span>
                          <span className="text-slate-500 text-[11px] block truncate">{r.location.address}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs">
              Select an insight on the left to view root cause analysis
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

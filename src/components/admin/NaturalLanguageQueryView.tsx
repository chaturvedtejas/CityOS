import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Search,
  CheckCircle2,
  Database,
  Terminal,
  Clock,
  Loader2,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { api } from '../../services/api';

const samplePrompts = [
  'What are the most frequent citizen complaints in Indiranagar?',
  'Which department has the fastest SLA resolution time?',
  'List all critical open pothole and road hazards requiring immediate dispatch.',
  'How many water pipe burst complaints have been reported this week?',
  'What is the correlation between heavy rainfall and street light failures?',
];

export const NaturalLanguageQueryView: React.FC = () => {
  const [query, setQuery] = useState<string>('');
  const [isQuerying, setIsQuerying] = useState<boolean>(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [dataPoints, setDataPoints] = useState<any[] | null>(null);

  const handleRunQuery = async (queryToRun?: string) => {
    const q = queryToRun || query;
    if (!q.trim()) return;

    setIsQuerying(true);
    setAnswer(null);
    setDataPoints(null);

    try {
      const res = await api.queryNaturalLanguage(q.trim());
      setAnswer(res.answer);
      setDataPoints(res.dataPoints || []);
    } catch (err: any) {
      setAnswer('Query execution encountered an issue. Please try another search phrase.');
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-sm space-y-2">
        <div className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2.5 py-0.5 rounded-full text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          <span>Natural Language Municipal Analytics</span>
        </div>
        <h2 className="text-xl font-extrabold tracking-tight">
          Ask the City Database in Plain English
        </h2>
        <p className="text-xs text-slate-400">
          Query live complaint records, departmental response rates, and geospatial patterns without writing SQL queries.
        </p>

        {/* Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleRunQuery();
          }}
          className="pt-4 flex items-center gap-2"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Which department has the most open high-priority tickets?"
              className="w-full text-xs sm:text-sm bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-10 focus:outline-none focus:border-indigo-400 text-white placeholder-slate-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>

          <button
            type="submit"
            disabled={isQuerying}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl flex items-center gap-2 transition shrink-0"
          >
            {isQuerying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Query</span>
          </button>
        </form>

        {/* Suggested Prompts */}
        <div className="pt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
          <span className="font-semibold text-slate-300">Suggested:</span>
          {samplePrompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setQuery(p);
                handleRunQuery(p);
              }}
              className="bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-[11px] px-2.5 py-1 rounded-lg border border-slate-700/80 transition"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Query Answer Display */}
      {answer && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
            <Sparkles className="w-4 h-4" />
            <span>AI Analytical Synthesis</span>
          </div>

          <div className="text-xs sm:text-sm text-slate-800 leading-relaxed bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 whitespace-pre-line">
            {answer}
          </div>

          {/* Sample Tabular Data Points if returned */}
          {dataPoints && dataPoints.length > 0 && (
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
                Matched Incident Records:
              </span>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-100 font-bold uppercase text-[10px] text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Ticket</th>
                      <th className="px-3 py-2">Title</th>
                      <th className="px-3 py-2">Category</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dataPoints.map((item, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="px-3 py-2 font-mono font-bold text-sky-700">{item.ticketNumber || item.id}</td>
                        <td className="px-3 py-2 font-semibold">{item.title || item.name}</td>
                        <td className="px-3 py-2 uppercase text-[10px]">{item.category || item.area}</td>
                        <td className="px-3 py-2 capitalize">{item.status || 'Active'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

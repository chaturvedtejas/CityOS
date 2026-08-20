import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Code2,
  Cpu,
  Database,
  ShieldCheck,
  Sparkles,
  Layers,
  CheckCircle2,
  ExternalLink,
  Users,
  Award,
} from 'lucide-react';

interface DocsAndPortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DocsAndPortfolioModal: React.FC<DocsAndPortfolioModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeSection, setActiveSection] = useState<'architecture' | 'ai' | 'security' | 'resume'>('architecture');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white text-slate-900 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-slate-200 flex flex-col justify-between">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center font-extrabold text-white">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">CityOS • System Specs & Portfolio Documentation</h2>
              <p className="text-xs text-slate-400">Production architecture, AI triage pipeline, & real-world civic impact</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-slate-100 bg-slate-50/50">
          {[
            { id: 'architecture', label: 'Architecture & Stack', icon: Layers },
            { id: 'ai', label: 'AI Triage & Deduplication', icon: Sparkles },
            { id: 'security', label: 'Data Model & Security', icon: Database },
            { id: 'resume', label: 'Portfolio & Product Value', icon: Award },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id as any)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition ${
                  isSelected
                    ? 'border-sky-600 text-sky-700 bg-white rounded-t-xl'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto max-h-[60vh] space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {/* SECTION 1: ARCHITECTURE */}
          {activeSection === 'architecture' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">System Architecture Overview</h3>
              <p>
                CityOS is built with a resilient, full-stack micro-monolith design prioritizing speed, low latency, and deterministic offline-readiness.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Code2 className="w-4 h-4 text-sky-600" />
                    Frontend Layer (React 19 + TypeScript + Vite)
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-slate-600 text-xs">
                    <li>Multi-persona switching: Citizen, Field Worker, City Operations Administrator.</li>
                    <li>Progressive 5-stage lifecycle state engine with live SLA countdowns.</li>
                    <li>Tailwind CSS v4 with mathematically consistent contrast ratios and accessibility.</li>
                    <li>Multi-lingual localization module supporting Kannada, Hindi, Telugu, Tamil, Marathi, and English.</li>
                  </ul>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    Backend API Layer (Express + TypeScript)
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-slate-600 text-xs">
                    <li>Strict server-side isolation of secrets and Gemini API keys.</li>
                    <li>RESTful `/api/reports`, `/api/departments`, `/api/workers`, and `/api/alerts` endpoints.</li>
                    <li>Real-time duplicate detection engine analyzing geographic radius and semantic text embeddings.</li>
                    <li>Audit trail recorder stamping every status change with timestamps and actor identities.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: AI TRIAGE */}
          {activeSection === 'ai' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">Gemini-Powered Civic Intelligence</h3>
              <p>
                AI is applied pragmatically to eliminate administrative bottlenecks rather than acting as a gimmick:
              </p>

              <div className="space-y-3">
                <div className="p-4 rounded-xl border border-sky-200 bg-sky-50/50 space-y-1">
                  <h4 className="font-bold text-sky-950">1. Smart Multi-Modal Triage (Gemini 3.7 Flash)</h4>
                  <p className="text-xs text-sky-900">
                    When a citizen uploads a photo of a broken pipe or pothole, the model assesses urgency, automatically maps it to the responsible municipal department (Roads, Water, Lighting, etc.), and sets an initial SLA target.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/50 space-y-1">
                  <h4 className="font-bold text-indigo-950">2. Semantic Duplicate Incident Clustering</h4>
                  <p className="text-xs text-indigo-900">
                    Prevents 50 citizens in the same neighborhood from generating 50 separate dispatch tickets for one streetlight. Automatically groups complaints into master tickets while preserving each citizen's corroboration and notification chain.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-1">
                  <h4 className="font-bold text-emerald-950">3. Natural Language SQL & Analytics</h4>
                  <p className="text-xs text-emerald-900">
                    Allows city council members and ward officers to type plain queries (e.g. <em>"Show open critical potholes in Indiranagar"</em>) and receive structured insights.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: SECURITY & DATA MODEL */}
          {activeSection === 'security' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">Data Models, Privacy & Audit Guarantees</h3>
              <p>
                Municipal software requires high trust and transparent accountability:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <h4 className="font-bold text-slate-900">Citizen Privacy Shield</h4>
                  <p className="text-xs text-slate-600">
                    Citizens can choose anonymous submission while still retaining a cryptographic tracking ticket. Personal phone numbers and emails are masked from field workers and only visible to authorized triage officers.
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <h4 className="font-bold text-slate-900">Photographic Proof of Resolution</h4>
                  <p className="text-xs text-slate-600">
                    Tasks cannot be marked as "Resolved" without a timestamped proof-of-work photo and field technician notes, preventing fraudulent closures.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 4: RESUME / PORTFOLIO HIGHLIGHTS */}
          {activeSection === 'resume' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">Portfolio & Product Value Highlights</h3>
              <p>
                CityOS demonstrates end-to-end full-stack mastery, scalable software design, and practical AI application:
              </p>

              <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
                <h4 className="font-bold text-sky-400">Key Engineering Competencies Demonstrated:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Full-Stack Express + React Architecture</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Gemini 3.7 Flash Multi-modal Integration</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Complex Multi-Persona Role-Based UX</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Interactive Recharts Analytics & SLA Monitoring</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Geospatial Vector Map Pin Clustering</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>6-Language Localization Module</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition"
          >
            Close Documentation
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { 
  Building2, 
  User, 
  HardHat, 
  Shield, 
  Globe, 
  RefreshCw, 
  BookOpen, 
  Sparkles, 
  AlertTriangle 
} from 'lucide-react';
import { UserRole } from '../types';
import { SupportedLanguage, supportedLanguages, translations } from '../i18n';

interface NavbarProps {
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  currentLang: SupportedLanguage;
  onSelectLang: (lang: SupportedLanguage) => void;
  onOpenAssistant: () => void;
  onOpenDocs: () => void;
  onResetDemo: () => void;
  activeEmergencyAlert?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onSelectRole,
  currentLang,
  onSelectLang,
  onOpenAssistant,
  onOpenDocs,
  onResetDemo,
  activeEmergencyAlert,
}) => {
  const t = translations[currentLang] || translations.en;

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md border-b border-slate-800">
      {/* Emergency broadcast ticker if alert exists */}
      {activeEmergencyAlert && (
        <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs sm:text-sm font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2 max-w-6xl mx-auto w-full">
            <AlertTriangle className="w-4 h-4 shrink-0 text-slate-950 animate-pulse" />
            <span className="font-bold uppercase tracking-wider text-[11px] bg-slate-950 text-amber-400 px-1.5 py-0.5 rounded">
              ADVISORY
            </span>
            <span className="truncate">{activeEmergencyAlert}</span>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Logo & City Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectRole('citizen')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20 text-white">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-white">CityOS</span>
                <span className="text-[10px] uppercase font-bold tracking-widest bg-sky-500/20 text-sky-300 border border-sky-500/30 px-1.5 py-0.5 rounded">
                  v2.4
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Municipal Operations & Civic Portal</p>
            </div>
          </div>

          {/* Role Switcher */}
          <div className="flex items-center bg-slate-800/90 p-1 rounded-xl border border-slate-700">
            <button
              id="role-btn-citizen"
              onClick={() => onSelectRole('citizen')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentRole === 'citizen'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.roleCitizen}</span>
              <span className="md:hidden">Citizen</span>
            </button>

            <button
              id="role-btn-worker"
              onClick={() => onSelectRole('worker')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentRole === 'worker'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <HardHat className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.roleWorker}</span>
              <span className="md:hidden">Worker</span>
            </button>

            <button
              id="role-btn-admin"
              onClick={() => onSelectRole('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentRole === 'admin'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.roleAdmin}</span>
              <span className="md:hidden">Admin</span>
            </button>
          </div>

          {/* Right utility actions */}
          <div className="flex items-center gap-2">
            {/* AI City Assistant button */}
            <button
              id="btn-open-ai-assistant"
              onClick={onOpenAssistant}
              className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-500/20 to-sky-500/20 hover:from-indigo-500/30 hover:to-sky-500/30 border border-indigo-500/40 text-indigo-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-sm"
              title="CityOS AI Assistant"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
              <span className="hidden lg:inline">{t.aiAssistant}</span>
            </button>

            {/* Language Selector */}
            <div className="relative flex items-center">
              <select
                id="language-select"
                value={currentLang}
                onChange={(e) => onSelectLang(e.target.value as SupportedLanguage)}
                className="bg-slate-800 text-slate-200 text-xs font-medium border border-slate-700 rounded-xl px-2.5 py-1.5 pr-6 cursor-pointer focus:outline-none focus:border-sky-500 appearance-none"
              >
                {supportedLanguages.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                    {lang.nativeName} ({lang.name})
                  </option>
                ))}
              </select>
              <Globe className="w-3.5 h-3.5 text-slate-400 absolute right-2 pointer-events-none" />
            </div>

            {/* Portfolio Architecture / System Design Modal */}
            <button
              id="btn-open-portfolio-docs"
              onClick={onOpenDocs}
              className="hidden sm:flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2.5 py-1.5 rounded-xl text-xs font-medium transition"
              title="System Design & Architecture Docs"
            >
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden xl:inline">System Specs & Resume</span>
            </button>

            {/* Demo Reset button */}
            <button
              id="btn-reset-demo"
              onClick={onResetDemo}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition"
              title="Restore initial sample data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

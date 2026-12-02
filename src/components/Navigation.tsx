import React from 'react';
import { 
  LayoutDashboard, 
  ScanLine, 
  FileSpreadsheet, 
  KeyRound, 
  Settings as SettingsIcon, 
  Globe, 
  BookOpen,
  HelpCircle,
  Camera,
  Trophy,
  LogOut,
  Download
} from 'lucide-react';
import { translations, type Language } from '../utils/translations';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  pendingReviewCount: number;
  onOpenWelcome: () => void;
  onLogout?: () => void;
  onInstallApp?: () => void;
  showInstallBtn?: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  lang,
  setLang,
  pendingReviewCount,
  onOpenWelcome,
  onLogout,
  onInstallApp,
  showInstallBtn = true,
}) => {
  const t = translations[lang];

  const primaryNavItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'camera', label: lang === 'hi' ? 'लाइव कैमरा' : 'Live Camera', icon: Camera },
    { id: 'scanner', label: t.omrScanner, icon: ScanLine },
    { id: 'portal', label: lang === 'hi' ? 'रैंक व सर्टिफिकेट' : 'Rank & Cert', icon: Trophy },
    { id: 'answer-key', label: t.answerKey, icon: KeyRound },
    { id: 'results', label: t.results, icon: FileSpreadsheet, badge: pendingReviewCount },
    { id: 'settings', label: t.settings, icon: SettingsIcon },
    { id: 'manual', label: t.userManual, icon: BookOpen },
  ];

  return (
    <header className="bg-gradient-to-r from-[#0d2a4a] via-[#123e6d] to-[#174e8a] border-b border-blue-400/30 text-white sticky top-0 z-40 shadow-xl backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-[96px] py-3.5 gap-4">
          
          {/* Brand & Logo - Unshakable width, no wrapping, high visibility */}
          <div 
            className="flex items-center space-x-3.5 cursor-pointer py-1 flex-shrink-0 group" 
            onClick={() => setActiveTab('dashboard')}
            title="Go to Dashboard"
          >
            <div className="w-14 h-14 rounded-2xl bg-white p-1 flex items-center justify-center shadow-lg border-2 border-white/80 overflow-hidden flex-shrink-0 group-hover:scale-105 transition transform">
              <img src="/omr_logo.png" alt="OMR Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col justify-center flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="font-black text-xl tracking-tight text-white whitespace-nowrap leading-tight">
                  OMR Sheet Scanner
                </span>
                <span className="text-[11px] font-black tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-sky-400/25 text-sky-200 border border-sky-300/50 whitespace-nowrap shadow-sm">
                  ClassGrade V2
                </span>
              </div>
              <p className="text-xs text-sky-100/90 whitespace-nowrap mt-1 font-medium leading-none">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Navigation Tabs - Sleek, compact and comfortable */}
          <nav className="hidden lg:flex items-center space-x-1.5 py-1">
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold leading-normal transition-all ${
                    isActive
                      ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/40 ring-2 ring-sky-300'
                      : 'text-sky-100 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="ml-1 px-1.5 py-0.2 text-[10px] font-extrabold rounded-full bg-amber-400 text-slate-950 animate-pulse">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Right Tools: Install App + About Developer + Language Switcher + Logout */}
          <div className="flex items-center space-x-1.5 sm:space-x-2 py-1 flex-shrink-0">
            {showInstallBtn && onInstallApp && (
              <button
                onClick={onInstallApp}
                className="flex items-center space-x-1 px-2.5 sm:px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black shadow-md transition"
                title="Install OMR App"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}

            <button
              onClick={onOpenWelcome}
              className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-amber-200 transition"
              title="About Designer & Help"
            >
              <HelpCircle className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">About &amp; Help</span>
            </button>

            <button
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-sky-100 transition"
              title="Toggle Language"
            >
              <Globe className="w-4 h-4 text-sky-300" />
              <span className="hidden sm:inline">{lang === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center space-x-1 px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/40 text-xs font-bold text-rose-100 transition"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile menu row: ONLY visible when Dashboard tab is active on mobile */}
        {activeTab === 'dashboard' && (
          <div className="lg:hidden flex overflow-x-auto py-2 space-x-1 border-t border-blue-400/20 text-xs scrollbar-none">
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg whitespace-nowrap text-xs font-semibold ${
                    isActive ? 'bg-sky-400 text-slate-950 font-bold' : 'text-sky-100 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="px-1.5 text-[10px] rounded-full bg-amber-400 text-slate-950 font-bold">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
};

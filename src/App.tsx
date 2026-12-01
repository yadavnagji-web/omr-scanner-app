import React, { useState, useEffect, useCallback } from 'react';
import { Navigation } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { OMRScanner } from './components/OMRScanner';
import { ResultsTable } from './components/ResultsTable';
import { AnswerKeyEditor } from './components/AnswerKeyEditor';
import { QuestionAnalysis } from './components/QuestionAnalysis';
import { SettingsModal } from './components/SettingsModal';
import { SyntheticTestModal } from './components/SyntheticTestModal';
import { TemplateView } from './components/TemplateView';
import { UserManual } from './components/UserManual';
import { WelcomeModal } from './components/WelcomeModal';
import { StudentDetailModal } from './components/StudentDetailModal';
import { ManualCorrectionModal } from './components/ManualCorrectionModal';
import { ManualAlignmentModal } from './components/ManualAlignmentModal';
import { MobileCameraScanner } from './components/MobileCameraScanner';
import { RankingAndSearchPortal } from './components/RankingAndSearchPortal';
import { LoginScreen } from './components/LoginScreen';
import { PublicResultPage } from './components/PublicResultPage';

import { omrApi } from './services/omrApi';
import type { ScanResult, AnalyticsData } from './types/omr';
import type { Language } from './utils/translations';
import { Award, PhoneCall, MapPin, LayoutDashboard, KeyRound, Camera, ScanLine, Trophy } from 'lucide-react';

export function App() {
  const [isPublicMode, setIsPublicMode] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('page') === 'result' || window.location.pathname === '/result';
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return Boolean(localStorage.getItem('omr_admin_token'));
  });
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [lang, setLang] = useState<Language>('en');

  // Active exam profile state
  const [selectedClass, setSelectedClass] = useState<string>('Class 10th');
  const [quizName, setQuizName] = useState<string>('Annual Board Examination 2026');
  const [examDate, setExamDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Results & Analytics
  const [results, setResults] = useState<ScanResult[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Welcome / Developer Attribution Modal
  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(() => {
    return localStorage.getItem('omr_welcome_dismissed') !== 'true';
  });

  // Action Modals
  const [selectedResult, setSelectedResult] = useState<ScanResult | null>(null);
  const [correctionResult, setCorrectionResult] = useState<ScanResult | null>(null);
  const [manualAlignData, setManualAlignData] = useState<{
    batchId: string;
    pageNumber: number;
    imageUrl: string;
  } | null>(null);

  const refreshData = useCallback(async () => {
    try {
      const [resList, analyticsData] = await Promise.all([
        omrApi.getResults(),
        omrApi.getAnalytics()
      ]);
      setResults(resList);
      setAnalytics(analyticsData);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPublicMode) {
      setAuthChecked(true);
      return;
    }
    const token = localStorage.getItem('omr_admin_token');
    if (!token) {
      setIsAuthenticated(false);
      setAuthChecked(true);
      return;
    }
    omrApi
      .verifyToken()
      .then(() => {
        setIsAuthenticated(true);
        refreshData();
      })
      .catch(() => {
        localStorage.removeItem('omr_admin_token');
        setIsAuthenticated(false);
      })
      .finally(() => setAuthChecked(true));
  }, [isPublicMode, refreshData]);

  const handleLogout = () => {
    localStorage.removeItem('omr_admin_token');
    localStorage.removeItem('omr_admin_email');
    setIsAuthenticated(false);
  };

  const handleDeleteResult = async (id: number) => {
    if (!window.confirm('Delete this scan result?')) return;
    try {
      await omrApi.deleteResult(id);
      refreshData();
    } catch {
      alert('Failed to delete result');
    }
  };

  const handleClearAllResults = async () => {
    try {
      await omrApi.clearAllResults();
      refreshData();
    } catch {
      alert('Failed to clear results');
    }
  };

  const pendingReviewCount = results.filter((r) => r.status === 'REVIEW').length;

  if (isPublicMode) {
    return (
      <PublicResultPage
        onGoToAdmin={() => {
          const url = new URL(window.location.href);
          url.searchParams.delete('page');
          window.history.pushState({}, '', url.toString());
          setIsPublicMode(false);
        }}
      />
    );
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white text-sm font-bold">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginScreen
        onLoginSuccess={() => {
          setIsAuthenticated(true);
          setActiveTab('dashboard');
          refreshData();
        }}
        onOpenPublicResult={() => {
          const url = new URL(window.location.href);
          url.searchParams.set('page', 'result');
          window.history.pushState({}, '', url.toString());
          setIsPublicMode(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e8f1f8] via-[#f1f6fb] to-[#e4eef7] text-slate-800 flex flex-col font-sans selection:bg-blue-600 selection:text-white pb-16 lg:pb-0">
      {/* Top Navigation */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lang={lang}
        setLang={setLang}
        pendingReviewCount={pendingReviewCount}
        onOpenWelcome={() => setShowWelcomeModal(true)}
        onLogout={handleLogout}
      />

      {/* Main Workspace Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 lg:p-8">
        {activeTab === 'dashboard' && (
          <Dashboard
            analytics={analytics}
            recentResults={results}
            setActiveTab={setActiveTab}
            onSelectResult={(r) => setSelectedResult(r)}
            lang={lang}
            selectedClass={selectedClass}
            setSelectedClass={setSelectedClass}
            quizName={quizName}
            setQuizName={setQuizName}
            examDate={examDate}
            setExamDate={setExamDate}
          />
        )}

        {activeTab === 'camera' && (
          <MobileCameraScanner
            quizName={quizName}
            onScanSaved={refreshData}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'portal' && (
          <RankingAndSearchPortal />
        )}

        {activeTab === 'scanner' && (
          <OMRScanner
            onScanComplete={() => {
              refreshData();
              setActiveTab('results');
            }}
            onOpenManualAlign={(batchId, pageNumber, imageUrl) => {
              setManualAlignData({ batchId, pageNumber, imageUrl });
            }}
            onSelectResult={(r) => setSelectedResult(r)}
            lang={lang}
            selectedClass={selectedClass}
            setSelectedClass={setSelectedClass}
            quizName={quizName}
            setQuizName={setQuizName}
            examDate={examDate}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'results' && (
          <ResultsTable
            results={results}
            onSelectResult={(r) => setSelectedResult(r)}
            onOpenCorrection={(r) => setCorrectionResult(r)}
            onDeleteResult={handleDeleteResult}
            onRefresh={refreshData}
            onClearAll={handleClearAllResults}
            lang={lang}
          />
        )}

        {activeTab === 'answer-key' && (
          <AnswerKeyEditor
            onKeySaved={refreshData}
            lang={lang}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'analysis' && (
          <QuestionAnalysis
            analytics={analytics}
            lang={lang}
          />
        )}

        {activeTab === 'manual' && (
          <UserManual lang={lang} />
        )}

        {activeTab === 'template' && (
          <TemplateView lang={lang} />
        )}

        {activeTab === 'test-gen' && (
          <SyntheticTestModal
            onTestBatchCreated={() => {
              refreshData();
              setActiveTab('scanner');
            }}
            lang={lang}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsModal
            lang={lang}
            setLang={setLang}
            onSettingsSaved={refreshData}
            onNavigateTab={setActiveTab}
          />
        )}
      </main>

      {/* Opening / Welcome Screen Modal */}
      <WelcomeModal
        isOpen={showWelcomeModal}
        onClose={() => setShowWelcomeModal(false)}
        onOpenManual={() => setActiveTab('manual')}
        lang={lang}
      />

      {/* Modals */}
      {selectedResult && (
        <StudentDetailModal
          result={selectedResult}
          onClose={() => setSelectedResult(null)}
          onOpenCorrection={(r) => {
            setSelectedResult(null);
            setCorrectionResult(r);
          }}
          lang={lang}
        />
      )}

      {correctionResult && (
        <ManualCorrectionModal
          result={correctionResult}
          onClose={() => setCorrectionResult(null)}
          onSuccess={() => {
            refreshData();
            setCorrectionResult(null);
          }}
          lang={lang}
        />
      )}

      {manualAlignData && (
        <ManualAlignmentModal
          batchId={manualAlignData.batchId}
          pageNumber={manualAlignData.pageNumber}
          imageUrl={manualAlignData.imageUrl}
          onClose={() => setManualAlignData(null)}
          onSuccess={(res) => {
            refreshData();
            if (res.result_id) {
              omrApi.getResultById(res.result_id).then(setSelectedResult).catch(() => {});
            }
          }}
          lang={lang}
        />
      )}

      {/* Persistent Developer Attribution Footer */}
      <footer className="border-t border-sky-200 bg-white py-4 text-xs text-slate-600 shadow-inner">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4 text-amber-500 flex-shrink-0" />
            <span className="font-bold text-slate-800">
              Designed by NAGJI YADAV SAKODARA
            </span>
            <span className="text-slate-300 hidden md:inline">•</span>
            <span className="text-slate-500 hidden md:inline">
              V SAKODARA, P CHIKHALI, D DUNGARPUR RAJASTHAN, PIN 314030
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <a
              href="tel:9982151938"
              className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-700 font-mono font-bold hover:bg-emerald-100 transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>HELP NO: 9982151938</span>
            </a>
            <button
              onClick={() => setShowWelcomeModal(true)}
              className="text-sky-700 hover:text-sky-900 underline text-[11px] font-bold"
            >
              About / Developer Info
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0d2a4a] border-t border-blue-400/30 text-white grid grid-cols-5 shadow-2xl">
        {[
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'answer-key', label: 'Key', icon: KeyRound },
          { id: 'camera', label: 'Camera', icon: Camera },
          { id: 'scanner', label: 'PDF', icon: ScanLine },
          { id: 'portal', label: 'Result', icon: Trophy },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-2 text-[11px] font-bold transition ${
                active ? 'text-sky-300 bg-white/10 border-t-2 border-sky-400' : 'text-sky-100/80'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;

import React, { useState } from 'react';
import { 
  Users, 
  CheckCircle2, 
  AlertTriangle, 
  GraduationCap, 
  TrendingUp, 
  ScanLine, 
  KeyRound, 
  Download, 
  ArrowRight, 
  Layers,
  ArrowDownCircle,
  Plus,
  Trash2,
  X,
  FileText,
  LogOut,
  Smartphone
} from 'lucide-react';
import type { AnalyticsData, ScanResult } from '../types/omr';
import { translations, type Language } from '../utils/translations';
import { downloadExportFile } from '../utils/fileDownloader';
import { omrApi } from '../services/omrApi';

interface DashboardProps {
  analytics: AnalyticsData | null;
  recentResults: ScanResult[];
  setActiveTab: (tab: string) => void;
  onSelectResult: (result: ScanResult) => void;
  lang: Language;
  selectedClass: string;
  setSelectedClass: (val: string) => void;
  quizName: string;
  setQuizName: (val: string) => void;
  examDate: string;
  setExamDate: (val: string) => void;
  classes?: any[];
  activeExamId?: number;
  onSelectExamClass?: (exam: any) => void;
  onRefreshClasses?: () => void;
  onLogout?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  analytics,
  recentResults,
  setActiveTab,
  onSelectResult,
  lang,
  selectedClass,
  setSelectedClass,
  quizName,
  setQuizName,
  examDate,
  setExamDate,
  classes = [],
  activeExamId = 1,
  onSelectExamClass,
  onRefreshClasses,
  onLogout,
}) => {
  const t = translations[lang];

  const total = analytics?.total_students || 0;
  const avg = analytics?.average_score || 0;
  const passPct = analytics?.pass_percentage || 0;
  const reviewCount = analytics?.needs_review_count || 0;
  const high = analytics?.highest_score || 0;
  const low = analytics?.lowest_score || 0;

  const [excelState, setExcelState] = useState<'idle' | 'downloading' | 'downloaded'>('idle');
  const [csvState, setCsvState] = useState<'idle' | 'downloading' | 'downloaded'>('idle');

  const [showAddClass, setShowAddClass] = useState(false);
  const [newClassTitle, setNewClassTitle] = useState('');
  const [newTotalQ, setNewTotalQ] = useState(100);
  const [newMarksRight, setNewMarksRight] = useState(1);
  const [newNegMarks, setNewNegMarks] = useState(0);
  const [creatingClass, setCreatingClass] = useState(false);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassTitle.trim()) return;
    setCreatingClass(true);
    try {
      const res = await omrApi.createClass({
        title: newClassTitle.trim(),
        total_questions: newTotalQ,
        marks_per_right: newMarksRight,
        negative_marks: newNegMarks,
      });
      setNewClassTitle('');
      setShowAddClass(false);
      if (onRefreshClasses) await onRefreshClasses();
      if (res.class && onSelectExamClass) onSelectExamClass(res.class);
    } catch (err: any) {
      alert(err.message || 'Class add failed');
    } finally {
      setCreatingClass(false);
    }
  };

  const handleDeleteClass = async (clsId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('क्या आप इस क्लास और उसकी Answer Key को हटाना चाहते हैं?')) return;
    try {
      await omrApi.deleteClass(clsId);
      if (onRefreshClasses) await onRefreshClasses();
    } catch (err: any) {
      alert(err.message || 'Delete failed');
    }
  };

  const handleExportExcel = async () => {
    setExcelState('downloading');
    const ok = await downloadExportFile('/api/export/excel', 'OMR_Scan_Results.xlsx');
    if (ok) {
      setExcelState('downloaded');
      setTimeout(() => setExcelState('idle'), 3500);
    } else {
      setExcelState('idle');
    }
  };

  const [omrDownloading, setOmrDownloading] = useState(false);

  const handleDownloadPracticeOmr = async () => {
    setOmrDownloading(true);
    try {
      const res = await fetch('/ClassGrade_100Q_OMR_Sheet.pdf');
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('pdf')) {
        throw new Error('PDF not served directly');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ClassGrade_100Q_OMR_Sheet.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } catch {
      window.open('/ClassGrade_100Q_OMR_Sheet.pdf', '_blank');
    } finally {
      setOmrDownloading(false);
    }
  };

  const handleExportCsv = async () => {
    setCsvState('downloading');
    const ok = await downloadExportFile('/api/export/csv', 'OMR_Scan_Results.csv');
    if (ok) {
      setCsvState('downloaded');
      setTimeout(() => setCsvState('idle'), 3500);
    } else {
      setCsvState('idle');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* 1. TOP HERO BANNER (Matches Uploaded Image 1) */}
      <div className="bg-gradient-to-r from-[#0d2a4a] via-[#123e6d] to-[#1a5592] border border-sky-300/30 rounded-3xl p-6 sm:p-8 shadow-xl text-white relative overflow-hidden">
        {onLogout && (
          <div className="lg:hidden flex justify-end mb-3">
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-300/40 text-xs font-black text-rose-100 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        )}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-white p-1 shadow-lg flex items-center justify-center border-2 border-white/90 overflow-hidden flex-shrink-0">
              <img src="/omr_logo.png" alt="OMR Logo" className="w-full h-full object-contain" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                  ClassGrade Engine Active & Calibrated
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {t.brandName}
              </h1>
              <p className="text-xs sm:text-sm text-sky-100/90 max-w-xl font-medium leading-relaxed">
                100-Question Form V2 Scanner with OpenCV 4-Point Homography, Student ID bubble reader, 
                and multi-page PDF processing (1 sheet evaluated per page).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 self-start md:self-auto">
            <button
              onClick={() => setActiveTab('scanner')}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-sky-500/30 transition transform hover:-translate-y-0.5"
            >
              <ScanLine className="w-4 h-4 text-slate-950 stroke-[2.5]" />
              <span>{t.startScan}</span>
            </button>

            <button
              onClick={() => setActiveTab('answer-key')}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold text-xs sm:text-sm transition"
            >
              <KeyRound className="w-4 h-4 text-amber-300" />
              <span>{t.answerKey}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPracticeOmr}
              disabled={omrDownloading}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-md transition disabled:opacity-60"
              title="Download Blank ClassGrade 100Q OMR Sheet for Practice"
            >
              <FileText className="w-4 h-4 text-slate-950" />
              <span>{omrDownloading ? 'Downloading...' : 'Practice OMR Sheet (PDF)'}</span>
            </button>

            <a
              href="/EduScan-Pro.apk"
              download="EduScan-Pro.apk"
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-black text-xs sm:text-sm shadow-md shadow-violet-500/30 transition transform hover:-translate-y-0.5"
              title="Download EduScan Pro Android App (APK) for Mobile OMR Scanning"
            >
              <Smartphone className="w-4 h-4 text-white" />
              <span>EduScan Pro App (APK)</span>
            </a>

            <button
              onClick={handleExportExcel}
              disabled={excelState === 'downloading'}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md transition disabled:opacity-50"
              title="Save Results as Microsoft Excel Worksheet (*.xlsx)"
            >
              {excelState === 'downloading' ? (
                <>
                  <ArrowDownCircle className="w-4 h-4 animate-bounce text-white" />
                  <span>Downloading...</span>
                </>
              ) : excelState === 'downloaded' ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Downloaded! (सफल)</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>{t.exportExcel}</span>
                </>
              )}
            </button>

            <button
              onClick={handleExportCsv}
              disabled={csvState === 'downloading'}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs sm:text-sm transition disabled:opacity-50"
              title="Save Results as Comma Separated CSV (*.csv)"
            >
              {csvState === 'downloading' ? (
                <>
                  <ArrowDownCircle className="w-4 h-4 animate-bounce text-white" />
                  <span>Downloading...</span>
                </>
              ) : csvState === 'downloaded' ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Downloaded! (सफल)</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>{t.exportCsv}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. ACTIVE EXAM PROFILE SETUP PANEL (Step 1 Card - Matches Uploaded Image 1) */}
      <div className="bg-white border border-sky-200 rounded-3xl p-6 shadow-md space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-sky-100">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-base">
                Step 1: {t.examProfile} (कक्षा, विषय व परीक्षा विवरण)
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Select or add a Class below — its Answer Key &amp; Analytics activate automatically!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAddClass(!showAddClass)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-sm transition"
          >
            {showAddClass ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {showAddClass ? 'Close' : '+ Add Class'}
          </button>
        </div>

        {/* Multi-Class Selector Pills */}
        {classes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {classes.map((cls) => {
              const isActive = cls.id === activeExamId;
              return (
                <div
                  key={cls.id}
                  onClick={() => onSelectExamClass?.(cls)}
                  className={`cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-black transition ${
                    isActive
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  <span>{cls.title}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'}`}>
                    {cls.total_questions}Q
                  </span>
                  {cls.id !== 1 && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteClass(cls.id, e)}
                      className={`p-0.5 rounded hover:bg-rose-500 hover:text-white ${isActive ? 'text-white/80' : 'text-slate-400'}`}
                      title="Delete Class"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Inline Add Class Form */}
        {showAddClass && (
          <form onSubmit={handleCreateClass} className="bg-sky-50 border border-sky-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Class / Exam Name *</label>
              <input
                type="text"
                required
                value={newClassTitle}
                onChange={(e) => setNewClassTitle(e.target.value)}
                placeholder="उदा. Class 10th Science"
                className="w-full px-3 py-2 rounded-xl border border-sky-300 bg-white text-xs font-bold text-slate-900 outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Questions</label>
              <input
                type="number"
                min={1}
                max={200}
                value={newTotalQ}
                onChange={(e) => setNewTotalQ(Number(e.target.value) || 100)}
                className="w-full px-3 py-2 rounded-xl border border-sky-300 bg-white text-xs font-bold text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Marks (+ / -)</label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  step="0.25"
                  value={newMarksRight}
                  onChange={(e) => setNewMarksRight(Number(e.target.value))}
                  className="w-1/2 px-2 py-2 rounded-xl border border-sky-300 bg-white text-xs font-bold text-slate-900 outline-none"
                  title="Marks per right answer"
                />
                <input
                  type="number"
                  step="0.25"
                  value={newNegMarks}
                  onChange={(e) => setNewNegMarks(Number(e.target.value))}
                  className="w-1/2 px-2 py-2 rounded-xl border border-sky-300 bg-white text-xs font-bold text-slate-900 outline-none"
                  title="Negative marks per wrong answer"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={creatingClass}
              className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow transition"
            >
              {creatingClass ? 'Saving...' : 'Save Class'}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Class Textbox (No dropdown selection) */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              {t.selectClass} (कक्षा प्रविष्टि)
            </label>
            <input
              type="text"
              placeholder="e.g. Class 10th A, B.Sc, NEET..."
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:bg-white focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 placeholder-slate-400 transition"
            />
          </div>

          {/* Quiz / Exam Name */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              {t.quizName} (परीक्षा / क्विज़ नाम)
            </label>
            <input
              type="text"
              placeholder="e.g. Science Mid-Term Exam 2026"
              value={quizName}
              onChange={(e) => setQuizName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:bg-white focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 placeholder-slate-400 transition"
            />
          </div>

          {/* Exam Date */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              {t.examDate} (परीक्षा तिथि)
            </label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:bg-white focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
            />
          </div>
        </div>

        {/* Guided Workflow Footer with Step 2 Next Button */}
        <div className="pt-3 border-t border-sky-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500 font-medium">
            <span className="font-bold text-slate-700">Guided Workflow:</span>{' '}
            <span className="text-sky-700 font-bold">Step 1: Exam Info</span> ➔ Step 2: Answer Key ➔ Step 3: Settings ➔ Step 4: Scan OMR
          </div>
          <button
            onClick={() => setActiveTab('answer-key')}
            className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-blue-500/25 transition transform hover:-translate-y-0.5"
          >
            <span>Next: Step 2 - Set Answer Key (उत्तर कुंजी सेट करें)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3. METRIC CARDS (Visible only when sheets have been scanned) */}
      {total > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-sky-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.totalSheets}</span>
              <div className="p-2 rounded-xl bg-sky-100 text-sky-700">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-black text-slate-900">{total}</span>
              <span className="text-xs text-slate-500 font-semibold">Sheets</span>
            </div>
          </div>

          <div className="bg-white border border-sky-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.processed}</span>
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-black text-emerald-600">
                {Math.max(0, total - reviewCount)}
              </span>
              <span className="text-xs text-emerald-700 font-bold">
                {total > 0 ? `${Math.round(((total - reviewCount) / total) * 100)}%` : '100%'}
              </span>
            </div>
          </div>

          <div className="bg-white border border-sky-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.needsReview}</span>
              <div className={`p-2 rounded-xl ${reviewCount > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-400'}`}>
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className={`text-3xl font-black ${reviewCount > 0 ? 'text-amber-600' : 'text-slate-700'}`}>
                {reviewCount}
              </span>
              {reviewCount > 0 && (
                <button
                  onClick={() => setActiveTab('results')}
                  className="text-xs text-amber-700 hover:underline font-bold"
                >
                  Review Now ➔
                </button>
              )}
            </div>
          </div>

          <div className="bg-white border border-sky-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.averageScore}</span>
              <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-black text-indigo-600">{avg}</span>
              <span className="text-xs text-slate-500 font-semibold">Pass: {passPct}%</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. GOOGLE SHEET & SYSTEM USER MANUAL CARD */}
      <div className="bg-gradient-to-r from-slate-900 to-blue-950 text-white rounded-2xl p-4 sm:p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="font-black text-sm sm:text-base text-amber-300">
            📖 Google Sheet सेटअप व उपयोगकर्ता गाइड (User Manual)
          </div>
          <p className="text-xs text-sky-100 mt-0.5">
            Google Sheet को जोड़ने, Apps Script लगाने, लाइव कैमरा स्कैनिंग और सर्टिफिकेट टेम्पलेट बदलने की पूरी स्टेप-बाय-स्टेप जानकारी।
          </p>
        </div>
        <button
          onClick={() => setActiveTab('manual')}
          className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs whitespace-nowrap shadow self-start sm:self-center"
        >
          User Manual खोलें ➔
        </button>
      </div>
    </div>
  );
};

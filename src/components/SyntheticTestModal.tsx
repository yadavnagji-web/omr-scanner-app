import React, { useState } from 'react';
import { 
  FlaskConical, 
  Sparkles, 
  FileText, 
  Files, 
  CheckCircle2, 
  Play, 
  Loader2, 
  Camera, 
  RotateCw, 
  PenTool, 
  Feather 
} from 'lucide-react';
import { omrApi } from '../services/omrApi';
import { translations, type Language } from '../utils/translations';

interface SyntheticTestModalProps {
  onTestBatchCreated: (batchId: string) => void;
  lang: Language;
}

export const SyntheticTestModal: React.FC<SyntheticTestModalProps> = ({
  onTestBatchCreated,
  lang,
}) => {
  const t = translations[lang];

  const [mode, setMode] = useState<'single_sheet' | 'bulk_pdf'>('bulk_pdf');
  const [testType, setTestType] = useState('normal');
  const [bulkCount, setBulkCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const testTypes = [
    { id: 'normal', label: 'Realistic Pencil / Pen', icon: PenTool, desc: 'Simulates normal student filling' },
    { id: 'light_pencil', label: 'Light Pencil Fill', icon: Feather, desc: 'Tests sensitivity with faint pencil marks' },
    { id: 'pen', label: 'Dark Ballpoint Pen', icon: PenTool, desc: 'Deep solid black/blue ink' },
    { id: 'double_marked', label: 'Double Filled (Multiple)', icon: Sparkles, desc: 'Intentional invalid/multiple filled bubbles' },
    { id: 'blank', label: 'Blank Unanswered Sheet', icon: FileText, desc: 'All 100 questions unanswered' },
    { id: 'phone_photo', label: 'Phone Photo / Camera Skew', icon: Camera, desc: 'Perspective distortion from smartphone angle' },
    { id: 'rotated', label: 'Rotated Scan', icon: RotateCw, desc: 'Slightly skewed rotation (e.g. 3.5°)' },
  ];

  const handleGenerate = async () => {
    setLoading(true);
    setSuccessMsg(null);

    try {
      const res = await omrApi.generateTestData(mode, bulkCount, testType);
      setSuccessMsg(res.message || 'Synthetic test sheet generated successfully!');
      if (res.batch_id) {
        setTimeout(() => {
          onTestBatchCreated(res.batch_id);
        }, 800);
      }
    } catch (err: any) {
      alert(err.message || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
            <FlaskConical className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{t.generateSynthetic}</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {t.testNote}
            </p>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Mode Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          onClick={() => setMode('bulk_pdf')}
          className={`p-5 rounded-2xl border cursor-pointer transition ${
            mode === 'bulk_pdf'
              ? 'bg-blue-600/15 border-blue-500 shadow-md shadow-blue-500/10'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Files className="w-6 h-6 text-blue-400" />
            <input
              type="radio"
              checked={mode === 'bulk_pdf'}
              onChange={() => setMode('bulk_pdf')}
              className="accent-blue-600"
            />
          </div>
          <h3 className="font-bold text-white text-sm">Bulk Multi-Page PDF</h3>
          <p className="text-xs text-slate-400 mt-1">
            Generates a multi-page PDF with distinct simulated students, IDs, answers, and various mark conditions.
          </p>
        </div>

        <div
          onClick={() => setMode('single_sheet')}
          className={`p-5 rounded-2xl border cursor-pointer transition ${
            mode === 'single_sheet'
              ? 'bg-blue-600/15 border-blue-500 shadow-md shadow-blue-500/10'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <FileText className="w-6 h-6 text-purple-400" />
            <input
              type="radio"
              checked={mode === 'single_sheet'}
              onChange={() => setMode('single_sheet')}
              className="accent-blue-600"
            />
          </div>
          <h3 className="font-bold text-white text-sm">Single Test Sheet (Custom Condition)</h3>
          <p className="text-xs text-slate-400 mt-1">
            Pick a specific stress test: light pencil, camera angle skew, double marking, or rotation.
          </p>
        </div>
      </div>

      {/* Options depending on mode */}
      {mode === 'bulk_pdf' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-white">Select Number of Pages to Generate:</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[5, 10, 25, 50].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setBulkCount(cnt)}
                className={`py-3 px-4 rounded-xl border text-xs font-bold transition flex items-center justify-center space-x-2 ${
                  bulkCount === cnt
                    ? 'bg-blue-600 border-blue-500 text-white shadow-md'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span>{cnt} Student Sheets</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Each page will have realistic synthetic pencil marks, student names, IDs, and answer distributions.
          </p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-white">Select Stress Test Condition:</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {testTypes.map((tItem) => {
              const Icon = tItem.icon;
              const isSelected = testType === tItem.id;
              return (
                <div
                  key={tItem.id}
                  onClick={() => setTestType(tItem.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer flex items-center space-x-3 transition ${
                    isSelected
                      ? 'bg-blue-600/20 border-blue-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold">{tItem.label}</h4>
                    <p className="text-[11px] text-slate-400">{tItem.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action Button */}
      <div className="flex justify-end">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Generating Synthetic PDF...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>{t.runTestNow}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

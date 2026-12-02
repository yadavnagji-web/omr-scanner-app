import React, { useState, useEffect, useRef } from 'react';
import { 
  KeyRound, 
  Save, 
  Trash2, 
  Upload, 
  Download, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Loader2,
  FileUp
} from 'lucide-react';
import { omrApi } from '../services/omrApi';
import { translations, type Language } from '../utils/translations';

interface AnswerKeyEditorProps {
  onKeySaved?: () => void;
  lang: Language;
  onNavigateTab?: (tab: string) => void;
  activeExamId?: number;
  activeClassName?: string;
}

export const AnswerKeyEditor: React.FC<AnswerKeyEditorProps> = ({
  onKeySaved,
  lang,
  onNavigateTab,
  activeExamId = 1,
  activeClassName = 'Default',
}) => {
  const t = translations[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sheetInputRef = useRef<HTMLInputElement>(null);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [scanningSheet, setScanningSheet] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const options = ['A', 'B', 'C', 'D', 'E'];
  const ownerEmail = (localStorage.getItem('omr_admin_email') || 'default').trim().toLowerCase();
  const keyStorageId = `omr_saved_key_${ownerEmail}_${activeExamId}`;

  useEffect(() => {
    loadKey();
  }, [activeExamId]);

  const loadKey = async () => {
    try {
      const data = await omrApi.getAnswerKey(activeExamId);
      const serverKey = data.answer_key || {};
      if (Object.keys(serverKey).length > 0) {
        setAnswers(serverKey);
        localStorage.setItem(keyStorageId, JSON.stringify(serverKey));
      } else {
        const cachedRaw = localStorage.getItem(keyStorageId);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (cached && Object.keys(cached).length > 0) {
            setAnswers(cached);
            await omrApi.saveAnswerKey(cached, activeExamId);
            return;
          }
        }
        setAnswers({});
      }
    } catch {
      const cachedRaw = localStorage.getItem(keyStorageId);
      if (cachedRaw) {
        try {
          setAnswers(JSON.parse(cachedRaw));
        } catch {
          // ignore
        }
      }
    }
  };

  const handleSelectOption = (qNum: number, opt: string) => {
    const qStr = String(qNum);
    setAnswers((prev) => {
      if (prev[qStr] === opt) {
        // Toggle off
        const next = { ...prev };
        delete next[qStr];
        return next;
      }
      return { ...prev, [qStr]: opt };
    });
  };

  const handleSaveKey = async () => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await omrApi.saveAnswerKey(answers, activeExamId);
      localStorage.setItem(keyStorageId, JSON.stringify(answers));
      setSuccessMsg(`✓ [${activeClassName}] उत्तर कुंजी सहेजी गई (${Object.keys(answers).length}/100 प्रश्न अपडेट)`);
      if (onKeySaved) onKeySaved();
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save answer key');
    } finally {
      setLoading(false);
    }
  };

  const handleClearKey = async () => {
    if (!window.confirm('क्या आप उत्तर कुंजी के सभी 100 प्रश्नों को साफ़ (Clear) करना चाहते हैं?')) return;
    try {
      await omrApi.clearAnswerKey(activeExamId);
      localStorage.removeItem(keyStorageId);
      setAnswers({});
      setSuccessMsg('उत्तर कुंजी साफ़ कर दी गई है।');
      if (onKeySaved) onKeySaved();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to clear answer key');
    }
  };

  const handleCsvImport = async (file: File) => {
    try {
      const res = await omrApi.importAnswerKeyCsv(file, activeExamId);
      setAnswers(res.answer_key);
      localStorage.setItem(keyStorageId, JSON.stringify(res.answer_key || {}));
      setSuccessMsg(`CSV से ${res.imported_count} उत्तर सफलतापूर्वक इम्पोर्ट हुए!`);
      if (onKeySaved) onKeySaved();
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to import CSV');
    }
  };

  const handleSheetUpload = async (file: File) => {
    setScanningSheet(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await omrApi.uploadAnswerKeySheet(file, activeExamId);
      setAnswers(res.answer_key);
      localStorage.setItem(keyStorageId, JSON.stringify(res.answer_key || {}));
      setSuccessMsg(res.message || `मास्टर OMR शीट स्कैन सफल! ${res.detected_count} उत्तर मिले।`);
      if (onKeySaved) onKeySaved();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'मास्टर आंसर शीट स्कैन करने में त्रुटि');
    } finally {
      setScanningSheet(false);
    }
  };

  const handleExportCsv = () => {
    let csvContent = 'Question,Answer\n';
    for (let q = 1; q <= 100; q++) {
      const qStr = String(q);
      csvContent += `${q},${answers[qStr] || ''}\n`;
    }
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'OMR_Answer_Key_100.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRandomizePreset = () => {
    const randomized: Record<string, string> = {};
    for (let q = 1; q <= 100; q++) {
      randomized[String(q)] = options[Math.floor(Math.random() * options.length)];
    }
    setAnswers(randomized);
  };

  // 4 Columns matching the actual ClassGrade sheet format
  const columns = [
    { title: 'Questions 1 - 25', start: 1, end: 25 },
    { title: 'Questions 26 - 50', start: 26, end: 50 },
    { title: 'Questions 51 - 75', start: 51, end: 75 },
    { title: 'Questions 76 - 100', start: 76, end: 100 },
  ];

  const configuredCount = Object.keys(answers).length;

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleCsvImport(e.target.files[0]);
          }
        }}
      />
      <input
        ref={sheetInputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleSheetUpload(e.target.files[0]);
          }
        }}
      />

      {/* COMPACT TOOLBAR - Replaces bulky cards with a single sleek bar */}
      <div className="bg-white border border-sky-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">Step 2: Answer Key (उत्तर कुंजी)</h2>
              <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border ${
                configuredCount === 100 
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300' 
                  : 'bg-amber-100 text-amber-800 border-amber-300'
              }`}>
                {configuredCount}/100 Set
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              मास्टर OMR शीट अपलोड करें या नीचे बबल्स पर क्लिक करके उत्तर कुंजी सेट करें।
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Upload Master Sheet button */}
          <button
            onClick={() => sheetInputRef.current?.click()}
            disabled={scanningSheet}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
            title="Upload and auto-scan filled master OMR sheet (PDF or JPG)"
          >
            {scanningSheet ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileUp className="w-3.5 h-3.5" />}
            <span>Upload Master Sheet</span>
          </button>

          {/* CSV Import */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-bold text-slate-700 transition"
          >
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            <span>Import CSV</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-bold text-slate-700 transition"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export CSV</span>
          </button>

          {/* Random Key */}
          <button
            onClick={handleRandomizePreset}
            className="inline-flex items-center space-x-1.5 px-2.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-xs font-bold text-purple-700 transition"
            title="Randomize answers for fast testing"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            <span>Random</span>
          </button>

          {/* Clear Key */}
          <button
            onClick={handleClearKey}
            className="inline-flex items-center space-x-1.5 px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 transition"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span>Clear</span>
          </button>

          {/* Save Key */}
          <button
            onClick={handleSaveKey}
            disabled={loading}
            className="inline-flex items-center space-x-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-md shadow-blue-500/25 transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>Save Key ({configuredCount}/100)</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center space-x-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold shadow-sm">
          {errorMsg}
        </div>
      )}

      {/* 4 Vertical Columns Grid - Questions 1 to 100 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {columns.map((col, cIdx) => (
          <div key={cIdx} className="bg-white border border-sky-200 rounded-2xl p-3.5 shadow-sm space-y-1.5">
            <div className="flex items-center justify-between pb-2 border-b border-sky-100 text-xs font-black text-slate-800">
              <span>{col.title}</span>
              <span className="text-[11px] text-sky-700 font-mono font-bold bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200">
                25 Questions
              </span>
            </div>

            <div className="space-y-1">
              {Array.from({ length: col.end - col.start + 1 }, (_, i) => {
                const qNum = col.start + i;
                const qStr = String(qNum);
                const selectedOpt = answers[qStr];

                return (
                  <div
                    key={qNum}
                    className={`flex items-center justify-between px-2.5 py-1 rounded-xl text-xs transition ${
                      selectedOpt ? 'bg-sky-50 border border-sky-200' : 'bg-slate-50/70 hover:bg-slate-100 border border-transparent'
                    }`}
                  >
                    <span className="font-mono font-bold text-slate-700 w-8">
                      {qNum}.
                    </span>

                    <div className="flex items-center space-x-1">
                      {options.map((opt) => {
                        const isChosen = selectedOpt === opt;
                        return (
                          <button
                            key={opt}
                            onClick={() => handleSelectOption(qNum, opt)}
                            className={`w-6 h-6 rounded-full font-black text-[11px] transition-all flex items-center justify-center ${
                              isChosen
                                ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-300 scale-105'
                                : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-200 hover:text-slate-900'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Guided Step Workflow Navigation */}
      <div className="bg-white border border-sky-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
        <button
          onClick={() => onNavigateTab && onNavigateTab('dashboard')}
          className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back: Step 1 - Exam Details (एग्जाम प्रोफाइल)</span>
        </button>

        <button
          onClick={() => onNavigateTab && onNavigateTab('settings')}
          className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-blue-500/25 transition transform hover:-translate-y-0.5"
        >
          <span>Next: Step 3 - Evaluation Settings (मूल्यांकन नियम)</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

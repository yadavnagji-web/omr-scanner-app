import React, { useState } from 'react';
import { 
  X, 
  Check, 
  Save, 
  AlertTriangle, 
  Edit3, 
  RotateCcw, 
  Loader2 
} from 'lucide-react';
import { omrApi } from '../services/omrApi';
import type { ScanResult } from '../types/omr';
import { translations, type Language } from '../utils/translations';

interface ManualCorrectionModalProps {
  result: ScanResult | null;
  onClose: () => void;
  onSuccess: () => void;
  lang: Language;
}

export const ManualCorrectionModal: React.FC<ManualCorrectionModalProps> = ({
  result,
  onClose,
  onSuccess,
  lang,
}) => {
  if (!result) return null;
  const t = translations[lang];

  const [studentId, setStudentId] = useState(result.student_id || '');
  const [studentName, setStudentName] = useState(result.student_name || '');
  const [studentClass, setStudentClass] = useState(result.student_class || '');
  
  // Local corrections map: {"15": "C"}
  const [corrections, setCorrections] = useState<Record<string, string>>({
    ...(result.detected_answers || {})
  });
  
  const [filterReviewOnly, setFilterReviewOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const options = ['A', 'B', 'C', 'D', 'E', 'BLANK'];
  const totalQuestions = result.total_questions || 100;

  const handleSelectAnswer = (qNum: number, opt: string) => {
    setCorrections((prev) => ({
      ...prev,
      [String(qNum)]: opt
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    setErrorMsg(null);

    try {
      // Find diff from original detected
      const diff: Record<string, string> = {};
      for (const [qStr, ans] of Object.entries(corrections)) {
        if (ans !== result.detected_answers?.[qStr]) {
          diff[qStr] = ans;
        }
      }

      await omrApi.updateResult(result.id, corrections, {
        student_id: studentId,
        student_name: studentName,
        student_class: studentClass,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save corrections');
    } finally {
      setLoading(false);
    }
  };

  const reviewQuestions = Array.from({ length: totalQuestions }, (_, i) => i + 1).filter((qNum) => {
    const qStr = String(qNum);
    const conf = result.confidences?.[qStr] || 100;
    return conf < 70 || result.detected_answers?.[qStr] === 'REVIEW';
  });

  const displayQuestions = filterReviewOnly
    ? reviewQuestions
    : Array.from({ length: totalQuestions }, (_, i) => i + 1);

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center space-x-2">
            <Edit3 className="w-5 h-5 text-amber-400" />
            <h3 className="font-extrabold text-white text-base">
              {t.manualCorrection} (Student ID: {result.student_id})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Note / Banner */}
        <div className="px-6 py-2.5 bg-amber-500/10 border-b border-amber-500/20 text-xs text-amber-300 flex items-center justify-between flex-wrap gap-2">
          <span>{t.correctionNote}</span>
          <button
            onClick={() => setFilterReviewOnly(!filterReviewOnly)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
              filterReviewOnly
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            Show Review-Flagged Only ({reviewQuestions.length})
          </button>
        </div>

        {/* Student metadata fields */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-950/50 border-b border-slate-800 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Student ID:</label>
            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Student Name:</label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Class / Section:</label>
            <input
              type="text"
              value={studentClass}
              onChange={(e) => setStudentClass(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Question Corrections Table */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <div className="bg-slate-800/80 px-4 py-2 text-[11px] font-bold uppercase text-slate-400 grid grid-cols-12 text-center rounded-xl">
            <span className="col-span-2 text-left">Question</span>
            <span className="col-span-2">Detected</span>
            <span className="col-span-2">Confidence</span>
            <span className="col-span-6 text-right">Change Answer To</span>
          </div>

          <div className="divide-y divide-slate-800/80">
            {displayQuestions.map((qNum) => {
              const qStr = String(qNum);
              const originalAns = result.detected_answers?.[qStr] || 'BLANK';
              const currentAns = corrections[qStr] || 'BLANK';
              const conf = Math.round(result.confidences?.[qStr] || 95);
              const isModified = currentAns !== originalAns;
              const isLowConfidence = conf < 70;

              return (
                <div
                  key={qNum}
                  className={`grid grid-cols-12 items-center px-4 py-2 rounded-xl text-xs transition ${
                    isModified
                      ? 'bg-blue-600/10 border border-blue-500/30'
                      : isLowConfidence
                      ? 'bg-amber-500/5'
                      : 'hover:bg-slate-800/30'
                  }`}
                >
                  <div className="col-span-2 text-left font-mono font-bold text-slate-300 flex items-center space-x-1.5">
                    <span>Q{qNum}</span>
                    {isLowConfidence && (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    )}
                  </div>

                  <div className="col-span-2 text-center font-mono font-bold text-slate-400">
                    {originalAns}
                  </div>

                  <div className="col-span-2 text-center">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                      isLowConfidence ? 'bg-amber-500/20 text-amber-300 font-bold' : 'text-slate-400'
                    }`}>
                      {conf}%
                    </span>
                  </div>

                  <div className="col-span-6 flex items-center justify-end space-x-1">
                    {options.map((opt) => {
                      const isSelected = currentAns === opt;
                      return (
                        <button
                          key={opt}
                          onClick={() => handleSelectAnswer(qNum, opt)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                            isSelected
                              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/40 scale-105'
                              : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                          }`}
                        >
                          {opt === 'BLANK' ? 'Blank' : opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <div className="px-6 py-2 bg-rose-500/10 text-rose-300 text-xs border-t border-rose-500/30">
            {errorMsg}
          </div>
        )}

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={() => setCorrections({ ...(result.detected_answers || {}) })}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Corrections</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="inline-flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-600/30 transition disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Recalculating Score...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{t.saveCorrection}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

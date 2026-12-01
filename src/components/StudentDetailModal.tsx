import React from 'react';
import { 
  X, 
  Check, 
  X as XIcon, 
  AlertCircle, 
  Minus, 
  Printer, 
  Edit3, 
  Eye,
  Download
} from 'lucide-react';
import type { ScanResult } from '../types/omr';
import { translations, type Language } from '../utils/translations';
import { downloadExportFile } from '../utils/fileDownloader';

interface StudentDetailModalProps {
  result: ScanResult | null;
  onClose: () => void;
  onOpenCorrection: (result: ScanResult) => void;
  lang: Language;
}

export const StudentDetailModal: React.FC<StudentDetailModalProps> = ({
  result,
  onClose,
  onOpenCorrection,
  lang,
}) => {
  if (!result) return null;
  const t = translations[lang];

  const evaluations = result.evaluations || {};
  const questionCount = result.total_questions || 100;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Top Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold">
              ID
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-white text-lg">
                  {result.student_name}
                </h3>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-blue-300 border border-slate-700">
                  {result.student_id}
                </span>
                <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                  result.passed
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                }`}>
                  {result.passed ? t.pass : t.fail} ({result.score} pts / {result.percentage}%)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Class: {result.student_class} | Quiz: {result.quiz_name} | Page #{result.page_number}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onOpenCorrection(result)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/30 text-amber-300 text-xs font-semibold transition"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{t.review}</span>
            </button>

            <button
              onClick={() => downloadExportFile(`/api/export/pdf/${result.id}`, `Report_${result.student_id || result.id}.pdf`)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition"
              title="Download Student PDF Report Card"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.exportPdf}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body: Left is Scanned Image with Visual Overlay, Right is Answer Table */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Left: Scanned Sheet Overlay (7 cols) */}
          <div className="lg:col-span-7 bg-slate-950 p-4 overflow-auto flex flex-col items-center justify-center relative border-b lg:border-b-0 lg:border-r border-slate-800">
            <div className="text-xs text-slate-400 mb-2 flex items-center justify-between w-full max-w-lg px-2">
              <span>Scanned Sheet Alignment & Detection Overlay</span>
              <div className="flex items-center space-x-3 text-[11px]">
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1" /> Correct</span>
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 mr-1" /> Wrong</span>
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 mr-1" /> Key</span>
              </div>
            </div>

            <div className="relative border border-slate-800 rounded-2xl overflow-hidden shadow-2xl max-w-lg">
              {result.raw_image_path ? (
                <img
                  src={result.raw_image_path}
                  alt="Scanned Sheet Overlay"
                  className="w-full h-auto object-contain max-h-[72vh]"
                />
              ) : (
                <div className="p-16 text-center text-slate-500">Image preview not available</div>
              )}
            </div>
          </div>

          {/* Right: Question-by-Question List (5 cols) */}
          <div className="lg:col-span-5 bg-slate-900/60 p-4 overflow-y-auto flex flex-col space-y-4">
            {/* Score Summary Metrics */}
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="bg-emerald-950/40 border border-emerald-500/20 p-2.5 rounded-xl">
                <span className="text-[10px] text-emerald-400 uppercase font-semibold">Correct</span>
                <p className="text-lg font-bold text-emerald-300 mt-0.5">{result.correct}</p>
              </div>
              <div className="bg-rose-950/40 border border-rose-500/20 p-2.5 rounded-xl">
                <span className="text-[10px] text-rose-400 uppercase font-semibold">Wrong</span>
                <p className="text-lg font-bold text-rose-300 mt-0.5">{result.wrong}</p>
              </div>
              <div className="bg-slate-800/60 border border-slate-700/40 p-2.5 rounded-xl">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Blank</span>
                <p className="text-lg font-bold text-slate-300 mt-0.5">{result.blank}</p>
              </div>
              <div className="bg-purple-950/40 border border-purple-500/20 p-2.5 rounded-xl">
                <span className="text-[10px] text-purple-400 uppercase font-semibold">Attempted</span>
                <p className="text-lg font-bold text-purple-300 mt-0.5">{result.attempted}</p>
              </div>
            </div>

            {/* Questions Table */}
            <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/40">
              <div className="bg-slate-800/80 px-3 py-2 text-[11px] font-bold uppercase text-slate-400 grid grid-cols-12 text-center">
                <span className="col-span-2 text-left">Q#</span>
                <span className="col-span-3">Detected</span>
                <span className="col-span-3">Answer Key</span>
                <span className="col-span-2">Conf.</span>
                <span className="col-span-2 text-right">Result</span>
              </div>

              <div className="divide-y divide-slate-800 max-h-[56vh] overflow-y-auto">
                {Array.from({ length: questionCount }, (_, idx) => {
                  const qNum = idx + 1;
                  const qStr = String(qNum);
                  const evalInfo = evaluations[qStr];
                  const detectedAns = result.detected_answers?.[qStr] || 'BLANK';
                  const conf = result.confidences?.[qStr] || 95;
                  const correctKey = evalInfo?.correct_answer || '-';
                  const status = evalInfo?.status || (detectedAns === correctKey ? 'CORRECT' : 'WRONG');

                  return (
                    <div
                      key={qNum}
                      className={`px-3 py-2 text-xs grid grid-cols-12 items-center text-center transition ${
                        status === 'CORRECT'
                          ? 'bg-emerald-500/5 hover:bg-emerald-500/10'
                          : status === 'WRONG'
                          ? 'bg-rose-500/5 hover:bg-rose-500/10'
                          : 'hover:bg-slate-800/30'
                      }`}
                    >
                      <span className="col-span-2 text-left font-mono font-bold text-slate-400">
                        Q{qNum}
                      </span>

                      <span className="col-span-3 font-bold font-mono">
                        {detectedAns === 'BLANK' ? (
                          <span className="text-slate-500">Blank</span>
                        ) : detectedAns === 'MULTIPLE' ? (
                          <span className="text-amber-400">Multiple</span>
                        ) : (
                          <span className="text-white bg-slate-800 px-2 py-0.5 rounded">
                            {detectedAns}
                          </span>
                        )}
                      </span>

                      <span className="col-span-3 font-mono font-semibold text-amber-300">
                        {correctKey || '-'}
                      </span>

                      <span className="col-span-2 text-[11px] text-slate-400">
                        {Math.round(conf)}%
                      </span>

                      <span className="col-span-2 text-right">
                        {detectedAns === 'BLANK' ? (
                          <Minus className="w-4 h-4 text-slate-500 inline-block" />
                        ) : status === 'CORRECT' ? (
                          <Check className="w-4 h-4 text-emerald-400 inline-block font-extrabold" />
                        ) : (
                          <XIcon className="w-4 h-4 text-rose-400 inline-block font-extrabold" />
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

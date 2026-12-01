import React, { useEffect, useState } from 'react';
import { 
  FileCheck, 
  Download, 
  Layers, 
  Target, 
  ExternalLink 
} from 'lucide-react';
import { omrApi } from '../services/omrApi';
import type { TemplateInfo } from '../types/omr';
import { translations, type Language } from '../utils/translations';

interface TemplateViewProps {
  lang: Language;
}

export const TemplateView: React.FC<TemplateViewProps> = ({ lang }) => {
  const t = translations[lang];
  const [template, setTemplate] = useState<TemplateInfo | null>(null);

  useEffect(() => {
    omrApi.getTemplate().then(setTemplate).catch(() => {});
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <FileCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-bold text-white">ClassGrade 100 Question Sheet V2 (Reference Template)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            This is the exact calibrated OMR template used by the OpenCV pipeline. 
            All bubble regions and marker coordinates are normalized from this master vector definition.
          </p>
        </div>

        <a
          href="/ZipGrade100QuestionV2.pdf"
          download="ClassGrade100QuestionV2.pdf"
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/30 transition self-start md:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Download Master PDF Sheet</span>
        </a>
      </div>

      {/* Grid: Left is Specs, Right is Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Specs List */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-800 text-sm font-bold text-white">
            <Layers className="w-4 h-4 text-blue-400" />
            <span>Calibrated Specifications</span>
          </div>

          <div className="space-y-2.5 text-xs text-slate-300">
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Template ID:</span>
              <span className="font-mono font-bold text-white">ClassGrade100QuestionV2</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Total Questions:</span>
              <span className="font-semibold text-white">100 Questions</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Options:</span>
              <span className="font-mono font-bold text-amber-300">A, B, C, D, E (5 options)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Columns Layout:</span>
              <span className="font-semibold text-white">4 Vertical Columns</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Col 1 & Col 2:</span>
              <span className="text-slate-300">Q1-20 & Q21-40 (20 Qs each)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Col 3 & Col 4:</span>
              <span className="text-slate-300">Q41-70 & Q71-100 (30 Qs each)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Student ID Section:</span>
              <span className="font-semibold text-white">9 Columns × 10 Rows (0 to 9)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Answer Key Marker:</span>
              <span className="font-semibold text-white">1 Column × 5 Rows (A to E)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Alignment Markers:</span>
              <span className="font-semibold text-emerald-400">4 Corner Squares + 2 Mid-Edge</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Aspect Ratio (H / W):</span>
              <span className="font-mono font-bold text-slate-200">1.3475 (Standard Letter)</span>
            </div>
          </div>
        </div>

        {/* Master Sheet Preview */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col items-center">
          <div className="flex items-center justify-between w-full pb-3 border-b border-slate-800 mb-4 text-xs">
            <span className="font-bold text-white flex items-center space-x-2">
              <Target className="w-4 h-4 text-emerald-400" />
              <span>Official Reference Template Preview (300 DPI)</span>
            </span>
            <span className="text-slate-400">Clean Master Template</span>
          </div>

          <div className="relative border border-slate-700 rounded-2xl overflow-hidden shadow-2xl max-w-md">
            <img
              src="/template_preview_300dpi.png"
              alt="ClassGrade 100 Question Sheet V2 Template Preview"
              className="w-full h-auto object-contain max-h-[70vh]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

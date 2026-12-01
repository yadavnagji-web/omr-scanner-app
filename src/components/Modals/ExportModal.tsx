import React, { useState } from 'react';
import { X, Download, FileImage, FileText, Printer, Check, Sparkles, ShieldCheck } from 'lucide-react';
import type { DesignProject } from '../../types/editor';

interface ExportModalProps {
  project: DesignProject;
  onClose: () => void;
  onExportPng: (dpi: 96 | 150 | 300) => void;
  onExportJpg: (dpi: 96 | 150 | 300, quality: number) => void;
  onExportPdf: (dpi: 96 | 150 | 300) => void;
  onPrint: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  project,
  onClose,
  onExportPng,
  onExportJpg,
  onExportPdf,
  onPrint
}) => {
  const [format, setFormat] = useState<'pdf' | 'png' | 'jpeg'>('pdf');
  const [dpi, setDpi] = useState<300 | 150 | 96>(300);
  const [jpgQuality, setJpgQuality] = useState<number>(0.95);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      if (format === 'pdf') {
        await onExportPdf(dpi);
      } else if (format === 'png') {
        onExportPng(dpi);
      } else if (format === 'jpeg') {
        onExportJpg(dpi, jpgQuality);
      }
      onClose();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 text-slate-200 select-none">
      <div className="w-full max-w-lg bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-purple-950/80 to-slate-900 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Download className="w-5 h-5 text-amber-400" />
            <h3 className="font-serif text-lg font-bold text-amber-300">
              Download & Print Wedding Card
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Format Selector */}
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Select Output Format
            </span>
            <div className="grid grid-cols-3 gap-3">
              {/* PDF */}
              <button
                onClick={() => setFormat('pdf')}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                  format === 'pdf'
                    ? 'bg-purple-950/70 border-amber-400 text-amber-300 ring-1 ring-amber-400'
                    : 'bg-slate-800/60 border-slate-700 hover:border-slate-600 text-slate-300'
                }`}
              >
                <FileText className="w-6 h-6 mb-1 text-rose-400" />
                <span className="text-xs font-bold">PDF Print Ready</span>
                <span className="text-[10px] text-slate-400 mt-0.5">Press Standard</span>
              </button>

              {/* PNG */}
              <button
                onClick={() => setFormat('png')}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                  format === 'png'
                    ? 'bg-purple-950/70 border-amber-400 text-amber-300 ring-1 ring-amber-400'
                    : 'bg-slate-800/60 border-slate-700 hover:border-slate-600 text-slate-300'
                }`}
              >
                <FileImage className="w-6 h-6 mb-1 text-emerald-400" />
                <span className="text-xs font-bold">PNG High-Res</span>
                <span className="text-[10px] text-slate-400 mt-0.5">Sharp Vector</span>
              </button>

              {/* JPG */}
              <button
                onClick={() => setFormat('jpeg')}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                  format === 'jpeg'
                    ? 'bg-purple-950/70 border-amber-400 text-amber-300 ring-1 ring-amber-400'
                    : 'bg-slate-800/60 border-slate-700 hover:border-slate-600 text-slate-300'
                }`}
              >
                <FileImage className="w-6 h-6 mb-1 text-cyan-400" />
                <span className="text-xs font-bold">JPG Picture</span>
                <span className="text-[10px] text-slate-400 mt-0.5">WhatsApp / Web</span>
              </button>
            </div>
          </div>

          {/* DPI Resolution Selector */}
          <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">
                Resolution & Print Density
              </span>
              <span className="text-xs font-mono text-amber-300 font-bold">{dpi} DPI</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setDpi(300)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                  dpi === 300
                    ? 'bg-amber-400 text-slate-950 border-amber-400 shadow'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                300 DPI (Press)
              </button>
              <button
                onClick={() => setDpi(150)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                  dpi === 150
                    ? 'bg-amber-400 text-slate-950 border-amber-400 shadow'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                150 DPI (Proof)
              </button>
              <button
                onClick={() => setDpi(96)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                  dpi === 96
                    ? 'bg-amber-400 text-slate-950 border-amber-400 shadow'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                96 DPI (Web)
              </button>
            </div>

            <p className="text-[11px] text-slate-400">
              {dpi === 300
                ? '★ Recommended for Indian printing presses (Offset & Digital 300 DPI ultra-high sharpness).'
                : dpi === 150
                ? 'Balanced file size for digital proofing and client approval.'
                : 'Lightweight format ideal for sharing via WhatsApp and email.'}
            </p>
          </div>

          {/* Quality Slider for JPEG */}
          {format === 'jpeg' && (
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-300 font-semibold">Image Quality</span>
                <span className="font-mono text-amber-300">{Math.round(jpgQuality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.0}
                step={0.05}
                value={jpgQuality}
                onChange={(e) => setJpgQuality(parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          )}

          {/* Direct Print Alternative */}
          <div className="flex items-center justify-between p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
            <div className="flex items-center space-x-2">
              <Printer className="w-4 h-4 text-slate-400" />
              <span className="text-xs text-slate-300">Need to print directly to connected printer?</span>
            </div>
            <button
              onClick={() => {
                onPrint();
                onClose();
              }}
              className="text-xs font-semibold text-amber-300 hover:underline"
            >
              Print Now
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleDownload}
            disabled={isExporting}
            className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 shadow-md shadow-amber-500/20 transition-all flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Generating...' : `Download ${format.toUpperCase()}`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

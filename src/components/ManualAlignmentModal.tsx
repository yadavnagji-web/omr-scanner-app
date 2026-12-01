import React, { useState, useRef } from 'react';
import { X, Crosshair, RotateCcw, Check, Loader2 } from 'lucide-react';
import { omrApi } from '../services/omrApi';
import { translations, type Language } from '../utils/translations';

interface ManualAlignmentModalProps {
  batchId: string;
  pageNumber: number;
  imageUrl: string;
  onClose: () => void;
  onSuccess: (result: any) => void;
  lang: Language;
}

export const ManualAlignmentModal: React.FC<ManualAlignmentModalProps> = ({
  batchId,
  pageNumber,
  imageUrl,
  onClose,
  onSuccess,
  lang,
}) => {
  const t = translations[lang];
  const imgRef = useRef<HTMLImageElement>(null);
  
  // Points in natural image coordinates [[x, y], ...]
  const [points, setPoints] = useState<number[][]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stepLabels = [
    '1. Top-Left Marker',
    '2. Top-Right Marker',
    '3. Bottom-Left Marker',
    '4. Bottom-Right Marker',
  ];

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (points.length >= 4 || !imgRef.current) return;

    const rect = imgRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Scale to natural image dimensions
    const scaleX = imgRef.current.naturalWidth / rect.width;
    const scaleY = imgRef.current.naturalHeight / rect.height;

    const naturalX = Math.round(clickX * scaleX);
    const naturalY = Math.round(clickY * scaleY);

    setPoints([...points, [naturalX, naturalY]]);
  };

  const handleApply = async () => {
    if (points.length !== 4) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await omrApi.processPage(batchId, pageNumber, points);
      if (res.success) {
        onSuccess(res);
        onClose();
      } else {
        setErrorMsg(res.error || 'Manual alignment failed. Please re-check points.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error processing alignment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Crosshair className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-white text-base">
              {t.manualAlignment} (Page {pageNumber})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Instructions banner */}
        <div className="bg-slate-950 px-6 py-3 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="text-slate-300">
            <span className="text-blue-400 font-semibold mr-2">Instruction:</span>
            {points.length < 4 ? (
              <span>Click on the <b>{stepLabels[points.length]}</b> (black square marker).</span>
            ) : (
              <span className="text-emerald-400 font-semibold">All 4 corner markers selected! Ready to align.</span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-slate-400">Markers Clicked:</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold">
              {points.length} / 4
            </span>
          </div>
        </div>

        {/* Interactive Clickable Canvas / Image */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-950/60 relative select-none">
          <div className="relative inline-block border border-slate-700 rounded-xl overflow-hidden shadow-inner">
            <img
              ref={imgRef}
              src={imageUrl}
              alt="Manual Align Reference"
              onClick={handleImageClick}
              className={`max-h-[60vh] object-contain ${points.length < 4 ? 'cursor-crosshair' : 'cursor-default'}`}
            />

            {/* Render Target Pins */}
            {points.map((pt, idx) => {
              const imgEl = imgRef.current;
              if (!imgEl) return null;
              const rect = imgEl.getBoundingClientRect();
              const scaleX = rect.width / imgEl.naturalWidth;
              const scaleY = rect.height / imgEl.naturalHeight;
              const px = pt[0] * scaleX;
              const py = pt[1] * scaleY;

              return (
                <div
                  key={idx}
                  style={{ left: `${px}px`, top: `${py}px` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
                >
                  <div className="w-6 h-6 rounded-full bg-blue-500 text-white font-bold text-xs flex items-center justify-center border-2 border-white shadow-lg animate-bounce">
                    {idx + 1}
                  </div>
                  <span className="text-[10px] font-bold text-white bg-slate-900/90 px-1.5 py-0.5 rounded shadow mt-1 whitespace-nowrap">
                    {['TL', 'TR', 'BL', 'BR'][idx]}
                  </span>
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

        {/* Footer Actions */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={() => setPoints([])}
            disabled={points.length === 0}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold disabled:opacity-40 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetPoints}</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              disabled={points.length !== 4 || loading}
              className="inline-flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md disabled:opacity-40 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Warping & Processing...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{t.applyAlignment}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

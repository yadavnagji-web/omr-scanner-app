import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import type { PageData } from '../../types/editor';

interface PreviewModalProps {
  pages: PageData[];
  currentPageIndex: number;
  currentPreviewUrl: string;
  onClose: () => void;
  onSwitchPage: (index: number) => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({
  pages,
  currentPageIndex,
  currentPreviewUrl,
  onClose,
  onSwitchPage
}) => {
  const [zoom, setZoom] = useState(1);

  const currentPage = pages[currentPageIndex];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 backdrop-blur-md text-white select-none">
      {/* Top Bar */}
      <div className="h-14 px-6 border-b border-amber-500/20 bg-slate-900/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className="font-serif text-amber-300 font-bold text-sm tracking-wide">
            Wedding Card Live Preview
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-xs text-slate-300 font-mono">
            Page {currentPageIndex + 1} of {pages.length}: {currentPage?.name}
          </span>
        </div>

        {/* Zoom & Page Navigation */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1 bg-slate-800 p-1 rounded-lg border border-slate-700">
            <button
              onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
              className="p-1 hover:text-amber-300 rounded"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono px-2 text-amber-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom(Math.min(2.5, zoom + 0.1))}
              className="p-1 hover:text-amber-300 rounded"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Preview Center Stage */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-8 relative">
        {/* Previous Page Arrow */}
        {pages.length > 1 && currentPageIndex > 0 && (
          <button
            onClick={() => onSwitchPage(currentPageIndex - 1)}
            className="absolute left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-amber-300 shadow-xl transition-transform hover:scale-110 z-20 cursor-pointer"
            title="Previous Page"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* Card Mockup Showcase */}
        <div
          className="relative transition-transform duration-100 ease-out shadow-[0_25px_80px_rgba(0,0,0,0.9)] rounded-md overflow-hidden border border-amber-500/40"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center'
          }}
        >
          {currentPreviewUrl ? (
            <img
              src={currentPreviewUrl}
              alt="Final Wedding Card Preview"
              className="max-h-[80vh] w-auto object-contain block"
            />
          ) : (
            <div className="w-[500px] h-[700px] bg-slate-800 flex items-center justify-center text-slate-400">
              Rendering Card Preview...
            </div>
          )}
        </div>

        {/* Next Page Arrow */}
        {pages.length > 1 && currentPageIndex < pages.length - 1 && (
          <button
            onClick={() => onSwitchPage(currentPageIndex + 1)}
            className="absolute right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-amber-300 shadow-xl transition-transform hover:scale-110 z-20 cursor-pointer"
            title="Next Page"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Bottom Thumbnail Switcher */}
      {pages.length > 1 && (
        <div className="h-16 bg-slate-900/90 border-t border-slate-800 px-6 flex items-center justify-center space-x-3">
          {pages.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => onSwitchPage(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                idx === currentPageIndex
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              Page {idx + 1}: {p.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

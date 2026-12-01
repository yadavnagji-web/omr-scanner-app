import React, { useState } from 'react';
import { Plus, Copy, Trash2, ChevronLeft, ChevronRight, Edit3 } from 'lucide-react';
import type { PageData } from '../types/editor';

interface BottomBarProps {
  pages: PageData[];
  currentPageIndex: number;
  onSwitchPage: (index: number) => void;
  onAddPage: () => void;
  onDuplicatePage: (index: number) => void;
  onDeletePage: (index: number) => void;
  onRenamePage: (index: number, newName: string) => void;
  onReorderPage: (from: number, to: number) => void;
  onApplyFillColor?: (color: string) => void;
  onApplyStrokeColor?: (color: string) => void;
  currentFill?: string;
  currentStroke?: string;
}

export const CORELDRAW_PALETTE = [
  { name: 'None / Transparent', hex: 'transparent', border: '#64748b' },
  { name: 'Darkest Black', hex: '#000000' },
  { name: 'Pure White', hex: '#FFFFFF', border: '#94a3b8' },
  { name: '90% Black', hex: '#111827' },
  { name: '80% Black', hex: '#1F2937' },
  { name: '70% Gray', hex: '#374151' },
  { name: '50% Gray', hex: '#6B7280' },
  { name: '30% Gray', hex: '#9CA3AF' },
  { name: '10% Gray', hex: '#E5E7EB' },
  { name: 'Deep Crimson Wedding Red', hex: '#991B1B' },
  { name: 'Sindoor Vermilion', hex: '#DC2626' },
  { name: 'Marigold Genda Orange', hex: '#EA580C' },
  { name: 'Haldi Amber Gold', hex: '#F59E0B' },
  { name: 'Royal Press Gold', hex: '#D4AF37' },
  { name: 'Bright Yellow', hex: '#FACC15' },
  { name: 'Mehndi Green', hex: '#15803D' },
  { name: 'Forest Green', hex: '#166534' },
  { name: 'Royal Emerald Green', hex: '#064E3B' },
  { name: 'Cyan Process', hex: '#06B6D4' },
  { name: 'Sky Blue', hex: '#0284C7' },
  { name: 'Royal Navy Blue', hex: '#1E3A8A' },
  { name: 'Indigo Press', hex: '#4338CA' },
  { name: 'Royal Purple', hex: '#7C3AED' },
  { name: 'Rani Magenta Pink', hex: '#BE185D' },
  { name: 'Rose Gold Pink', hex: '#DB2777' },
  { name: 'Sandalwood Chandan Brown', hex: '#78350F' },
  { name: 'Deep Earth Brown', hex: '#451A03' }
];

export const BottomBar: React.FC<BottomBarProps> = ({
  pages,
  currentPageIndex,
  onSwitchPage,
  onAddPage,
  onDuplicatePage,
  onDeletePage,
  onRenamePage,
  onReorderPage,
  onApplyFillColor,
  onApplyStrokeColor,
  currentFill = '#000000',
  currentStroke = 'transparent'
}) => {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [nameInput, setNameInput] = useState('');

  const startRename = (index: number, currentName: string) => {
    setEditingIndex(index);
    setNameInput(currentName);
  };

  const submitRename = (index: number) => {
    setEditingIndex(null);
    if (nameInput.trim()) {
      onRenamePage(index, nameInput.trim());
    }
  };

  return (
    <footer className="h-20 bg-slate-900 border-t border-amber-500/20 px-4 flex items-center justify-between z-20 select-none">
      {/* Pages Title / Count */}
      <div className="flex items-center space-x-2 mr-4">
        <span className="text-xs font-semibold text-amber-300 font-serif">
          Pages ({pages.length})
        </span>
      </div>

      {/* Pages Carousel Thumbnail Strip */}
      <div className="flex-1 flex items-center space-x-3 overflow-x-auto py-2 scrollbar-thin">
        {pages.map((page, idx) => {
          const isActive = idx === currentPageIndex;

          return (
            <div
              key={page.id}
              onClick={() => onSwitchPage(idx)}
              className={`group relative flex-shrink-0 cursor-pointer rounded-lg p-1.5 transition-all border ${
                isActive
                  ? 'bg-purple-950/60 border-amber-400 shadow-md shadow-amber-500/20 ring-1 ring-amber-400'
                  : 'bg-slate-800/80 border-slate-700 hover:border-amber-400/50 hover:bg-slate-800'
              }`}
            >
              {/* Mini Card Thumbnail Preview */}
              <div className="w-16 h-12 bg-slate-950 rounded flex items-center justify-center overflow-hidden border border-slate-700/50 relative">
                {page.thumbnail ? (
                  <img src={page.thumbnail} alt={page.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-[10px] text-amber-200/80 font-serif font-bold text-center px-1">
                    {typeof page.name === 'string' ? page.name.split(' ')[0] : 'Page'}
                  </div>
                )}

                {/* Page Index Badge */}
                <div className="absolute top-0.5 left-0.5 bg-slate-900/90 text-amber-300 text-[9px] font-mono px-1 rounded">
                  {idx + 1}
                </div>
              </div>

              {/* Title & Inline Edit */}
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-300 w-16">
                {editingIndex === idx ? (
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onBlur={() => submitRename(idx)}
                    onKeyDown={(e) => e.key === 'Enter' && submitRename(idx)}
                    autoFocus
                    className="w-full bg-slate-700 text-white rounded text-[10px] px-1 py-0.5 outline-none"
                  />
                ) : (
                  <span className="truncate max-w-[50px] font-medium" title={page.name}>
                    {page.name}
                  </span>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    startRename(idx, page.name);
                  }}
                  className="opacity-0 group-hover:opacity-100 hover:text-amber-300 transition-opacity"
                  title="Rename Page"
                >
                  <Edit3 className="w-2.5 h-2.5" />
                </button>
              </div>

              {/* Hover Quick Action Buttons */}
              <div className="absolute -top-7 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-1 bg-slate-900 border border-slate-700 px-1.5 py-0.5 rounded-lg shadow-lg z-30">
                {/* Reorder Left */}
                {idx > 0 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onReorderPage(idx, idx - 1);
                    }}
                    className="p-1 text-slate-300 hover:text-amber-300 hover:bg-slate-800 rounded"
                    title="Move Page Left"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                )}

                {/* Duplicate */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicatePage(idx);
                  }}
                  className="p-1 text-slate-300 hover:text-amber-300 hover:bg-slate-800 rounded"
                  title="Duplicate Page"
                >
                  <Copy className="w-3 h-3" />
                </button>

                {/* Delete */}
                {pages.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeletePage(idx);
                    }}
                    className="p-1 text-slate-300 hover:text-red-400 hover:bg-slate-800 rounded"
                    title="Delete Page"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}

                {/* Reorder Right */}
                {idx < pages.length - 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onReorderPage(idx, idx + 1);
                    }}
                    className="p-1 text-slate-300 hover:text-amber-300 hover:bg-slate-800 rounded"
                    title="Move Page Right"
                  >
                    <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Add New Page Button */}
        <button
          onClick={() => onAddPage()}
          className="flex-shrink-0 h-12 w-16 rounded-lg border-2 border-dashed border-amber-500/40 hover:border-amber-400 bg-amber-500/5 hover:bg-amber-500/15 flex flex-col items-center justify-center text-amber-300 transition-colors group cursor-pointer"
          title="Add New Card Page"
        >
          <Plus className="w-3.5 h-3.5 mb-0.5 group-hover:scale-110 transition-transform" />
          <span className="text-[9px] font-medium font-sans">Add Page</span>
        </button>
      </div>

      {/* 🎨 CorelDraw Color System Palette Strip */}
      <div className="w-full h-7 border-t border-slate-800/80 pt-1 flex items-center justify-between overflow-hidden">
        {/* CorelDraw Status: Fill & Stroke Indicators */}
        <div className="flex items-center space-x-1.5 pr-2 border-r border-slate-800 text-[10px] text-slate-400 font-mono shrink-0">
          <div
            className="flex items-center space-x-1 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-700"
            title={`Active Fill Color: ${currentFill}`}
          >
            <span className="text-amber-400 font-bold text-[9px]">F:</span>
            <span
              className="w-3 h-3 rounded-xs border border-slate-600 shadow-inner"
              style={{ backgroundColor: currentFill }}
            />
          </div>
          <div
            className="flex items-center space-x-1 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-700"
            title={`Active Outline (Stroke) Color: ${currentStroke}`}
          >
            <span className="text-amber-400 font-bold text-[9px]">S:</span>
            <span
              className="w-3 h-3 rounded-xs border-2 border-amber-400/80 shadow-inner"
              style={{ backgroundColor: currentStroke === 'transparent' ? 'transparent' : currentStroke }}
            />
          </div>
          <span className="hidden xl:inline text-[9px] text-slate-500 font-sans">
            Left: Fill | Right: Outline
          </span>
        </div>

        {/* Color Swatches */}
        <div className="flex-1 flex items-center space-x-1 px-2 overflow-x-auto scrollbar-none">
          {CORELDRAW_PALETTE.map((swatch, sIdx) => {
            const isTransparent = swatch.hex === 'transparent';

            return (
              <button
                key={sIdx}
                type="button"
                onClick={() => onApplyFillColor && onApplyFillColor(swatch.hex)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (onApplyStrokeColor) onApplyStrokeColor(swatch.hex);
                }}
                className="w-4 h-4 rounded-xs shrink-0 cursor-pointer hover:scale-125 transition-transform relative group shadow-sm"
                style={{
                  backgroundColor: isTransparent ? '#1e293b' : swatch.hex,
                  border: swatch.border ? `1px solid ${swatch.border}` : '1px solid rgba(255,255,255,0.15)'
                }}
                title={`${swatch.name}\n• Left Click: Set Fill\n• Right Click: Set Outline`}
              >
                {isTransparent && (
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] text-red-500 font-bold leading-none select-none">
                    ✕
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </footer>
  );
};

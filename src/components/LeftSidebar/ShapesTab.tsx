import React from 'react';
import { Square, Circle as CircleIcon, Triangle, Minus, Star, Shield } from 'lucide-react';

interface ShapesTabProps {
  onAddShape: (type: 'rect' | 'circle' | 'triangle' | 'line', options?: any) => void;
}

export const ShapesTab: React.FC<ShapesTabProps> = ({ onAddShape }) => {
  return (
    <div className="flex flex-col h-full text-slate-200 overflow-y-auto p-3 space-y-4">
      <div>
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Basic Geometric Shapes
        </span>
        <div className="grid grid-cols-2 gap-2.5 mt-2">
          {/* Rectangle */}
          <button
            onClick={() => onAddShape('rect', { width: 220, height: 140, fill: '#8B0000', stroke: '#D4AF37', strokeWidth: 2, rx: 8 })}
            className="p-3 bg-slate-800/70 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer group"
          >
            <Square className="w-8 h-8 text-amber-400 mb-1.5 group-hover:scale-110 transition-transform" />
            <span className="text-xs text-slate-200 font-medium">Rectangle / Box</span>
          </button>

          {/* Circle */}
          <button
            onClick={() => onAddShape('circle', { radius: 70, fill: '#D4AF37', stroke: '#8B0000', strokeWidth: 2 })}
            className="p-3 bg-slate-800/70 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer group"
          >
            <CircleIcon className="w-8 h-8 text-amber-400 mb-1.5 group-hover:scale-110 transition-transform" />
            <span className="text-xs text-slate-200 font-medium">Circle / Seal</span>
          </button>

          {/* Triangle */}
          <button
            onClick={() => onAddShape('triangle', { width: 120, height: 100, fill: '#8B0000' })}
            className="p-3 bg-slate-800/70 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer group"
          >
            <Triangle className="w-8 h-8 text-amber-400 mb-1.5 group-hover:scale-110 transition-transform" />
            <span className="text-xs text-slate-200 font-medium">Triangle</span>
          </button>

          {/* Golden Line Divider */}
          <button
            onClick={() => onAddShape('line', { stroke: '#D4AF37', strokeWidth: 3 })}
            className="p-3 bg-slate-800/70 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer group"
          >
            <Minus className="w-8 h-8 text-amber-400 mb-1.5 group-hover:scale-110 transition-transform" />
            <span className="text-xs text-slate-200 font-medium">Gold Line Divider</span>
          </button>
        </div>
      </div>

      {/* Wedding Badges & Card Frames */}
      <div>
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Wedding Text Badges & Frames
        </span>
        <div className="space-y-2 mt-2">
          <button
            onClick={() => onAddShape('rect', { width: 340, height: 60, fill: '#3B0764', stroke: '#FFD700', strokeWidth: 2, rx: 30 })}
            className="w-full p-2.5 bg-slate-800/70 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer"
          >
            <span className="text-xs text-slate-200">Royal Pill Badge (340 × 60)</span>
            <div className="w-14 h-6 rounded-full bg-purple-900 border border-amber-400" />
          </button>

          <button
            onClick={() => onAddShape('rect', { width: 320, height: 200, fill: 'transparent', stroke: '#D4AF37', strokeWidth: 3, rx: 12 })}
            className="w-full p-2.5 bg-slate-800/70 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer"
          >
            <span className="text-xs text-slate-200">Gold Inset Card Border (320 × 200)</span>
            <div className="w-14 h-8 rounded border-2 border-amber-400" />
          </button>
        </div>
      </div>
    </div>
  );
};

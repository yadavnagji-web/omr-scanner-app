import React, { useState } from 'react';
import { Palette, Sparkles } from 'lucide-react';
import { SAMPLE_BACKGROUNDS } from '../../data/sampleBackgrounds';

interface BackgroundsTabProps {
  onSetBackground: (value: string) => void;
}

export const BackgroundsTab: React.FC<BackgroundsTabProps> = ({ onSetBackground }) => {
  const [customColor, setCustomColor] = useState('#6B0F1A');

  const solidColors = SAMPLE_BACKGROUNDS.filter(b => b.type === 'color');
  const gradients = SAMPLE_BACKGROUNDS.filter(b => b.type === 'gradient');

  return (
    <div className="flex flex-col h-full text-slate-200 overflow-y-auto p-3 space-y-4">
      {/* Custom Color Picker */}
      <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 space-y-2">
        <span className="text-[11px] font-semibold text-slate-300 flex items-center">
          <Palette className="w-3.5 h-3.5 text-amber-400 mr-1.5" />
          Custom Background Color
        </span>
        <div className="flex items-center space-x-2">
          <input
            type="color"
            value={customColor}
            onChange={(e) => {
              setCustomColor(e.target.value);
              onSetBackground(e.target.value);
            }}
            className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
          />
          <input
            type="text"
            value={customColor}
            onChange={(e) => {
              setCustomColor(e.target.value);
              onSetBackground(e.target.value);
            }}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-amber-300 uppercase outline-none"
          />
        </div>
      </div>

      {/* Royal Wedding Solid Colors */}
      <div className="space-y-2">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Royal Wedding Palette
        </span>
        <div className="grid grid-cols-3 gap-2">
          {solidColors.map(item => (
            <button
              key={item.id}
              onClick={() => onSetBackground(item.value)}
              className="group p-2 rounded-xl border border-slate-700/80 hover:border-amber-400 flex flex-col items-center bg-slate-800/60 hover:bg-slate-800 transition-all cursor-pointer"
            >
              <div
                className="w-full h-12 rounded-lg shadow-inner border border-white/10 group-hover:scale-105 transition-transform"
                style={{ backgroundColor: item.value }}
              />
              <span className="text-[10px] text-slate-300 mt-1.5 truncate max-w-full font-medium">
                {item.name.split('(')[0]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Luxury Gradients */}
      <div className="space-y-2">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Luxury Indian Gradients
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {gradients.map(item => (
            <button
              key={item.id}
              onClick={() => onSetBackground(item.value)}
              className="group p-2 rounded-xl border border-slate-700/80 hover:border-amber-400 flex flex-col items-center bg-slate-800/60 hover:bg-slate-800 transition-all cursor-pointer text-left"
            >
              <div
                className="w-full h-16 rounded-lg shadow-inner border border-white/10 group-hover:scale-105 transition-transform"
                style={{ background: item.value }}
              />
              <span className="text-[10px] text-slate-200 mt-1.5 truncate max-w-full font-medium">
                {item.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

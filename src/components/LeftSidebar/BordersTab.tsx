import React, { useState } from 'react';
import { SAMPLE_BORDERS } from '../../data/sampleBorders';
import type { BorderPreset } from '../../data/sampleBorders';

interface BordersTabProps {
  onAddSvg: (svgString: string, name: string) => void;
}

export const BordersTab: React.FC<BordersTabProps> = ({ onAddSvg }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Indian Traditional', 'Royal Gold', 'Floral', 'Modern Minimal'];

  const filtered = selectedCategory === 'All'
    ? SAMPLE_BORDERS
    : SAMPLE_BORDERS.filter(b => b.category === selectedCategory);

  return (
    <div className="flex flex-col h-full text-slate-200">
      {/* Category Filter */}
      <div className="p-3 border-b border-slate-800">
        <div className="flex items-center space-x-1.5 overflow-x-auto py-1 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`flex-shrink-0 text-[11px] px-2.5 py-1 rounded-full font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-semibold shadow-sm'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Borders Grid */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <div className="text-[11px] text-slate-400 px-1">
          {filtered.length} Wedding Frames & Borders
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {filtered.map(border => (
            <div
              key={border.id}
              onClick={() => onAddSvg(border.svgString, border.name)}
              className="group relative bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 hover:border-amber-400 rounded-xl p-2 cursor-pointer transition-all flex flex-col items-center shadow hover:scale-[1.02]"
              title={`Add ${border.name}`}
            >
              <div
                className="w-full h-32 flex items-center justify-center p-1 [&>svg]:w-full [&>svg]:h-full"
                dangerouslySetInnerHTML={{ __html: border.svgString }}
              />
              <span className="text-[10px] text-slate-300 group-hover:text-amber-300 mt-2 truncate max-w-full font-medium text-center">
                {border.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

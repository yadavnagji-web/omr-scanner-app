import React from 'react';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  CaseSensitive,
  Plus,
  Minus,
  Palette,
  Sparkles
} from 'lucide-react';
import type { FabricObject } from 'fabric';

interface TextPropertyBarProps {
  activeObject: FabricObject | null;
  selectedType: string;
  onUpdate: (props: Record<string, any>) => void;
}

const FONTS_LIST = [
  { label: 'Rozha One (शाही हिंदी)', value: "'Rozha One', serif" },
  { label: 'Tiro Devanagari (पारंपरिक हिंदी)', value: "'Tiro Devanagari Hindi', serif" },
  { label: 'Yatra One (देवनागरी हेडिंग)', value: "'Yatra One', cursive" },
  { label: 'Mukta Clean Hindi', value: "'Mukta', sans-serif" },
  { label: 'Noto Serif Devanagari', value: "'Noto Serif Devanagari', serif" },
  { label: 'Noto Serif Gujarati (શુભ લગ્ન)', value: "'Noto Serif Gujarati', serif" },
  { label: 'Cinzel Decorative (Royal Serif)', value: "'Cinzel Decorative', serif" },
  { label: 'Playfair Display Luxury', value: "'Playfair Display', serif" },
  { label: 'Great Vibes Calligraphy', value: "'Great Vibes', cursive" },
  { label: 'Alex Brush Cursive', value: "'Alex Brush', cursive" },
  { label: 'Marcellus Classic', value: "'Marcellus', serif" },
  { label: 'Poppins Modern', value: "'Poppins', sans-serif" }
];

export const TextPropertyBar: React.FC<TextPropertyBarProps> = ({
  activeObject,
  selectedType,
  onUpdate
}) => {
  if (!activeObject || selectedType !== 'text') return null;

  const textObj = activeObject as any;
  const fontFamily = textObj.fontFamily || "'Rozha One', serif";
  const fontSize = Math.round(textObj.fontSize || 32);
  const fill = typeof textObj.fill === 'string' ? textObj.fill : '#000000';
  const textAlign = textObj.textAlign || 'center';
  const isBold = textObj.fontWeight === 'bold' || textObj.fontWeight === 700;
  const isItalic = textObj.fontStyle === 'italic';
  const isUnderline = Boolean(textObj.underline);
  const charSpacing = textObj.charSpacing || 0;
  const lineHeight = textObj.lineHeight || 1.2;

  const toggleBold = () => {
    onUpdate({ fontWeight: isBold ? 'normal' : 'bold' });
  };

  const toggleItalic = () => {
    onUpdate({ fontStyle: isItalic ? 'normal' : 'italic' });
  };

  const toggleUnderline = () => {
    onUpdate({ underline: !isUnderline });
  };

  const changeCase = (mode: 'upper' | 'lower' | 'title') => {
    const str = textObj.text || '';
    let newStr = str;
    if (mode === 'upper') newStr = str.toUpperCase();
    else if (mode === 'lower') newStr = str.toLowerCase();
    else if (mode === 'title') {
      newStr = str.replace(/\b\w/g, (c: string) => c.toUpperCase());
    }
    onUpdate({ text: newStr });
  };

  return (
    <div className="h-10 bg-slate-900/95 backdrop-blur-md border-b border-amber-500/30 px-3 flex items-center space-x-2 text-slate-200 select-none shadow-md z-10 overflow-x-auto scrollbar-none">
      <div className="flex items-center space-x-1 pr-2 border-r border-slate-700/60 text-[11px] font-semibold text-amber-300">
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        <span className="hidden sm:inline">Text Property Bar</span>
      </div>

      {/* Font Family Selector */}
      <div className="flex items-center space-x-1">
        <select
          value={fontFamily}
          onChange={(e) => onUpdate({ fontFamily: e.target.value })}
          className="bg-slate-800 border border-slate-700 hover:border-amber-400/80 rounded-md px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400 max-w-[170px] truncate font-medium cursor-pointer"
        >
          {FONTS_LIST.map(f => (
            <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <div className="h-4 w-px bg-slate-700" />

      {/* Font Size (+ / - / Input) */}
      <div className="flex items-center bg-slate-800 border border-slate-700 rounded-md overflow-hidden">
        <button
          onClick={() => onUpdate({ fontSize: Math.max(8, fontSize - 2) })}
          className="px-1.5 py-1 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          title="Decrease Font Size"
        >
          <Minus className="w-3 h-3" />
        </button>
        <input
          type="number"
          min={8}
          max={180}
          value={fontSize}
          onChange={(e) => onUpdate({ fontSize: Math.max(8, parseInt(e.target.value) || 24) })}
          className="w-10 text-center bg-transparent text-xs text-amber-300 font-mono outline-none"
        />
        <button
          onClick={() => onUpdate({ fontSize: Math.min(180, fontSize + 2) })}
          className="px-1.5 py-1 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          title="Increase Font Size"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>

      <div className="h-4 w-px bg-slate-700" />

      {/* Bold, Italic, Underline */}
      <div className="flex items-center space-x-0.5 bg-slate-800/80 border border-slate-700 rounded-md p-0.5">
        <button
          onClick={toggleBold}
          className={`p-1 rounded text-xs transition-colors ${
            isBold ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-300 hover:text-white hover:bg-slate-700'
          }`}
          title="Bold (Ctrl+B)"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={toggleItalic}
          className={`p-1 rounded text-xs transition-colors ${
            isItalic ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white hover:bg-slate-700'
          }`}
          title="Italic (Ctrl+I)"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={toggleUnderline}
          className={`p-1 rounded text-xs transition-colors ${
            isUnderline ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white hover:bg-slate-700'
          }`}
          title="Underline (Ctrl+U)"
        >
          <Underline className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="h-4 w-px bg-slate-700" />

      {/* Alignment */}
      <div className="flex items-center space-x-0.5 bg-slate-800/80 border border-slate-700 rounded-md p-0.5">
        <button
          onClick={() => onUpdate({ textAlign: 'left' })}
          className={`p-1 rounded text-xs transition-colors ${
            textAlign === 'left' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white hover:bg-slate-700'
          }`}
          title="Align Left"
        >
          <AlignLeft className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onUpdate({ textAlign: 'center' })}
          className={`p-1 rounded text-xs transition-colors ${
            textAlign === 'center' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white hover:bg-slate-700'
          }`}
          title="Align Center"
        >
          <AlignCenter className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onUpdate({ textAlign: 'right' })}
          className={`p-1 rounded text-xs transition-colors ${
            textAlign === 'right' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white hover:bg-slate-700'
          }`}
          title="Align Right"
        >
          <AlignRight className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onUpdate({ textAlign: 'justify' })}
          className={`p-1 rounded text-xs transition-colors ${
            textAlign === 'justify' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white hover:bg-slate-700'
          }`}
          title="Justify"
        >
          <AlignJustify className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="h-4 w-px bg-slate-700" />

      {/* Text Color Picker */}
      <div className="flex items-center space-x-1.5">
        <label className="flex items-center space-x-1 bg-slate-800 border border-slate-700 px-2 py-1 rounded-md cursor-pointer hover:border-amber-400 transition-colors">
          <span
            className="w-3.5 h-3.5 rounded-full border border-slate-500 shadow-sm"
            style={{ backgroundColor: fill }}
          />
          <input
            type="color"
            value={fill}
            onChange={(e) => onUpdate({ fill: e.target.value })}
            className="sr-only"
          />
          <span className="text-[10px] font-mono text-slate-300 uppercase">{fill}</span>
        </label>
      </div>

      <div className="h-4 w-px bg-slate-700" />

      {/* Case Change */}
      <div className="flex items-center space-x-1">
        <button
          onClick={() => changeCase('upper')}
          className="px-1.5 py-1 bg-slate-800 border border-slate-700 hover:bg-slate-700 rounded text-[10px] font-bold text-slate-300 hover:text-white transition-colors"
          title="UPPERCASE"
        >
          AA
        </button>
        <button
          onClick={() => changeCase('lower')}
          className="px-1.5 py-1 bg-slate-800 border border-slate-700 hover:bg-slate-700 rounded text-[10px] font-bold text-slate-300 hover:text-white transition-colors"
          title="lowercase"
        >
          aa
        </button>
        <button
          onClick={() => changeCase('title')}
          className="px-1.5 py-1 bg-slate-800 border border-slate-700 hover:bg-slate-700 rounded text-[10px] font-bold text-slate-300 hover:text-white transition-colors"
          title="Title Case"
        >
          Aa
        </button>
      </div>

      <div className="h-4 w-px bg-slate-700" />

      {/* Spacing Controls */}
      <div className="flex items-center space-x-2 text-[10px] text-slate-400">
        <div className="flex items-center space-x-1" title="Character Spacing (अक्षरों के बीच दूरी)">
          <span>AV:</span>
          <input
            type="number"
            min={-50}
            max={500}
            step={10}
            value={charSpacing}
            onChange={(e) => onUpdate({ charSpacing: parseInt(e.target.value) || 0 })}
            className="w-10 bg-slate-800 border border-slate-700 rounded px-1 py-0.5 text-center text-white font-mono text-xs outline-none"
          />
        </div>
        <div className="flex items-center space-x-1" title="Line Height (लाइनों के बीच दूरी)">
          <span>LH:</span>
          <input
            type="number"
            min={0.8}
            max={3.0}
            step={0.1}
            value={lineHeight}
            onChange={(e) => onUpdate({ lineHeight: parseFloat(e.target.value) || 1.2 })}
            className="w-10 bg-slate-800 border border-slate-700 rounded px-1 py-0.5 text-center text-white font-mono text-xs outline-none"
          />
        </div>
      </div>
    </div>
  );
};

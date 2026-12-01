import React from 'react';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight
} from 'lucide-react';
import type { FabricObject } from 'fabric';

interface TextPropertiesProps {
  activeObject: FabricObject;
  onUpdate: (props: Record<string, any>) => void;
}

export const TextProperties: React.FC<TextPropertiesProps> = ({ activeObject, onUpdate }) => {
  const textObj = activeObject as any;

  const text = textObj.text || '';
  const fontFamily = textObj.fontFamily || "'Rozha One', serif";
  const fontSize = textObj.fontSize || 32;
  const fill = typeof textObj.fill === 'string' ? textObj.fill : '#D4AF37';
  const textAlign = textObj.textAlign || 'center';
  const fontWeight = textObj.fontWeight || 'normal';
  const fontStyle = textObj.fontStyle || 'normal';
  const underline = Boolean(textObj.underline);
  const charSpacing = textObj.charSpacing || 0;
  const lineHeight = textObj.lineHeight || 1.15;
  const stroke = typeof textObj.stroke === 'string' ? textObj.stroke : '';
  const strokeWidth = textObj.strokeWidth || 0;

  const left = Math.round(textObj.left || 0);
  const top = Math.round(textObj.top || 0);
  const width = Math.round(textObj.width || 400);

  const FONTS_LIST = [
    { label: 'Rozha One (शाही हिंदी)', value: "'Rozha One', serif" },
    { label: 'Yatra One (देवनागरी हेडिंग)', value: "'Yatra One', cursive" },
    { label: 'Tiro Devanagari (पारंपरिक हिंदी)', value: "'Tiro Devanagari Hindi', serif" },
    { label: 'Noto Serif Devanagari', value: "'Noto Serif Devanagari', serif" },
    { label: 'Noto Serif Gujarati (શુભ લગ્ન)', value: "'Noto Serif Gujarati', serif" },
    { label: 'Mukta Clean Hindi', value: "'Mukta', sans-serif" },
    { label: 'Cinzel Decorative (Royal Serif)', value: "'Cinzel Decorative', serif" },
    { label: 'Playfair Display Luxury', value: "'Playfair Display', serif" },
    { label: 'Great Vibes Calligraphy', value: "'Great Vibes', cursive" },
    { label: 'Alex Brush Cursive', value: "'Alex Brush', cursive" },
    { label: 'Pinyon Royal Script', value: "'Pinyon Script', cursive" },
    { label: 'Marcellus Classic', value: "'Marcellus', serif" },
    { label: 'Poppins Modern', value: "'Poppins', sans-serif" }
  ];

  return (
    <div className="space-y-3.5 text-xs text-slate-200">
      {/* Live Text Editing Box */}
      <div>
        <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
          Edit Text Content
        </label>
        <textarea
          rows={3}
          value={text}
          onChange={(e) => onUpdate({ text: e.target.value })}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-medium text-xs focus:outline-none focus:border-amber-400"
        />
      </div>

      {/* Position X / Y & Width */}
      <div>
        <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
          Position & Box Width (स्थान एवं चौड़ाई)
        </label>
        <div className="grid grid-cols-3 gap-2">
          <div className="flex items-center space-x-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
            <span className="text-[10px] text-slate-400 font-mono">X:</span>
            <input
              type="number"
              value={left}
              onChange={(e) => onUpdate({ left: parseInt(e.target.value) || 0 })}
              className="w-full bg-transparent text-white font-mono text-xs outline-none"
            />
          </div>
          <div className="flex items-center space-x-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
            <span className="text-[10px] text-slate-400 font-mono">Y:</span>
            <input
              type="number"
              value={top}
              onChange={(e) => onUpdate({ top: parseInt(e.target.value) || 0 })}
              className="w-full bg-transparent text-white font-mono text-xs outline-none"
            />
          </div>
          <div className="flex items-center space-x-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
            <span className="text-[10px] text-slate-400 font-mono">W:</span>
            <input
              type="number"
              min={100}
              max={650}
              value={width}
              onChange={(e) => onUpdate({ width: Math.max(100, parseInt(e.target.value) || 200) })}
              className="w-full bg-transparent text-white font-mono text-xs outline-none"
            />
          </div>
        </div>
      </div>

      {/* Font Family Selector */}
      <div>
        <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
          Font Family (फॉन्ट)
        </label>
        <select
          value={fontFamily}
          onChange={(e) => onUpdate({ fontFamily: e.target.value })}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
        >
          {FONTS_LIST.map(f => (
            <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      {/* Font Size & Color */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
            Font Size (आकार)
          </label>
          <div className="flex items-center space-x-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
            <input
              type="number"
              min={10}
              max={200}
              value={fontSize}
              onChange={(e) => onUpdate({ fontSize: parseInt(e.target.value) || 24 })}
              className="w-full bg-transparent text-white font-mono text-xs outline-none"
            />
            <span className="text-[10px] text-slate-500 font-mono">px</span>
          </div>
        </div>

        <div>
          <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
            Text Color (रंग)
          </label>
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
            <input
              type="color"
              value={fill}
              onChange={(e) => onUpdate({ fill: e.target.value })}
              className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
            />
            <input
              type="text"
              value={fill}
              onChange={(e) => onUpdate({ fill: e.target.value })}
              className="w-full bg-transparent text-amber-300 font-mono text-[11px] outline-none uppercase"
            />
          </div>
        </div>
      </div>

      {/* Style & Alignment Button Bar */}
      <div>
        <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
          Formatting & Alignment
        </label>
        <div className="flex items-center space-x-1 bg-slate-900 border border-slate-700 p-1 rounded-lg">
          {/* Bold */}
          <button
            onClick={() => onUpdate({ fontWeight: fontWeight === 'bold' ? 'normal' : 'bold' })}
            className={`p-1.5 rounded transition-colors ${
              fontWeight === 'bold' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
            }`}
            title="Bold"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>

          {/* Italic */}
          <button
            onClick={() => onUpdate({ fontStyle: fontStyle === 'italic' ? 'normal' : 'italic' })}
            className={`p-1.5 rounded transition-colors ${
              fontStyle === 'italic' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
            title="Italic"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>

          {/* Underline */}
          <button
            onClick={() => onUpdate({ underline: !underline })}
            className={`p-1.5 rounded transition-colors ${
              underline ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
            title="Underline"
          >
            <Underline className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-slate-700 mx-1" />

          {/* Align Left */}
          <button
            onClick={() => onUpdate({ textAlign: 'left' })}
            className={`p-1.5 rounded transition-colors ${
              textAlign === 'left' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
            title="Align Left"
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>

          {/* Align Center */}
          <button
            onClick={() => onUpdate({ textAlign: 'center' })}
            className={`p-1.5 rounded transition-colors ${
              textAlign === 'center' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
            title="Align Center"
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>

          {/* Align Right */}
          <button
            onClick={() => onUpdate({ textAlign: 'right' })}
            className={`p-1.5 rounded transition-colors ${
              textAlign === 'right' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
            title="Align Right"
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Spacing & Line Height */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
            Letter Spacing ({charSpacing})
          </label>
          <input
            type="range"
            min={-20}
            max={150}
            value={charSpacing}
            onChange={(e) => onUpdate({ charSpacing: parseInt(e.target.value) || 0 })}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>

        <div>
          <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
            Line Height ({lineHeight})
          </label>
          <input
            type="range"
            min={0.8}
            max={2.5}
            step={0.05}
            value={lineHeight}
            onChange={(e) => onUpdate({ lineHeight: parseFloat(e.target.value) || 1.15 })}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>
      </div>

      {/* Stroke / Outline */}
      <div className="bg-slate-900/60 border border-slate-700/60 p-2.5 rounded-lg space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-300">Text Outline / Stroke</span>
          <span className="text-[10px] font-mono text-amber-300">{strokeWidth}px</span>
        </div>
        <div className="flex items-center space-x-2">
          <input
            type="color"
            value={stroke || '#000000'}
            onChange={(e) => onUpdate({ stroke: e.target.value, strokeWidth: strokeWidth || 1 })}
            className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
          />
          <input
            type="range"
            min={0}
            max={8}
            step={0.5}
            value={strokeWidth}
            onChange={(e) => onUpdate({ strokeWidth: parseFloat(e.target.value) || 0, stroke: stroke || '#000000' })}
            className="flex-1 accent-amber-400 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};

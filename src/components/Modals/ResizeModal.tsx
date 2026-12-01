import React, { useState } from 'react';
import { X, Check, Maximize2, ShieldCheck, Scissors } from 'lucide-react';
import { CANVAS_SIZE_PRESETS, type CanvasSizePreset } from '../../types/editor';

interface ResizeModalProps {
  currentWidth: number;
  currentHeight: number;
  currentPresetId: string;
  onClose: () => void;
  onApplyResize: (presetId: string, width: number, height: number, unit: 'inch' | 'mm' | 'px') => void;
}

export const ResizeModal: React.FC<ResizeModalProps> = ({
  currentWidth,
  currentHeight,
  currentPresetId,
  onClose,
  onApplyResize
}) => {
  const [selectedPreset, setSelectedPreset] = useState<string>(currentPresetId);
  const [customWidth, setCustomWidth] = useState<number>(currentWidth);
  const [customHeight, setCustomHeight] = useState<number>(currentHeight);
  const [unit, setUnit] = useState<'inch' | 'mm' | 'px'>('inch');

  const handleSelectPreset = (preset: CanvasSizePreset) => {
    setSelectedPreset(preset.id);
    setCustomWidth(preset.width);
    setCustomHeight(preset.height);
  };

  const handleApply = () => {
    onApplyResize(selectedPreset, customWidth, customHeight, unit);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden text-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-purple-950/80 to-slate-900 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Maximize2 className="w-5 h-5 text-amber-400" />
            <h3 className="font-serif text-lg font-bold text-amber-300">
              Indian Press Printing Sizes & Dimensions
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Preset Grid */}
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Indian Wedding Card Standard Sizes
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {CANVAS_SIZE_PRESETS.map((preset) => {
                const isSelected = selectedPreset === preset.id;

                return (
                  <div
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-purple-950/60 border-amber-400 ring-1 ring-amber-400 shadow-md'
                        : 'bg-slate-800/60 border-slate-700/80 hover:border-slate-600 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        {preset.name}
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                    </div>
                    <div className="text-[11px] text-amber-300 font-mono mt-1">
                      {preset.widthMm} × {preset.heightMm} mm ({preset.widthInch} × {preset.heightInch} in)
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                      {preset.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom Dimension Inputs */}
          <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 space-y-3">
            <span className="text-xs font-semibold text-slate-300 block">
              Custom Press Size (कस्टम साइज)
            </span>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Width (चौड़ाई)</label>
                <input
                  type="number"
                  value={customWidth}
                  onChange={(e) => {
                    setSelectedPreset('custom');
                    setCustomWidth(parseInt(e.target.value) || 100);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-amber-400 outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Height (ऊँचाई)</label>
                <input
                  type="number"
                  value={customHeight}
                  onChange={(e) => {
                    setSelectedPreset('custom');
                    setCustomHeight(parseInt(e.target.value) || 100);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-amber-400 outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Unit (इकाई)</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-amber-400 outline-none"
                >
                  <option value="inch">Inches (in)</option>
                  <option value="mm">Millimeters (mm)</option>
                  <option value="px">Pixels (px)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Print Press Specs Info Box */}
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3.5 space-y-1.5 text-xs text-slate-300">
            <div className="flex items-center space-x-2 text-amber-300 font-semibold">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Indian Offset & Digital Printing Press Ready</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Designs automatically feature 300 DPI vector rendering, 3mm cut bleed margin, and 5mm safe text zones to ensure crisp physical printing without cutoffs.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-2 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
          >
            Apply Dimensions
          </button>
        </div>
      </div>
    </div>
  );
};

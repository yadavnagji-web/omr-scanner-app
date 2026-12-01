import React from 'react';
import type { FabricObject } from 'fabric';

interface ShapePropertiesProps {
  activeObject: FabricObject;
  onUpdate: (props: Record<string, any>) => void;
}

export const ShapeProperties: React.FC<ShapePropertiesProps> = ({ activeObject, onUpdate }) => {
  const shape = activeObject as any;

  const fill = typeof shape.fill === 'string' ? shape.fill : '#8B0000';
  const stroke = typeof shape.stroke === 'string' ? shape.stroke : '#D4AF37';
  const strokeWidth = shape.strokeWidth || 0;
  const rx = shape.rx || 0;
  const opacity = Math.round((shape.opacity ?? 1) * 100);

  return (
    <div className="space-y-3.5 text-xs text-slate-200">
      {/* Fill Color */}
      <div>
        <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
          Shape Fill Color (आंतरिक रंग)
        </label>
        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1">
          <input
            type="color"
            value={fill}
            onChange={(e) => onUpdate({ fill: e.target.value })}
            className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
          />
          <input
            type="text"
            value={fill}
            onChange={(e) => onUpdate({ fill: e.target.value })}
            className="flex-1 bg-transparent text-amber-300 font-mono text-xs outline-none uppercase"
          />
        </div>
      </div>

      {/* Stroke Color & Width */}
      <div className="bg-slate-900/60 border border-slate-700/60 p-2.5 rounded-lg space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-300">Border Stroke</span>
          <span className="text-[10px] font-mono text-amber-300">{strokeWidth}px</span>
        </div>
        <div className="flex items-center space-x-2">
          <input
            type="color"
            value={stroke}
            onChange={(e) => onUpdate({ stroke: e.target.value, strokeWidth: strokeWidth || 1 })}
            className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
          />
          <input
            type="range"
            min={0}
            max={20}
            value={strokeWidth}
            onChange={(e) => onUpdate({ strokeWidth: parseInt(e.target.value) || 0, stroke })}
            className="flex-1 accent-amber-400 cursor-pointer"
          />
        </div>
      </div>

      {/* Corner Radius (for rects) */}
      {shape.type === 'rect' && (
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] text-slate-400 font-semibold">
              Rounded Corners ({rx}px)
            </label>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            value={rx}
            onChange={(e) => {
              const val = parseInt(e.target.value) || 0;
              onUpdate({ rx: val, ry: val });
            }}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>
      )}

      {/* Opacity */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-[11px] text-slate-400 font-semibold">
            Opacity ({opacity}%)
          </label>
        </div>
        <input
          type="range"
          min={10}
          max={100}
          value={opacity}
          onChange={(e) => onUpdate({ opacity: (parseInt(e.target.value) || 100) / 100 })}
          className="w-full accent-amber-400 cursor-pointer"
        />
      </div>
    </div>
  );
};

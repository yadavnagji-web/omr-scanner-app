import React from 'react';
import { FlipHorizontal, FlipVertical, RotateCw, Maximize2, Move, Eye, Palette, Sparkles } from 'lucide-react';
import type { FabricObject } from 'fabric';

interface ImagePropertiesProps {
  activeObject: FabricObject;
  onUpdate: (props: Record<string, any>) => void;
  onFlip: (direction: 'horizontal' | 'vertical') => void;
  onDecompileImage?: () => void;
}

export const ImageProperties: React.FC<ImagePropertiesProps> = ({ activeObject, onUpdate, onFlip, onDecompileImage }) => {
  const obj = activeObject as any;

  const left = Math.round(obj.left || 0);
  const top = Math.round(obj.top || 0);
  const width = Math.round((obj.width || 100) * (obj.scaleX || 1));
  const height = Math.round((obj.height || 100) * (obj.scaleY || 1));
  const angle = Math.round(obj.angle || 0);
  const opacity = Math.round((obj.opacity ?? 1) * 100);

  return (
    <div className="space-y-3.5 text-xs text-slate-200">
      {onDecompileImage && (
        <button
          onClick={onDecompileImage}
          className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 hover:brightness-110 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>Separate into Editable Layers (लेयर्स अलग करें)</span>
        </button>
      )}
      {/* Position X / Y */}
      <div>
        <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
          Position (स्थान)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1">
            <span className="text-[11px] text-slate-400 font-mono">X:</span>
            <input
              type="number"
              value={left}
              onChange={(e) => onUpdate({ left: parseInt(e.target.value) || 0 })}
              className="w-full bg-transparent text-white font-mono text-xs outline-none"
            />
          </div>
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1">
            <span className="text-[11px] text-slate-400 font-mono">Y:</span>
            <input
              type="number"
              value={top}
              onChange={(e) => onUpdate({ top: parseInt(e.target.value) || 0 })}
              className="w-full bg-transparent text-white font-mono text-xs outline-none"
            />
          </div>
        </div>
      </div>

      {/* Dimensions Width / Height */}
      <div>
        <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
          Dimensions (चौड़ाई / ऊँचाई)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1">
            <span className="text-[11px] text-slate-400 font-mono">W:</span>
            <span className="text-white font-mono text-xs">{width} px</span>
          </div>
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1">
            <span className="text-[11px] text-slate-400 font-mono">H:</span>
            <span className="text-white font-mono text-xs">{height} px</span>
          </div>
        </div>
      </div>

      {/* Rotation Slider */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-[11px] text-slate-400 font-semibold">
            Rotation Angle (घुमाव)
          </label>
          <span className="font-mono text-amber-300 text-[10px]">{angle}°</span>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          value={angle}
          onChange={(e) => onUpdate({ angle: parseInt(e.target.value) || 0 })}
          className="w-full accent-amber-400 cursor-pointer"
        />
      </div>

      {/* Opacity Slider */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-[11px] text-slate-400 font-semibold">
            Transparency / Opacity (पारदर्शिता)
          </label>
          <span className="font-mono text-amber-300 text-[10px]">{opacity}%</span>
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

      {/* Flip Horizontal / Vertical */}
      <div>
        <label className="text-[11px] text-slate-400 font-semibold mb-1 block">
          Flip Orientation (पलटें)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onFlip('horizontal')}
            className="flex items-center justify-center space-x-1.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-lg transition-colors cursor-pointer"
          >
            <FlipHorizontal className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs text-slate-300">Flip Horiz</span>
          </button>
          <button
            onClick={() => onFlip('vertical')}
            className="flex items-center justify-center space-x-1.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-lg transition-colors cursor-pointer"
          >
            <FlipVertical className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs text-slate-300">Flip Vert</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Sliders,
  Layers,
  Copy,
  Trash2,
  Lock,
  Unlock,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyEnd,
  Palette,
  Sparkles
} from 'lucide-react';
import type { FabricObject, Canvas } from 'fabric';
import { TextProperties } from './TextProperties';
import { ImageProperties } from './ImageProperties';
import { ShapeProperties } from './ShapeProperties';
import { LayersPanel } from './LayersPanel';

interface RightSidebarProps {
  activeObject: FabricObject | null;
  selectedType: 'text' | 'image' | 'svg' | 'shape' | 'line' | 'group' | 'none';
  layers: any[];
  canvas: Canvas | null;
  onUpdate: (props: Record<string, any>) => void;
  onAlign: (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onLockUnlock: () => void;
  onFlip: (direction: 'horizontal' | 'vertical') => void;
  onChangeOrder: (action: 'front' | 'forward' | 'backward' | 'back') => void;
  onRefreshLayers: () => void;
  onDecompileImage?: () => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  activeObject,
  selectedType,
  layers,
  canvas,
  onUpdate,
  onAlign,
  onDuplicate,
  onDelete,
  onLockUnlock,
  onFlip,
  onChangeOrder,
  onRefreshLayers,
  onDecompileImage
}) => {
  const [activeTab, setActiveTab] = useState<'properties' | 'layers'>('properties');

  const isLocked = Boolean(activeObject?.lockMovementX);

  return (
    <aside className="w-80 bg-slate-900 border-l border-amber-500/20 flex flex-col z-20 select-none shadow-2xl">
      {/* Top Header & Tab Toggle */}
      <div className="h-11 px-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveTab('properties')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded text-xs font-semibold transition-colors ${
              activeTab === 'properties'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Properties</span>
          </button>

          <button
            onClick={() => setActiveTab('layers')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded text-xs font-semibold transition-colors ${
              activeTab === 'layers'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Layers ({layers.length})</span>
          </button>
        </div>

        {/* Object Quick Actions Bar */}
        {activeObject && (
          <div className="flex items-center space-x-1">
            <button
              onClick={onDuplicate}
              className="p-1.5 text-slate-400 hover:text-amber-300 hover:bg-slate-800 rounded transition-colors"
              title="Duplicate (Ctrl+C / Ctrl+V)"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onLockUnlock}
              className="p-1.5 text-slate-400 hover:text-amber-300 hover:bg-slate-800 rounded transition-colors"
              title={isLocked ? 'Unlock Object' : 'Lock Object'}
            >
              {isLocked ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Unlock className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded transition-colors"
              title="Delete Object"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {activeTab === 'layers' ? (
          <LayersPanel
            layers={layers}
            activeObject={activeObject}
            canvas={canvas}
            onChangeOrder={onChangeOrder}
            onRefresh={onRefreshLayers}
          />
        ) : (
          <>
            {/* Alignment Toolstrip (when object is active) */}
            {activeObject && (
              <div className="space-y-1.5 bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                  Align Object to Canvas
                </span>
                <div className="flex items-center justify-between text-slate-300">
                  <button
                    onClick={() => onAlign('left')}
                    className="p-1 hover:text-amber-300 hover:bg-slate-800 rounded"
                    title="Align Left"
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onAlign('center')}
                    className="p-1 hover:text-amber-300 hover:bg-slate-800 rounded"
                    title="Align Center Horizontally"
                  >
                    <AlignCenter className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onAlign('right')}
                    className="p-1 hover:text-amber-300 hover:bg-slate-800 rounded"
                    title="Align Right"
                  >
                    <AlignRight className="w-3.5 h-3.5" />
                  </button>
                  <div className="h-4 w-px bg-slate-800" />
                  <button
                    onClick={() => onAlign('top')}
                    className="p-1 hover:text-amber-300 hover:bg-slate-800 rounded"
                    title="Align Top"
                  >
                    <AlignVerticalJustifyStart className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onAlign('middle')}
                    className="p-1 hover:text-amber-300 hover:bg-slate-800 rounded"
                    title="Align Middle Vertically"
                  >
                    <AlignVerticalJustifyCenter className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onAlign('bottom')}
                    className="p-1 hover:text-amber-300 hover:bg-slate-800 rounded"
                    title="Align Bottom"
                  >
                    <AlignVerticalJustifyEnd className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Contextual Inspector */}
            {selectedType === 'text' && activeObject && (
              <TextProperties activeObject={activeObject} onUpdate={onUpdate} />
            )}

            {(selectedType === 'image' || selectedType === 'svg' || selectedType === 'group') && activeObject && (
              <ImageProperties
                activeObject={activeObject}
                onUpdate={onUpdate}
                onFlip={onFlip}
                onDecompileImage={onDecompileImage}
              />
            )}

            {selectedType === 'shape' && activeObject && (
              <ShapeProperties activeObject={activeObject} onUpdate={onUpdate} />
            )}

            {selectedType === 'none' && (
              <div className="text-center py-16 space-y-3 px-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">No Object Selected</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Select any text, image, ornament, or border on the canvas to inspect and edit its properties.
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};

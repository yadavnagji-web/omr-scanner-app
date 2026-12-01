import React from 'react';
import {
  Layers,
  ArrowUp,
  ArrowDown,
  ChevronsUp,
  ChevronsDown,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Trash2
} from 'lucide-react';
import type { FabricObject, Canvas } from 'fabric';

interface LayerItem {
  id: string;
  name: string;
  type: string;
  visible: boolean;
  locked: boolean;
  object: FabricObject;
}

interface LayersPanelProps {
  layers: LayerItem[];
  activeObject: FabricObject | null;
  canvas: Canvas | null;
  onChangeOrder: (action: 'front' | 'forward' | 'backward' | 'back') => void;
  onRefresh: () => void;
}

export const LayersPanel: React.FC<LayersPanelProps> = ({
  layers,
  activeObject,
  canvas,
  onChangeOrder,
  onRefresh
}) => {
  const handleSelectLayer = (obj: FabricObject) => {
    if (!canvas) return;
    canvas.setActiveObject(obj);
    canvas.renderAll();
  };

  const toggleVisibility = (e: React.MouseEvent, obj: FabricObject) => {
    e.stopPropagation();
    if (!canvas) return;
    obj.set({ visible: obj.visible === false });
    canvas.renderAll();
    onRefresh();
  };

  const toggleLock = (e: React.MouseEvent, obj: FabricObject) => {
    e.stopPropagation();
    if (!canvas) return;
    const isLocked = Boolean(obj.lockMovementX);
    obj.set({
      lockMovementX: !isLocked,
      lockMovementY: !isLocked,
      lockRotation: !isLocked,
      lockScalingX: !isLocked,
      lockScalingY: !isLocked
    });
    canvas.renderAll();
    onRefresh();
  };

  const deleteLayer = (e: React.MouseEvent, obj: FabricObject) => {
    e.stopPropagation();
    if (!canvas) return;
    canvas.remove(obj);
    canvas.discardActiveObject();
    canvas.renderAll();
    onRefresh();
  };

  return (
    <div className="space-y-3 text-xs text-slate-200">
      {/* Z-Order Quick Actions Bar */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-700/80 p-1.5 rounded-lg">
        <button
          onClick={() => onChangeOrder('front')}
          disabled={!activeObject}
          className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-amber-300 disabled:opacity-40"
          title="Bring to Front"
        >
          <ChevronsUp className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onChangeOrder('forward')}
          disabled={!activeObject}
          className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-amber-300 disabled:opacity-40"
          title="Bring Forward"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onChangeOrder('backward')}
          disabled={!activeObject}
          className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-amber-300 disabled:opacity-40"
          title="Send Backward"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onChangeOrder('back')}
          disabled={!activeObject}
          className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-amber-300 disabled:opacity-40"
          title="Send to Back"
        >
          <ChevronsDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Layer Stack List */}
      <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
        {layers.map((layer) => {
          const isSelected = activeObject === layer.object;

          return (
            <div
              key={layer.id}
              onClick={() => handleSelectLayer(layer.object)}
              className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-purple-950/70 border-amber-400 text-amber-200 shadow-sm'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center space-x-2 min-w-0 flex-1">
                <Layers className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                <span className="truncate font-medium text-[11px]" title={layer.name}>
                  {layer.name}
                </span>
              </div>

              {/* Quick Actions (Visibility, Lock, Delete) */}
              <div className="flex items-center space-x-1 flex-shrink-0">
                <button
                  onClick={(e) => toggleVisibility(e, layer.object)}
                  className="p-1 text-slate-400 hover:text-white rounded"
                  title={layer.visible ? 'Hide Layer' : 'Show Layer'}
                >
                  {layer.visible ? <Eye className="w-3 h-3 text-emerald-400" /> : <EyeOff className="w-3 h-3 text-slate-500" />}
                </button>

                <button
                  onClick={(e) => toggleLock(e, layer.object)}
                  className="p-1 text-slate-400 hover:text-white rounded"
                  title={layer.locked ? 'Unlock Layer' : 'Lock Layer'}
                >
                  {layer.locked ? <Lock className="w-3 h-3 text-amber-400" /> : <Unlock className="w-3 h-3 text-slate-500" />}
                </button>

                <button
                  onClick={(e) => deleteLayer(e, layer.object)}
                  className="p-1 text-slate-400 hover:text-red-400 rounded"
                  title="Delete Layer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}

        {layers.length === 0 && (
          <div className="text-center py-6 text-slate-500 text-[11px]">
            No objects on canvas. Add text or elements to start!
          </div>
        )}
      </div>
    </div>
  );
};

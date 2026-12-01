import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, ShieldCheck, Scissors, Ruler, Plus, Trash2, SplitSquareVertical, SplitSquareHorizontal } from 'lucide-react';
import type { DesignProject } from '../types/editor';
import { ContextMenu } from './ContextMenu';

export interface Guideline {
  id: string;
  type: 'horizontal' | 'vertical';
  position: number;
}

interface CanvasAreaProps {
  project: DesignProject;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  zoom: number;
  onSetZoom: (zoom: number) => void;
  onDropElement?: (data: any, x: number, y: number) => void;
  onToggleBleed: () => void;
  onToggleSafeMargin: () => void;
  onInitCanvas: (el: HTMLCanvasElement, width: number, height: number) => void;
  activeObject?: any;
  selectedType?: string;
  onCut?: () => void;
  onCopy?: () => void;
  onPaste?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
  onLockUnlock?: () => void;
  onBringToFront?: () => void;
  onSendToBack?: () => void;
  onBringForward?: () => void;
  onSendBackward?: () => void;
  onCenterHorizontally?: () => void;
  onCenterVertically?: () => void;
  onSelectAll?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onAddText?: (text: string) => void;
  onDropFile?: (file: File) => void;
  onDecompileImage?: () => void;
}

export const CanvasArea: React.FC<CanvasAreaProps> = ({
  project,
  canvasRef,
  zoom,
  onSetZoom,
  onDropElement,
  onToggleBleed,
  onToggleSafeMargin,
  onInitCanvas,
  activeObject,
  selectedType = 'none',
  onCut = () => {},
  onCopy = () => {},
  onPaste = () => {},
  onDuplicate = () => {},
  onDelete = () => {},
  onLockUnlock = () => {},
  onBringToFront = () => {},
  onSendToBack = () => {},
  onBringForward = () => {},
  onSendBackward = () => {},
  onCenterHorizontally = () => {},
  onCenterVertically = () => {},
  onSelectAll = () => {},
  onUndo = () => {},
  onRedo = () => {},
  onAddText = () => {},
  onDropFile,
  onDecompileImage
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const [contextMenuPos, setContextMenuPos] = useState<{ x: number; y: number } | null>(null);

  // CorelDraw Guidelines
  const [guidelines, setGuidelines] = useState<Guideline[]>([
    { id: 'g-center-h', type: 'horizontal', position: Math.round(project.height / 2) },
    { id: 'g-center-v', type: 'vertical', position: Math.round(project.width / 2) }
  ]);
  const [showGuidelines, setShowGuidelines] = useState(true);
  const [draggingGuide, setDraggingGuide] = useState<string | null>(null);

  const addHorizontalGuide = (y?: number) => {
    const pos = y != null ? Math.round(y) : Math.round(project.height / 2);
    setGuidelines(prev => [...prev, { id: `gh-${Date.now()}`, type: 'horizontal', position: pos }]);
    setShowGuidelines(true);
  };

  const addVerticalGuide = (x?: number) => {
    const pos = x != null ? Math.round(x) : Math.round(project.width / 2);
    setGuidelines(prev => [...prev, { id: `gv-${Date.now()}`, type: 'vertical', position: pos }]);
    setShowGuidelines(true);
  };

  const removeGuide = (id: string) => {
    setGuidelines(prev => prev.filter(g => g.id !== id));
  };

  const clearAllGuides = () => {
    setGuidelines([]);
  };

  // Guideline dragging handlers
  const handleGuideMouseDown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setDraggingGuide(id);
  };

  useEffect(() => {
    if (!draggingGuide) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const guide = guidelines.find(g => g.id === draggingGuide);
      if (!guide) return;

      if (guide.type === 'horizontal') {
        const newY = Math.max(0, Math.min(project.height, Math.round((e.clientY - rect.top) / zoom)));
        setGuidelines(prev => prev.map(g => g.id === draggingGuide ? { ...g, position: newY } : g));
      } else {
        const newX = Math.max(0, Math.min(project.width, Math.round((e.clientX - rect.left) / zoom)));
        setGuidelines(prev => prev.map(g => g.id === draggingGuide ? { ...g, position: newX } : g));
      }
    };

    const handleMouseUp = () => {
      setDraggingGuide(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingGuide, guidelines, project.width, project.height, zoom, canvasRef]);

  // Initialize Fabric canvas on mount
  useEffect(() => {
    if (canvasRef.current && !initializedRef.current) {
      onInitCanvas(canvasRef.current, project.width, project.height);
      initializedRef.current = true;
    }
  }, [canvasRef, onInitCanvas, project.width, project.height]);

  // Handle Drag Over
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  // Handle Drop onto Canvas
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    try {
      // 1. Check if user dropped JPEG, PNG, or PDF file from computer
      const files = e.dataTransfer.files;
      if (files && files.length > 0 && onDropFile) {
        onDropFile(files[0]);
        return;
      }

      // 2. Check sidebar element drop
      const dataStr = e.dataTransfer.getData('application/json');
      if (dataStr && onDropElement) {
        const data = JSON.parse(dataStr);
        const rect = canvasRef.current?.getBoundingClientRect();
        if (rect) {
          const x = (e.clientX - rect.left) / zoom;
          const y = (e.clientY - rect.top) / zoom;
          onDropElement(data, x, y);
        }
      }
    } catch (err) {
      console.warn('Drop failed:', err);
    }
  };

  // Right Click Context Menu Handler
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenuPos({ x: e.clientX, y: e.clientY });
  };

  const zoomPercent = Math.round(zoom * 100);
  const hasTarget = Boolean(activeObject && selectedType !== 'none');
  const isLocked = Boolean(activeObject?.lockMovementX && activeObject?.lockMovementY);

  return (
    <main
      ref={containerRef}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onContextMenu={handleContextMenu}
      className="flex-1 bg-slate-950 relative overflow-auto p-8 select-none flex min-w-0 min-h-0"
      style={{
        backgroundImage: `radial-gradient(rgba(212, 175, 55, 0.08) 1px, transparent 1px)`,
        backgroundSize: '24px 24px'
      }}
    >
      {/* Floating Canvas Meta Tag */}
      <div className="absolute top-4 left-4 z-20 flex items-center space-x-2 bg-slate-900/90 backdrop-blur-md border border-slate-700/60 px-3 py-1.5 rounded-lg text-[11px] text-slate-300 shadow-md">
        <span className="font-semibold text-amber-300">
          Page {project.currentPageIndex + 1}: {project.pages[project.currentPageIndex]?.name || 'Untitled'}
        </span>
        <span className="text-slate-500">•</span>
        <span className="text-slate-400 font-mono">{project.width} × {project.height} px</span>
        <span className="text-slate-500">•</span>
        <span className="bg-emerald-500/20 text-emerald-300 font-mono px-1.5 py-0.5 rounded text-[10px]">
          300 DPI Print Spec
        </span>
      </div>

      {/* Floating Guide & Rulers Toggles */}
      <div className="absolute top-4 right-4 z-20 flex items-center space-x-1 bg-slate-900/90 backdrop-blur-md border border-slate-700/60 p-1 rounded-lg text-xs shadow-md">
        <button
          onClick={() => setShowGuidelines(!showGuidelines)}
          className={`flex items-center space-x-1 px-2 py-1 rounded transition-colors ${
            showGuidelines ? 'bg-cyan-500/20 text-cyan-300 font-medium' : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle CorelDraw Guidelines (दिशानिर्देश रेखाएं)"
        >
          <Ruler className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-[11px]">Guides ({guidelines.length})</span>
        </button>

        <button
          onClick={() => addHorizontalGuide()}
          className="px-1.5 py-1 text-slate-300 hover:text-cyan-300 hover:bg-slate-800 rounded text-[11px] font-mono"
          title="Add Horizontal Guideline (+H Guide)"
        >
          +H
        </button>

        <button
          onClick={() => addVerticalGuide()}
          className="px-1.5 py-1 text-slate-300 hover:text-cyan-300 hover:bg-slate-800 rounded text-[11px] font-mono"
          title="Add Vertical Guideline (+V Guide)"
        >
          +V
        </button>

        {guidelines.length > 0 && (
          <button
            onClick={clearAllGuides}
            className="p-1 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded text-[11px]"
            title="Clear All Guidelines"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}

        <div className="h-3.5 w-px bg-slate-700/60 mx-0.5" />

        <button
          onClick={onToggleBleed}
          className={`flex items-center space-x-1 px-2 py-1 rounded transition-colors ${
            project.showBleed ? 'bg-red-500/20 text-red-300 font-medium' : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle 3mm Bleed Line (Cut edge guide)"
        >
          <Scissors className="w-3.5 h-3.5 text-red-400" />
          <span className="text-[11px]">Bleed ({project.bleedMargin}px)</span>
        </button>

        <button
          onClick={onToggleSafeMargin}
          className={`flex items-center space-x-1 px-2 py-1 rounded transition-colors ${
            project.showSafeMargin ? 'bg-emerald-500/20 text-emerald-300 font-medium' : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle Safe Text Margin (Inner print boundary)"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[11px]">Safe Zone</span>
        </button>
      </div>

      {/* Center Canvas Shadow Box with Interactive Zoom & CorelDraw Pasteboard Container */}
      <div
        className="m-auto relative transition-transform duration-75 ease-out shadow-[0_25px_70px_-15px_rgba(0,0,0,0.95)] border-2 border-amber-500/40 rounded-sm bg-white shrink-0"
        style={{
          width: project.width,
          height: project.height,
          transform: `scale(${zoom})`,
          transformOrigin: 'center center'
        }}
      >
        {/* Fabric HTML Canvas Element */}
        <canvas ref={canvasRef} />

        {/* Bleed Guide Overlay (Outer 3mm / 12px red cut line) */}
        {project.showBleed && (
          <div
            className="absolute pointer-events-none border border-dashed border-red-500/70"
            style={{
              top: project.bleedMargin,
              left: project.bleedMargin,
              right: project.bleedMargin,
              bottom: project.bleedMargin
            }}
          >
            <span className="absolute top-1 left-1.5 text-[9px] font-mono text-red-400/80 bg-red-950/80 px-1 rounded">
              TRIM / BLEED LINE (3mm)
            </span>
          </div>
        )}

        {/* Safe Margin Guide Overlay (Inner 5mm / 20px green safe zone) */}
        {project.showSafeMargin && (
          <div
            className="absolute pointer-events-none border border-dashed border-emerald-500/60"
            style={{
              top: project.bleedMargin + project.safeMargin,
              left: project.bleedMargin + project.safeMargin,
              right: project.bleedMargin + project.safeMargin,
              bottom: project.bleedMargin + project.safeMargin
            }}
          >
            <span className="absolute bottom-1 right-1.5 text-[9px] font-mono text-emerald-400/80 bg-emerald-950/80 px-1 rounded">
              SAFE TEXT ZONE
            </span>
          </div>
        )}

        {/* CorelDraw Interactive Guidelines Overlay */}
        {showGuidelines && guidelines.map(guide => {
          if (guide.type === 'horizontal') {
            return (
              <div
                key={guide.id}
                onMouseDown={(e) => handleGuideMouseDown(guide.id, e)}
                className="absolute left-0 right-0 z-30 cursor-row-resize flex items-center group pointer-events-auto"
                style={{ top: guide.position, transform: 'translateY(-50%)', height: '14px' }}
                title={`Horizontal Guideline: Y=${guide.position}px (Drag to move)`}
              >
                <div className="w-full border-b border-dashed border-cyan-400/90 group-hover:border-amber-400 transition-colors" />
                <div className="absolute right-2 -top-2 flex items-center space-x-1 bg-slate-900/90 border border-cyan-500/50 text-cyan-300 text-[9px] font-mono px-1 py-0.2 rounded shadow">
                  <span>Y:{guide.position}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeGuide(guide.id); }}
                    className="hover:text-red-400 cursor-pointer ml-0.5"
                    title="Delete Guide"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          } else {
            return (
              <div
                key={guide.id}
                onMouseDown={(e) => handleGuideMouseDown(guide.id, e)}
                className="absolute top-0 bottom-0 z-30 cursor-col-resize flex flex-col justify-start group pointer-events-auto"
                style={{ left: guide.position, transform: 'translateX(-50%)', width: '14px' }}
                title={`Vertical Guideline: X=${guide.position}px (Drag to move)`}
              >
                <div className="h-full border-r border-dashed border-cyan-400/90 group-hover:border-amber-400 transition-colors mx-auto" />
                <div className="absolute top-2 -left-3 flex items-center space-x-1 bg-slate-900/90 border border-cyan-500/50 text-cyan-300 text-[9px] font-mono px-1 py-0.2 rounded shadow">
                  <span>X:{guide.position}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeGuide(guide.id); }}
                    className="hover:text-red-400 cursor-pointer ml-0.5"
                    title="Delete Guide"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          }
        })}
      </div>

      {/* Floating Bottom-Right Zoom Bar */}
      <div className="absolute bottom-4 right-4 z-20 flex items-center space-x-1 bg-slate-900/90 backdrop-blur-md border border-slate-700/60 p-1.5 rounded-xl shadow-xl text-xs text-slate-300">
        <button
          onClick={() => onSetZoom(zoom - 0.1)}
          className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-white transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>

        <span className="px-2 font-mono text-[11px] font-semibold text-amber-300 min-w-12 text-center">
          {zoomPercent}%
        </span>

        <button
          onClick={() => onSetZoom(zoom + 0.1)}
          className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-white transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>

        <div className="h-4 w-px bg-slate-700/60 mx-1" />

        <button
          onClick={() => onSetZoom(1.0)}
          className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-amber-300 transition-colors"
          title="Reset Zoom to 100%"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      </div>

      {/* Right-Click Context Menu */}
      {contextMenuPos && (
        <ContextMenu
          x={contextMenuPos.x}
          y={contextMenuPos.y}
          hasTarget={hasTarget}
          isLocked={isLocked}
          selectedType={selectedType}
          onClose={() => setContextMenuPos(null)}
          onCut={onCut}
          onCopy={onCopy}
          onPaste={onPaste}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
          onLockUnlock={onLockUnlock}
          onBringToFront={onBringToFront}
          onSendToBack={onSendToBack}
          onBringForward={onBringForward}
          onSendBackward={onSendBackward}
          onCenterHorizontally={onCenterHorizontally}
          onCenterVertically={onCenterVertically}
          onSelectAll={onSelectAll}
          onUndo={onUndo}
          onRedo={onRedo}
          onAddText={onAddText}
          onAddHorizontalGuide={() => addHorizontalGuide()}
          onAddVerticalGuide={() => addVerticalGuide()}
          onDecompileImage={onDecompileImage}
        />
      )}
    </main>
  );
};

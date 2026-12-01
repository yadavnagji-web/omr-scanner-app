import React, { useEffect, useRef } from 'react';
import {
  Scissors,
  Copy,
  ClipboardPaste,
  CopyPlus,
  Trash2,
  Lock,
  Unlock,
  MoveUp,
  MoveDown,
  Layers,
  AlignCenterHorizontal,
  AlignCenterVertical,
  Type,
  CheckSquare,
  Undo2,
  Redo2,
  Sparkles
} from 'lucide-react';

export interface ContextMenuProps {
  x: number;
  y: number;
  hasTarget: boolean;
  isLocked?: boolean;
  selectedType?: string;
  onClose: () => void;
  onCut: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onLockUnlock: () => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onBringForward: () => void;
  onSendBackward: () => void;
  onCenterHorizontally: () => void;
  onCenterVertically: () => void;
  onSelectAll: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onAddText?: (text: string) => void;
  onAddHorizontalGuide?: () => void;
  onAddVerticalGuide?: () => void;
  onDecompileImage?: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  hasTarget,
  isLocked = false,
  selectedType,
  onClose,
  onCut,
  onCopy,
  onPaste,
  onDuplicate,
  onDelete,
  onLockUnlock,
  onBringToFront,
  onSendToBack,
  onBringForward,
  onSendBackward,
  onCenterHorizontally,
  onCenterVertically,
  onSelectAll,
  onUndo,
  onRedo,
  onAddText,
  onAddHorizontalGuide,
  onAddVerticalGuide,
  onDecompileImage
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Esc
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  // Adjust menu position so it never overflows screen edge
  const menuWidth = 230;
  const menuHeight = hasTarget ? 380 : 250;
  const safeX = Math.min(x, (typeof window !== 'undefined' ? window.innerWidth : 1200) - menuWidth - 10);
  const safeY = Math.min(y, (typeof window !== 'undefined' ? window.innerHeight : 900) - menuHeight - 10);

  return (
    <div
      ref={menuRef}
      className="fixed z-50 bg-slate-900/98 backdrop-blur-md border border-amber-500/40 rounded-xl shadow-2xl py-1.5 w-[225px] text-xs text-slate-200 select-none animate-in fade-in zoom-in-95 duration-100 ring-1 ring-amber-500/20"
      style={{ left: Math.max(10, safeX), top: Math.max(10, safeY) }}
      onClick={(e) => e.stopPropagation()}
    >
      {hasTarget ? (
        <>
          {/* Object Operations */}
          <div className="px-3 py-1 text-[10px] font-bold text-amber-400/90 uppercase tracking-wider border-b border-slate-800 flex items-center justify-between">
            <span>{selectedType ? `${selectedType.toUpperCase()} OBJECT` : 'SELECTED ELEMENT'}</span>
            <span className="text-slate-500 font-normal">CorelDraw Pro</span>
          </div>

          <button
            onClick={() => { onCut(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <Scissors className="w-3.5 h-3.5 text-slate-400" />
              <span>Cut (काटें)</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Ctrl+X</span>
          </button>

          <button
            onClick={() => { onCopy(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy (कॉपी)</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Ctrl+C</span>
          </button>

          <button
            onClick={() => { onPaste(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <ClipboardPaste className="w-3.5 h-3.5 text-slate-400" />
              <span>Paste (पेस्ट)</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Ctrl+V</span>
          </button>

          <button
            onClick={() => { onDuplicate(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <CopyPlus className="w-3.5 h-3.5 text-slate-400" />
              <span>Duplicate (डुप्लीकेट)</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Ctrl+D</span>
          </button>

          <button
            onClick={() => { onDelete(); onClose(); }}
            className="w-full text-left px-3 py-2 flex items-center justify-between bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 hover:text-white transition-all font-semibold my-0.5 rounded border border-rose-500/30 shadow-sm"
            title="Delete selected element (हटाएं)"
          >
            <div className="flex items-center space-x-2">
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Delete (हटाएं / डिलीट करें)</span>
            </div>
            <span className="text-[10px] text-rose-300 font-mono bg-rose-950/80 px-1.5 py-0.5 rounded border border-rose-500/40">Del</span>
          </button>

          {selectedType === 'image' && onDecompileImage && (
            <button
              onClick={() => { onDecompileImage(); onClose(); }}
              className="w-full text-left px-3 py-1.5 flex items-center justify-between bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 hover:text-white transition-all border border-amber-500/30 rounded my-0.5"
              title="Separate card photo into individual editable text, vector, and border layers"
            >
              <div className="flex items-center space-x-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold">Separate into Editable Layers</span>
              </div>
            </button>
          )}

          <div className="h-px bg-slate-800 my-1" />

          {/* Alignment & Center */}
          <button
            onClick={() => { onCenterHorizontally(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <AlignCenterHorizontal className="w-3.5 h-3.5 text-amber-400" />
              <span>Center on Canvas (हॉरिजॉन्टल बीच)</span>
            </div>
          </button>

          <button
            onClick={() => { onCenterVertically(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <AlignCenterVertical className="w-3.5 h-3.5 text-amber-400" />
              <span>Center Vertically (वर्टिकल बीच)</span>
            </div>
          </button>

          <div className="h-px bg-slate-800 my-1" />

          {/* Layer Order */}
          <button
            onClick={() => { onBringToFront(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <MoveUp className="w-3.5 h-3.5 text-slate-400" />
              <span>Bring to Front (सबसे ऊपर)</span>
            </div>
          </button>

          <button
            onClick={() => { onSendToBack(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <MoveDown className="w-3.5 h-3.5 text-slate-400" />
              <span>Send to Back (सबसे नीचे)</span>
            </div>
          </button>

          <div className="h-px bg-slate-800 my-1" />

          {/* Lock / Unlock */}
          <button
            onClick={() => { onLockUnlock(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              {isLocked ? <Unlock className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
              <span>{isLocked ? 'Unlock Element (अनलॉक)' : 'Lock Element (लॉक करें)'}</span>
            </div>
          </button>
        </>
      ) : (
        <>
          {/* Canvas-level Context Menu */}
          <div className="px-3 py-1 text-[10px] font-bold text-amber-400/90 uppercase tracking-wider border-b border-slate-800">
            Canvas Options (कैनवास मेन्यू)
          </div>

          <button
            onClick={() => { onPaste(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <ClipboardPaste className="w-3.5 h-3.5 text-slate-400" />
              <span>Paste (पेस्ट करें)</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Ctrl+V</span>
          </button>

          <button
            onClick={() => { onSelectAll(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <CheckSquare className="w-3.5 h-3.5 text-slate-400" />
              <span>Select All (सब चुनें)</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Ctrl+A</span>
          </button>

          <button
            onClick={() => { onDelete(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-rose-500/20 text-rose-300 hover:text-rose-200 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Delete Selected (हटाएं)</span>
            </div>
            <span className="text-[10px] text-rose-400/70 font-mono">Del</span>
          </button>

          <div className="h-px bg-slate-800 my-1" />

          {onAddText && (
            <>
              <button
                onClick={() => { onAddText('॥ श्री गणेशाय नमः ॥'); onClose(); }}
                className="w-full text-left px-3 py-1.5 flex items-center space-x-2 hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Add Ganesh Shlok</span>
              </button>

              <button
                onClick={() => { onAddText('शुभ विवाह'); onClose(); }}
                className="w-full text-left px-3 py-1.5 flex items-center space-x-2 hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
              >
                <Type className="w-3.5 h-3.5 text-amber-400" />
                <span>Add "शुभ विवाह" Heading</span>
              </button>
            </>
          )}

          <div className="h-px bg-slate-800 my-1" />

          {onAddHorizontalGuide && (
            <button
              onClick={() => { onAddHorizontalGuide(); onClose(); }}
              className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-cyan-500/20 hover:text-cyan-300 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-0.5 bg-cyan-400 inline-block" />
                <span>Add Horizontal Guide (हॉरिजॉन्टल गाइड)</span>
              </div>
            </button>
          )}

          {onAddVerticalGuide && (
            <button
              onClick={() => { onAddVerticalGuide(); onClose(); }}
              className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-cyan-500/20 hover:text-cyan-300 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <span className="h-3.5 w-0.5 bg-cyan-400 inline-block" />
                <span>Add Vertical Guide (वर्टिकल गाइड)</span>
              </div>
            </button>
          )}

          <div className="h-px bg-slate-800 my-1" />

          <button
            onClick={() => { onUndo(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <Undo2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Undo (पूर्ववत)</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Ctrl+Z</span>
          </button>

          <button
            onClick={() => { onRedo(); onClose(); }}
            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <Redo2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Redo (पुनः करें)</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Ctrl+Y</span>
          </button>
        </>
      )}
    </div>
  );
};

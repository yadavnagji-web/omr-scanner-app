import React, { useState, useEffect } from 'react';
import { db } from '../../db';
import type { DesignProject } from '../../types/editor';
import { Plus, Trash2, Copy, Calendar, FolderOpen } from 'lucide-react';

interface MyDesignsTabProps {
  onLoadDesign: (design: DesignProject) => void;
  onNewDesign: () => void;
}

export const MyDesignsTab: React.FC<MyDesignsTabProps> = ({ onLoadDesign, onNewDesign }) => {
  const [designs, setDesigns] = useState<DesignProject[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSavedDesigns = async () => {
    try {
      const list = await db.designs.orderBy('updatedAt').reverse().toArray();
      setDesigns(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSavedDesigns();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this saved wedding card design?')) {
      await db.designs.delete(id);
      loadSavedDesigns();
    }
  };

  const handleDuplicate = async (e: React.MouseEvent, design: DesignProject) => {
    e.stopPropagation();
    const duplicated: DesignProject = {
      ...design,
      id: `design-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: `${design.title} (Copy)`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    await db.designs.put(duplicated);
    loadSavedDesigns();
  };

  return (
    <div className="flex flex-col h-full text-slate-200 overflow-y-auto p-3 space-y-3">
      {/* Create New Design Action */}
      <button
        onClick={onNewDesign}
        className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-md shadow-amber-500/10 transition-all cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>Create New Blank Card</span>
      </button>

      <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-1">
        Saved Projects ({designs.length})
      </div>

      {designs.map(design => {
        const dateStr = new Date(design.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
        const firstPageThumb = design.pages[0]?.thumbnail;

        return (
          <div
            key={design.id}
            onClick={() => onLoadDesign(design)}
            className="group p-2.5 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 hover:border-amber-400 rounded-xl cursor-pointer transition-all flex space-x-3 items-center"
          >
            {/* Thumbnail */}
            <div className="w-14 h-16 bg-slate-950 rounded-lg overflow-hidden border border-slate-700 flex-shrink-0 flex items-center justify-center">
              {firstPageThumb ? (
                <img src={firstPageThumb} alt={design.title} className="w-full h-full object-cover" />
              ) : (
                <FolderOpen className="w-6 h-6 text-amber-400/60" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-semibold text-slate-200 truncate group-hover:text-amber-300">
                {design.title}
              </h4>
              <div className="flex items-center space-x-2 text-[10px] text-slate-400 mt-1 font-mono">
                <span>{design.pages.length} Page{design.pages.length > 1 ? 's' : ''}</span>
                <span>•</span>
                <span>{dateStr}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col space-y-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={(e) => handleDuplicate(e, design)}
                className="p-1 text-slate-400 hover:text-amber-300 hover:bg-slate-700 rounded"
                title="Duplicate Design"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => handleDelete(e, design.id)}
                className="p-1 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded"
                title="Delete Design"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      })}

      {designs.length === 0 && !loading && (
        <div className="text-center py-12 text-slate-500 text-xs">
          No saved designs yet. Click "Save" in the top bar to save your card!
        </div>
      )}
    </div>
  );
};

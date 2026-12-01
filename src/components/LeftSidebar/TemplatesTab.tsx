import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, LayoutGrid, Sparkles, Link as LinkIcon, ArrowRight, Loader2, Palette, Plus, Trash2, FileCode, Check } from 'lucide-react';
import { ALL_TEMPLATES } from '../../data/sampleTemplates';
import { canvaService } from '../../services/canvaService';
import { cdrService } from '../../services/cdrService';
import type { TemplateCategory, TemplateItem } from '../../types/template';
import type { CardExtractionResult } from '../../services/aiService';
import type { DesignProject } from '../../types/editor';

interface TemplatesTabProps {
  onSelectTemplate: (template: TemplateItem) => void;
  onImportCanva?: (cardResult: CardExtractionResult) => void;
  onImportCdr?: (cardResult: CardExtractionResult) => void;
  currentProject?: DesignProject;
  getCanvasJson?: () => any;
}

const CATEGORIES: ('All' | TemplateCategory)[] = [
  'All',
  'Wedding Envelope',
  'Press Black & White',
  'Hindu Wedding',
  'Muslim Wedding',
  'Engagement',
  'Reception',
  'Haldi',
  'Mehndi',
  'Tilak',
  'Anniversary',
  'Birthday',
  'Mundan',
  'Religious',
  'Invitation'
];

export const TemplatesTab: React.FC<TemplatesTabProps> = ({
  onSelectTemplate,
  onImportCanva,
  onImportCdr,
  currentProject,
  getCanvasJson
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | TemplateCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [canvaUrl, setCanvaUrl] = useState('');
  const [isImportingCanva, setIsImportingCanva] = useState(false);
  const [isImportingCdr, setIsImportingCdr] = useState(false);
  const [customTemplates, setCustomTemplates] = useState<TemplateItem[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TemplateCategory>('Hindu Wedding');
  const cdrInputRef = useRef<HTMLInputElement>(null);

  // Load custom templates from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('jalad_user_templates');
      if (stored) {
        setCustomTemplates(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Failed to load custom templates:', e);
    }
  }, []);

  const saveCustomTemplates = (templates: TemplateItem[]) => {
    setCustomTemplates(templates);
    try {
      localStorage.setItem('jalad_user_templates', JSON.stringify(templates));
    } catch (e) {
      console.warn('Failed to save custom templates:', e);
    }
  };

  const handleAddCurrentAsTemplate = () => {
    if (!currentProject || !getCanvasJson) {
      alert('Cannot capture current design.');
      return;
    }
    const currentJson = getCanvasJson();
    if (!currentJson) {
      alert('Canvas is currently empty.');
      return;
    }

    const titleToUse = newTitle.trim() || currentProject.title || 'My Wedding Card';
    const newTmpl: TemplateItem = {
      id: `tmpl-user-${Date.now()}`,
      title: titleToUse,
      category: newCategory,
      thumbnail: 'press-bhagora-bw',
      width: currentProject.width || 794,
      height: currentProject.height || 1123,
      tags: ['custom', 'press', 'wedding'],
      active: true,
      createdAt: Date.now(),
      pages: [
        {
          id: `p-${Date.now()}`,
          name: titleToUse,
          canvasJson: currentJson
        }
      ]
    };

    const updated = [newTmpl, ...customTemplates];
    saveCustomTemplates(updated);
    setShowAddModal(false);
    setNewTitle('');
    alert(`Template "${titleToUse}" saved to library successfully!`);
  };

  const handleDeleteTemplate = (e: React.MouseEvent, templateId: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this template?')) {
      const updated = customTemplates.filter(t => t.id !== templateId);
      saveCustomTemplates(updated);
    }
  };

  const handleCdrFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImportingCdr(true);
    try {
      const res = await cdrService.importCdrFile(file);
      if (res.success && res.cardResult && onImportCdr) {
        onImportCdr(res.cardResult);
        alert(res.message);
      } else {
        alert(res.message);
      }
    } finally {
      setIsImportingCdr(false);
      if (e.target) e.target.value = '';
    }
  };

  const allAvailableTemplates = useMemo(() => {
    return [...customTemplates, ...ALL_TEMPLATES];
  }, [customTemplates]);

  const filteredTemplates = useMemo(() => {
    return allAvailableTemplates.filter(tmpl => {
      const matchCat = selectedCategory === 'All' || tmpl.category === selectedCategory;
      const matchSearch =
        searchQuery.trim() === '' ||
        tmpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tmpl.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [allAvailableTemplates, selectedCategory, searchQuery]);

  const handleImportCanva = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canvaUrl.trim()) return;
    setIsImportingCanva(true);
    try {
      const res = await canvaService.importCanvaDesign(canvaUrl);
      if (res.success && res.cardResult && onImportCanva) {
        onImportCanva(res.cardResult);
        setCanvaUrl('');
        alert(res.message);
      } else {
        alert(res.message);
      }
    } finally {
      setIsImportingCanva(false);
    }
  };

  return (
    <div className="flex flex-col h-full text-slate-200">
      {/* Top Action Buttons: Add Template & Import CDR */}
      <div className="p-3 pb-0 grid grid-cols-2 gap-2">
        <button
          onClick={() => setShowAddModal(true)}
          className="px-2.5 py-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-1 shadow-md cursor-pointer transition-all"
          title="Save current canvas as a reusable template"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ Add Template</span>
        </button>

        <button
          onClick={() => cdrInputRef.current?.click()}
          disabled={isImportingCdr}
          className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 border border-amber-500/40 hover:border-amber-400 text-amber-300 font-semibold rounded-xl text-xs flex items-center justify-center space-x-1 cursor-pointer transition-all"
          title="Import and decompile CorelDraw (.CDR) vector file into editable layers"
        >
          {isImportingCdr ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileCode className="w-3.5 h-3.5 text-amber-400" />}
          <span>{isImportingCdr ? 'Opening...' : 'Import .CDR'}</span>
        </button>
        <input
          ref={cdrInputRef}
          type="file"
          accept=".cdr"
          onChange={handleCdrFileSelect}
          className="hidden"
        />
      </div>

      {/* 🎨 Canva Design Link Import Bar */}
      <div className="p-3 border-b border-slate-800 space-y-2">
        <form onSubmit={handleImportCanva} className="bg-slate-950/80 border border-purple-500/40 p-2.5 rounded-xl space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-purple-300">
            <span className="flex items-center">
              <Palette className="w-3.5 h-3.5 mr-1 text-purple-400" />
              Import Canva Design (@ canva link)
            </span>
          </div>
          <p className="text-[10px] text-slate-400">
            Paste any Canva open/share link to import as 100% editable CorelDraw layers
          </p>
          <div className="flex items-center space-x-1.5">
            <input
              type="text"
              value={canvaUrl}
              onChange={(e) => setCanvaUrl(e.target.value)}
              placeholder="Paste Canva link (e.g. canva.com/design/...)"
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-purple-400 font-mono"
            />
            <button
              type="submit"
              disabled={isImportingCanva || !canvaUrl.trim()}
              className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-amber-400 hover:brightness-110 disabled:opacity-50 text-slate-950 font-bold rounded-lg text-xs flex items-center space-x-1 transition-all cursor-pointer whitespace-nowrap"
            >
              {isImportingCanva ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
              <span>Import</span>
            </button>
          </div>
        </form>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto py-2 scrollbar-none mt-1">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`flex-shrink-0 text-[11px] px-2.5 py-1 rounded-full font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 shadow-sm font-semibold'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span>Found {filteredTemplates.length} Templates</span>
          <span className="text-amber-400 flex items-center font-mono">
            <Sparkles className="w-3 h-3 mr-1" />
            100% Editable Layers
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {filteredTemplates.map(template => {
            const firstPage = template.pages[0];
            const bgObj = firstPage?.canvasJson?.objects?.find((o: any) => o.type === 'rect' && o.selectable === false);
            const bgColor = bgObj?.fill || '#6B0F1A';
            const isCustom = template.id.startsWith('tmpl-user-');

            return (
              <div
                key={template.id}
                onClick={() => onSelectTemplate(template)}
                className="group relative bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 hover:border-amber-400/80 rounded-xl p-2 cursor-pointer transition-all hover:shadow-lg hover:shadow-amber-500/10 flex flex-col items-center"
              >
                {/* Delete button for custom user templates */}
                {isCustom && (
                  <button
                    onClick={(e) => handleDeleteTemplate(e, template.id)}
                    className="absolute top-1 right-1 z-30 p-1 bg-red-600/90 hover:bg-red-500 text-white rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete Template (टेम्पलेट हटाएं)"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}

                {/* Custom Badge */}
                {isCustom && (
                  <span className="absolute top-1 left-1 z-20 text-[8px] bg-amber-400 text-slate-950 font-bold px-1 rounded shadow">
                    User Template
                  </span>
                )}

                {/* Visual Mini Mockup */}
                <div
                  className="w-full h-36 rounded-lg overflow-hidden flex flex-col items-center justify-center p-2 relative shadow-inner"
                  style={{ background: bgColor }}
                >
                  <div className="w-full h-full border border-amber-300/40 rounded flex flex-col items-center justify-center p-1 text-center">
                    <span className="text-[10px] text-amber-300 font-serif font-bold truncate max-w-full">
                      {template.title.split('(')[0]}
                    </span>
                    <span className="text-[8px] text-slate-200 mt-1 line-clamp-1 font-serif">
                      {template.category}
                    </span>
                    <span className="mt-2 text-[9px] bg-black/40 text-amber-200 px-1.5 py-0.5 rounded font-mono">
                      {template.pages.length} Page{template.pages.length > 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Hover Overlay Button */}
                  <div className="absolute inset-0 bg-purple-950/70 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-bold text-[10px] px-3 py-1.5 rounded-lg shadow-md">
                      Load Layers
                    </span>
                  </div>
                </div>

                {/* Title */}
                <div className="mt-2 w-full text-left">
                  <h4 className="text-[11px] font-semibold text-slate-200 truncate group-hover:text-amber-300">
                    {template.title}
                  </h4>
                  <span className="text-[9px] text-slate-400">{template.category}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Save Template Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/50 rounded-2xl w-80 p-4 space-y-3 shadow-2xl animate-in fade-in zoom-in-95">
            <h3 className="text-sm font-bold text-amber-300 flex items-center">
              <Plus className="w-4 h-4 mr-1 text-amber-400" />
              Save Current Design as Template
            </h3>
            <p className="text-xs text-slate-400">
              This card design will be saved into your template library with all editable layers.
            </p>

            <div className="space-y-1.5">
              <label className="text-[11px] text-slate-300 font-semibold block">Template Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Royal Vivah Lifafa 2026"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] text-slate-300 font-semibold block">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as TemplateCategory)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                {CATEGORIES.filter(c => c !== 'All').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddCurrentAsTemplate}
                className="px-4 py-1.5 bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-xs rounded-lg shadow-md hover:brightness-110 cursor-pointer"
              >
                Save Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

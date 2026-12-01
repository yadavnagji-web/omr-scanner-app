import React, { useState, useEffect, useMemo } from 'react';
import { Search, Sparkles, Filter, Link as LinkIcon, ArrowRight, Loader2 } from 'lucide-react';
import { elementManager } from '../../services/elementManager';
import type { ElementCategory, ElementItem } from '../../types/element';

interface ElementsTabProps {
  onAddSvg: (svgString: string, name: string) => void;
  onAddImage: (url: string, name: string) => void;
}

const ELEMENT_CATEGORIES: ('All' | ElementCategory)[] = [
  'All',
  'Ganesh',
  'Om',
  'Swastik',
  'Kalash',
  'Mangal Kalash',
  'Doli',
  'Elephant',
  'Horse',
  'Peacock',
  'Flowers',
  'Floral',
  'Couple',
  'Bride',
  'Groom',
  'Mandap',
  'Rings',
  'Border',
  'Corner',
  'Decorations',
  'Wedding',
  'Other'
];

export const ElementsTab: React.FC<ElementsTabProps> = ({ onAddSvg, onAddImage }) => {
  const [elements, setElements] = useState<ElementItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ElementCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [isImportingUrl, setIsImportingUrl] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleImportUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = urlInput.trim();
    if (!url) return;

    setIsImportingUrl(true);
    setImportError(null);
    try {
      const isSvg = url.toLowerCase().includes('.svg') || url.startsWith('data:image/svg+xml');
      if (isSvg) {
        if (url.startsWith('data:image/svg+xml')) {
          const svgContent = decodeURIComponent(url.split(',')[1]);
          onAddSvg(svgContent, 'Imported SVG');
        } else {
          try {
            const res = await fetch(url);
            const svgText = await res.text();
            if (svgText.includes('<svg')) {
              onAddSvg(svgText, 'Imported SVG');
            } else {
              onAddImage(url, 'Imported Object');
            }
          } catch {
            onAddImage(url, 'Imported Object');
          }
        }
      } else {
        onAddImage(url, 'Imported Image');
      }
      setUrlInput('');
    } catch (err: any) {
      setImportError('Failed to import object from link');
    } finally {
      setIsImportingUrl(false);
    }
  };

  // Load elements from service (initial + custom uploads)
  const loadElements = async () => {
    setIsLoading(true);
    try {
      const res = await elementManager.getElements({
        category: selectedCategory === 'All' ? undefined : selectedCategory,
        search: searchQuery
      });
      setElements(res.elements);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadElements();
  }, [selectedCategory, searchQuery]);

  const handleDragStart = (e: React.DragEvent, el: ElementItem) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      type: el.type,
      svgContent: el.svgContent,
      url: el.url,
      name: el.name
    }));
  };

  const handleItemClick = (el: ElementItem) => {
    if (el.type === 'svg' && el.svgContent) {
      onAddSvg(el.svgContent, el.name);
    } else if (el.url) {
      onAddImage(el.url, el.name);
    }
  };

  return (
    <div className="flex flex-col h-full text-slate-200">
      {/* Search & URL Import Header */}
      <div className="p-3 border-b border-slate-800 space-y-2">
        {/* URL Import */}
        <form onSubmit={handleImportUrl} className="bg-slate-950/70 border border-slate-800 p-2 rounded-xl space-y-1.5">
          <div className="flex items-center space-x-1 text-[11px] font-semibold text-amber-300">
            <LinkIcon className="w-3 h-3 text-amber-400" />
            <span>Import Object / Vector by Link (SVG / PNG)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste SVG / PNG image link..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400 font-mono"
            />
            <button
              type="submit"
              disabled={isImportingUrl || !urlInput.trim()}
              className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold rounded-lg text-xs flex items-center space-x-1 transition-colors cursor-pointer"
            >
              {isImportingUrl ? <Loader2 className="w-3 h-3 animate-spin" /> : <ArrowRight className="w-3 h-3" />}
              <span>Import</span>
            </button>
          </div>
          {importError && (
            <span className="text-[10px] text-rose-400 block">{importError}</span>
          )}
        </form>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search 50+ elements (Ganesh, Doli, Flower, Peacock...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
          />
        </div>

        {/* Categories Bar */}
        <div className="flex items-center space-x-1.5 overflow-x-auto py-2 scrollbar-none mt-1">
          {ELEMENT_CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`flex-shrink-0 text-[11px] px-2.5 py-1 rounded-full font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-semibold shadow-sm'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Elements */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span>{elements.length} Vector Elements</span>
          <span className="text-amber-400 text-[10px]">Click or Drag to canvas</span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {elements.map(item => (
            <div
              key={item.id}
              draggable
              onDragStart={(e) => handleDragStart(e, item)}
              onClick={() => handleItemClick(item)}
              className="group relative bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-amber-400/80 rounded-xl p-2 cursor-pointer transition-all flex flex-col items-center justify-center text-center hover:scale-[1.03]"
              title={`Add ${item.name} to canvas`}
            >
              <div className="w-14 h-14 flex items-center justify-center text-amber-400 group-hover:text-yellow-300 transition-colors">
                {item.type === 'svg' && item.svgContent ? (
                  <div
                    className="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                    dangerouslySetInnerHTML={{ __html: item.svgContent }}
                  />
                ) : item.url ? (
                  <img src={item.url} alt={item.name} className="max-w-full max-h-full object-contain" />
                ) : null}
              </div>

              <span className="text-[10px] text-slate-300 group-hover:text-amber-300 mt-1 truncate max-w-full font-medium">
                {item.name}
              </span>
            </div>
          ))}
        </div>

        {elements.length === 0 && !isLoading && (
          <div className="text-center py-12 text-slate-500 text-xs">
            No elements found matching "{searchQuery}".
          </div>
        )}
      </div>
    </div>
  );
};

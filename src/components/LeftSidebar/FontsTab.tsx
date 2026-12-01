import React, { useState, useEffect } from 'react';
import { Search, Upload, Check, Type, Sparkles, Plus, Globe, Loader2 } from 'lucide-react';
import { fontManager } from '../../services/fontManager';
import type { FontCategory, FontItem } from '../../types/font';

interface FontsTabProps {
  onApplyFont: (fontFamily: string) => void;
  onOpenFontManager: () => void;
}

const FONT_CATEGORIES: ('All' | FontCategory)[] = [
  'All',
  'Hindi Raj Fonts',
  'Hindi Fonts',
  'Google Fonts',
  'English Fonts',
  'Gujarati Fonts',
  'Calligraphy Fonts',
  'Wedding Fonts',
  'My Uploaded Fonts'
];

export const FontsTab: React.FC<FontsTabProps> = ({ onApplyFont, onOpenFontManager }) => {
  const [fonts, setFonts] = useState<FontItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'All' | FontCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [googleFontInput, setGoogleFontInput] = useState('');
  const [isAddingGoogleFont, setIsAddingGoogleFont] = useState(false);

  const loadFonts = async () => {
    const list = await fontManager.getAllFonts(
      selectedCategory === 'All' ? undefined : selectedCategory,
      searchQuery
    );
    setFonts(list.filter(f => f.active));
  };

  useEffect(() => {
    loadFonts();
  }, [selectedCategory, searchQuery]);

  const handleAddGoogleFont = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleFontInput.trim()) return;
    setIsAddingGoogleFont(true);
    try {
      const added = await fontManager.addGoogleFont(googleFontInput.trim());
      if (added) {
        setGoogleFontInput('');
        await loadFonts();
        onApplyFont(added.fontFamily);
        alert(`Google Font "${added.name}" added and applied to active text!`);
      }
    } catch (err) {
      alert('Could not load Google Font. Please check font name.');
    } finally {
      setIsAddingGoogleFont(false);
    }
  };

  return (
    <div className="flex flex-col h-full text-slate-200">
      {/* Top Banner / Upload Quick Action */}
      <div className="p-3 border-b border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">Typography Library</span>
          <button
            onClick={onOpenFontManager}
            className="flex items-center space-x-1 text-[11px] text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
          >
            <Upload className="w-3 h-3 text-amber-400 mr-1" />
            Raj / Custom TTF
          </button>
        </div>

        {/* 🌐 Live Google Fonts Inserter */}
        <form onSubmit={handleAddGoogleFont} className="bg-slate-950/70 border border-amber-500/30 p-2 rounded-xl space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-amber-300">
            <span className="flex items-center">
              <Globe className="w-3 h-3 mr-1 text-cyan-400" />
              Add Any Google Font (गूगल फॉन्ट जोड़ें)
            </span>
          </div>
          <div className="flex items-center space-x-1.5">
            <input
              type="text"
              value={googleFontInput}
              onChange={(e) => setGoogleFontInput(e.target.value)}
              placeholder="e.g. Kalam, Cinzel, Poppins, Gotu..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400 font-mono"
            />
            <button
              type="submit"
              disabled={isAddingGoogleFont || !googleFontInput.trim()}
              className="px-2.5 py-1 bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 disabled:opacity-50 text-slate-950 font-bold rounded-lg text-xs flex items-center space-x-1 transition-colors cursor-pointer"
            >
              {isAddingGoogleFont ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
              <span>Add</span>
            </button>
          </div>
        </form>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search fonts (Rozha, Cinzel, Noto...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto py-1.5 scrollbar-none">
          {FONT_CATEGORIES.map(cat => (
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

      {/* Font List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {fonts.map(font => (
          <div
            key={font.id}
            onClick={() => onApplyFont(font.fontFamily)}
            className="p-3 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-amber-400 rounded-xl cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200 group-hover:text-amber-300">
                {font.name}
              </span>
              <span className="text-[9px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                {font.category}
              </span>
            </div>

            {/* Live Typography Preview */}
            <div
              className="mt-2 text-xl text-amber-200 group-hover:text-yellow-200 truncate"
              style={{ fontFamily: font.fontFamily }}
            >
              {font.previewText || 'शुभ विवाह • Wedding Invitation'}
            </div>
          </div>
        ))}

        {fonts.length === 0 && (
          <div className="text-center py-12 text-slate-500 text-xs">
            No fonts found in this category.
          </div>
        )}
      </div>
    </div>
  );
};

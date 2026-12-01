import React, { useState } from 'react';
import {
  LayoutTemplate,
  Sparkles,
  Type,
  Image as ImageIcon,
  Palette,
  FolderOpen,
  CaseSensitive,
  Shapes,
  Frame,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import type { SidebarTab } from '../../types/editor';
import { TemplatesTab } from './TemplatesTab';
import { ElementsTab } from './ElementsTab';
import { TextTab } from './TextTab';
import { PhotosTab } from './PhotosTab';
import { BackgroundsTab } from './BackgroundsTab';
import { FontsTab } from './FontsTab';
import { ShapesTab } from './ShapesTab';
import { BordersTab } from './BordersTab';
import { MyDesignsTab } from './MyDesignsTab';
import type { TemplateItem } from '../../types/template';
import type { DesignProject } from '../../types/editor';
import type { CardExtractionResult } from '../../services/aiService';

interface LeftSidebarProps {
  onSelectTemplate: (template: TemplateItem) => void;
  onImportCanva?: (cardResult: CardExtractionResult) => void;
  onAddSvg: (svgString: string, name: string) => void;
  onAddImage: (url: string, name: string) => void;
  onAddText: (text: string, options?: any) => void;
  onAddShape: (type: 'rect' | 'circle' | 'triangle' | 'line', options?: any) => void;
  onSetBackground: (value: string) => void;
  onApplyFont: (fontFamily: string) => void;
  onOpenFontManager: () => void;
  onLoadDesign: (design: DesignProject) => void;
  onNewDesign: () => void;
  onImportCdr?: (cardResult: CardExtractionResult) => void;
  currentProject?: DesignProject;
  getCanvasJson?: () => any;
}

interface NavItem {
  id: SidebarTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'elements', label: 'Elements', icon: Sparkles },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'photos', label: 'Photos', icon: ImageIcon },
  { id: 'background', label: 'Background', icon: Palette },
  { id: 'fonts', label: 'Fonts', icon: CaseSensitive },
  { id: 'shapes', label: 'Shapes', icon: Shapes },
  { id: 'borders', label: 'Borders', icon: Frame },
  { id: 'my-designs', label: 'My Designs', icon: FolderOpen }
];

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  onSelectTemplate,
  onImportCanva,
  onAddSvg,
  onAddImage,
  onAddText,
  onAddShape,
  onSetBackground,
  onApplyFont,
  onOpenFontManager,
  onLoadDesign,
  onNewDesign,
  onImportCdr,
  currentProject,
  getCanvasJson
}) => {
  const [activeTab, setActiveTab] = useState<SidebarTab | null>('templates');
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleTab = (tabId: SidebarTab) => {
    if (activeTab === tabId && !isCollapsed) {
      setIsCollapsed(true);
    } else {
      setActiveTab(tabId);
      setIsCollapsed(false);
    }
  };

  return (
    <aside className="flex h-full z-20 select-none">
      {/* 1. Primary Slim Icon Strip (Canva-style) */}
      <div className="w-[72px] bg-slate-950 border-r border-amber-500/20 flex flex-col items-center py-2.5 space-y-1.5 flex-shrink-0">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id && !isCollapsed;

          return (
            <button
              key={item.id}
              onClick={() => toggleTab(item.id)}
              className={`w-[60px] h-[58px] rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer relative group ${
                isActive
                  ? 'bg-gradient-to-b from-purple-950/80 to-slate-900 border border-amber-400 text-amber-300 shadow-md shadow-amber-500/10'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
              }`}
            >
              <Icon className={`w-5 h-5 mb-1 ${isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-amber-300'}`} />
              <span className="text-[10px] font-medium leading-none tracking-tight">
                {item.label}
              </span>

              {/* Active Golden Glow Pip */}
              {isActive && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-amber-400 rounded-l" />
              )}
            </button>
          );
        })}
      </div>

      {/* 2. Slideout Content Panel */}
      {!isCollapsed && activeTab && (
        <div className="w-80 bg-slate-900/95 backdrop-blur-md border-r border-amber-500/20 flex flex-col shadow-2xl relative transition-all duration-150">
          {/* Header */}
          <div className="h-11 px-4 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider font-serif">
              {NAV_ITEMS.find(n => n.id === activeTab)?.label}
            </span>
            <button
              onClick={() => setIsCollapsed(true)}
              className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
              title="Collapse Panel"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Active Tab View */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'templates' && (
              <TemplatesTab
                onSelectTemplate={onSelectTemplate}
                onImportCanva={onImportCanva}
                onImportCdr={onImportCdr}
                currentProject={currentProject}
                getCanvasJson={getCanvasJson}
              />
            )}
            {activeTab === 'elements' && (
              <ElementsTab onAddSvg={onAddSvg} onAddImage={onAddImage} />
            )}
            {activeTab === 'text' && (
              <TextTab onAddText={onAddText} />
            )}
            {activeTab === 'photos' && (
              <PhotosTab onAddImage={onAddImage} onAddSvg={onAddSvg} />
            )}
            {activeTab === 'background' && (
              <BackgroundsTab onSetBackground={onSetBackground} />
            )}
            {activeTab === 'fonts' && (
              <FontsTab onApplyFont={onApplyFont} onOpenFontManager={onOpenFontManager} />
            )}
            {activeTab === 'shapes' && (
              <ShapesTab onAddShape={onAddShape} />
            )}
            {activeTab === 'borders' && (
              <BordersTab onAddSvg={onAddSvg} />
            )}
            {activeTab === 'my-designs' && (
              <MyDesignsTab onLoadDesign={onLoadDesign} onNewDesign={onNewDesign} />
            )}
          </div>
        </div>
      )}
    </aside>
  );
};

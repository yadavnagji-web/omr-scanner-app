import { useState, useCallback, useEffect, useRef } from 'react';
import { db } from '../db';
import type { DesignProject, PageData } from '../types/editor';
import { CANVAS_SIZE_PRESETS } from '../types/editor';

const DEFAULT_PRESET = CANVAS_SIZE_PRESETS[0];

export function useMultiPage(
  getCanvasJson: () => any,
  loadCanvasJson: (json: any) => Promise<void>,
  exportThumbnail?: () => string
) {
  const [project, setProject] = useState<DesignProject>({
    id: `design-${Date.now()}`,
    title: 'My Royal Wedding Card',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    presetId: DEFAULT_PRESET.id,
    width: DEFAULT_PRESET.width,
    height: DEFAULT_PRESET.height,
    pages: [
      {
        id: 'page-1',
        name: 'Cover & Invitation',
        canvasJson: null
      }
    ],
    currentPageIndex: 0,
    bleedMargin: 12, // approx 3mm bleed at 96 DPI
    safeMargin: 20,  // approx 5mm safe print zone
    showBleed: true,
    showSafeMargin: true,
    showGrid: false,
    unit: 'inch'
  });

  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string>('Just now');
  const autosaveTimerRef = useRef<any>(null);

  /**
   * Save current canvas state into current page in memory
   */
  const captureCurrentPage = useCallback(() => {
    const json = getCanvasJson();
    if (!json) return;

    const thumb = exportThumbnail ? exportThumbnail() : undefined;

    setProject(prev => {
      const updatedPages = [...prev.pages];
      if (updatedPages[prev.currentPageIndex]) {
        updatedPages[prev.currentPageIndex] = {
          ...updatedPages[prev.currentPageIndex],
          canvasJson: json,
          thumbnail: thumb || updatedPages[prev.currentPageIndex].thumbnail
        };
      }
      return {
        ...prev,
        pages: updatedPages,
        updatedAt: Date.now()
      };
    });
  }, [getCanvasJson, exportThumbnail]);

  /**
   * Persist project to IndexedDB
   */
  const saveProjectToDb = useCallback(async (customProject?: DesignProject) => {
    setIsSaving(true);
    try {
      const projToSave = customProject || project;
      await db.designs.put(projToSave);
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastSavedTime(timeStr);
    } catch (err) {
      console.error('Failed to save design to DB:', err);
    } finally {
      setIsSaving(false);
    }
  }, [project]);

  /**
   * Switch to a specific page index
   */
  const switchPage = useCallback(async (targetIndex: number) => {
    if (targetIndex < 0 || targetIndex >= project.pages.length || targetIndex === project.currentPageIndex) {
      return;
    }

    // 1. Capture current page JSON
    const currentJson = getCanvasJson();
    const thumb = exportThumbnail ? exportThumbnail() : undefined;

    const updatedPages = [...project.pages];
    updatedPages[project.currentPageIndex] = {
      ...updatedPages[project.currentPageIndex],
      canvasJson: currentJson,
      thumbnail: thumb || updatedPages[project.currentPageIndex].thumbnail
    };

    // 2. Update page index in state
    setProject(prev => ({
      ...prev,
      pages: updatedPages,
      currentPageIndex: targetIndex
    }));

    // 3. Load target page JSON into canvas
    const targetPage = updatedPages[targetIndex];
    if (targetPage.canvasJson) {
      await loadCanvasJson(targetPage.canvasJson);
    } else {
      // Empty page canvas
      await loadCanvasJson({
        version: '5.3.0',
        objects: []
      });
    }
  }, [project, getCanvasJson, loadCanvasJson, exportThumbnail]);

  /**
   * Add a new blank page
   */
  const addPage = useCallback(async (customName?: string) => {
    // 1. Ensure customName is a valid string, never a MouseEvent or object
    const pageName = typeof customName === 'string' && customName.trim() ? customName.trim() : undefined;

    // 2. Capture current active page state into memory
    const currentJson = getCanvasJson();
    const thumb = exportThumbnail ? exportThumbnail() : undefined;

    const newPageNum = project.pages.length + 1;
    const newPage: PageData = {
      id: `page-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: pageName || `Page ${newPageNum}`,
      canvasJson: {
        version: '5.3.0',
        objects: [
          {
            type: 'rect',
            left: 0,
            top: 0,
            width: project.width,
            height: project.height,
            fill: '#FFFFFF',
            stroke: '#E2E8F0',
            strokeWidth: 1,
            selectable: false,
            name: 'Page Background'
          }
        ]
      }
    };

    setProject(prev => {
      const updatedPages = [...prev.pages];
      if (updatedPages[prev.currentPageIndex]) {
        updatedPages[prev.currentPageIndex] = {
          ...updatedPages[prev.currentPageIndex],
          canvasJson: currentJson,
          thumbnail: thumb || updatedPages[prev.currentPageIndex].thumbnail
        };
      }
      return {
        ...prev,
        pages: [...updatedPages, newPage],
        currentPageIndex: updatedPages.length,
        updatedAt: Date.now()
      };
    });

    if (newPage.canvasJson) {
      await loadCanvasJson(newPage.canvasJson);
    }
  }, [project.pages.length, project.width, project.height, getCanvasJson, exportThumbnail, loadCanvasJson]);

  /**
   * Duplicate current page
   */
  const duplicatePage = useCallback(async (index: number) => {
    const pageToDup = project.pages[index];
    if (!pageToDup) return;

    captureCurrentPage();

    const duplicated: PageData = {
      id: `page-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: `${pageToDup.name} (Copy)`,
      canvasJson: pageToDup.canvasJson ? JSON.parse(JSON.stringify(pageToDup.canvasJson)) : getCanvasJson(),
      thumbnail: pageToDup.thumbnail
    };

    setProject(prev => {
      const nextPages = [...prev.pages];
      nextPages.splice(index + 1, 0, duplicated);
      return {
        ...prev,
        pages: nextPages,
        currentPageIndex: index + 1
      };
    });

    if (duplicated.canvasJson) {
      await loadCanvasJson(duplicated.canvasJson);
    }
  }, [project, captureCurrentPage, getCanvasJson, loadCanvasJson]);

  /**
   * Delete page
   */
  const deletePage = useCallback(async (index: number) => {
    if (project.pages.length <= 1) {
      alert('A design project must contain at least one page.');
      return;
    }

    const nextPages = project.pages.filter((_, i) => i !== index);
    const nextIndex = Math.min(project.currentPageIndex, nextPages.length - 1);

    setProject(prev => ({
      ...prev,
      pages: nextPages,
      currentPageIndex: nextIndex
    }));

    const target = nextPages[nextIndex];
    if (target.canvasJson) {
      await loadCanvasJson(target.canvasJson);
    } else {
      await loadCanvasJson({ version: '5.3.0', objects: [] });
    }
  }, [project, loadCanvasJson]);

  /**
   * Rename page
   */
  const renamePage = useCallback((index: number, newName: string) => {
    setProject(prev => {
      const nextPages = [...prev.pages];
      if (nextPages[index]) {
        nextPages[index] = { ...nextPages[index], name: newName };
      }
      return { ...prev, pages: nextPages };
    });
  }, []);

  /**
   * Reorder page (move left or right)
   */
  const reorderPage = useCallback((fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= project.pages.length) return;

    setProject(prev => {
      const nextPages = [...prev.pages];
      const [moved] = nextPages.splice(fromIndex, 1);
      nextPages.splice(toIndex, 0, moved);
      return {
        ...prev,
        pages: nextPages,
        currentPageIndex: toIndex
      };
    });
  }, [project]);

  /**
   * Resize design project
   */
  const resizeProject = useCallback((presetId: string, width: number, height: number, unit: 'inch' | 'mm' | 'px') => {
    setProject(prev => ({
      ...prev,
      presetId,
      width,
      height,
      unit
    }));
  }, []);

  /**
   * Toggle guides
   */
  const toggleBleed = useCallback(() => {
    setProject(prev => ({ ...prev, showBleed: !prev.showBleed }));
  }, []);

  const toggleSafeMargin = useCallback(() => {
    setProject(prev => ({ ...prev, showSafeMargin: !prev.showSafeMargin }));
  }, []);

  const toggleGrid = useCallback(() => {
    setProject(prev => ({ ...prev, showGrid: !prev.showGrid }));
  }, []);

  /**
   * Rename Design
   */
  const renameDesign = useCallback((title: string) => {
    setProject(prev => ({ ...prev, title }));
  }, []);

  /**
   * Load entire project from DB or Template
   */
  const loadProject = useCallback(async (newProject: DesignProject) => {
    setProject(newProject);
    const firstPage = newProject.pages[0];
    if (firstPage?.canvasJson) {
      await loadCanvasJson(firstPage.canvasJson);
    }
  }, [loadCanvasJson]);

  /**
   * Autosave periodically (every 30 seconds if changes occur)
   */
  useEffect(() => {
    if (autosaveTimerRef.current) {
      clearInterval(autosaveTimerRef.current);
    }

    autosaveTimerRef.current = setInterval(() => {
      captureCurrentPage();
      saveProjectToDb();
    }, 30000);

    return () => {
      if (autosaveTimerRef.current) {
        clearInterval(autosaveTimerRef.current);
      }
    };
  }, [captureCurrentPage, saveProjectToDb]);

  return {
    project,
    isSaving,
    lastSavedTime,
    switchPage,
    addPage,
    duplicatePage,
    deletePage,
    renamePage,
    reorderPage,
    resizeProject,
    toggleBleed,
    toggleSafeMargin,
    toggleGrid,
    renameDesign,
    saveProjectToDb,
    loadProject,
    captureCurrentPage
  };
}

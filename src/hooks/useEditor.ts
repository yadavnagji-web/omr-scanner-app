import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Canvas,
  Textbox,
  Rect,
  Circle,
  Triangle,
  Line,
  FabricImage,
  ActiveSelection,
  loadSVGFromString,
  util,
  FabricObject
} from 'fabric';
import { fontManager } from '../services/fontManager';

// Crucial: Standard graphics coordinate system (Photoshop, CorelDraw, Canva, Fabric v5)
// By default, Fabric.js v7 set originX and originY to 'center', which caused all objects
// loaded from templates or JSON with left/top coordinates to be centered around (left, top),
// shoving them half off the canvas to the left and top (50% cut off / upper-left shift).
// Explicitly locking ownDefaults to 'left' and 'top' restores 100% correct placement.
FabricObject.ownDefaults.originX = 'left';
FabricObject.ownDefaults.originY = 'top';

export interface EditorState {
  activeObject: FabricObject | null;
  selectedType: 'text' | 'image' | 'svg' | 'shape' | 'line' | 'group' | 'none';
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  layers: { id: string; name: string; type: string; visible: boolean; locked: boolean; object: FabricObject }[];
}

/**
 * Returns high-contrast visible bold cursor color opposite to text/background
 */
export function getContrastCursorColor(fillColor?: string, bgColor?: string): string {
  const col = (fillColor || bgColor || '#000000').toString().toLowerCase();
  // If fill or background is dark, use vibrant golden amber
  if (col.includes('000') || col.includes('111') || col.includes('1e2') || col.includes('0f1') || col.includes('8b0') || col.includes('6b0')) {
    return '#F59E0B'; // Bright golden amber - visible on both dark and light
  }
  // If fill is white/light, use deep rich contrast
  if (col.includes('fff') || col.includes('fef') || col.includes('fde')) {
    return '#0F172A'; // Deep contrast navy
  }
  return '#B45309'; // Default rich amber/gold
}

export function useEditor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<Canvas | null>(null);

  // History stacks
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const isUndoRedoRef = useRef<boolean>(false);
  const clipboardRef = useRef<FabricObject | null>(null);

  const [editorState, setEditorState] = useState<EditorState>({
    activeObject: null,
    selectedType: 'none',
    canUndo: false,
    canRedo: false,
    zoom: 1,
    layers: []
  });

  /**
   * Apply luxury gold selection handles and bold contrasting cursor to an object
   */
  const applyCustomControls = (obj: FabricObject) => {
    obj.set({
      cornerColor: '#D4AF37',
      cornerStrokeColor: '#8B0000',
      borderColor: '#D4AF37',
      cornerSize: 9,
      cornerStyle: 'circle',
      transparentCorners: false
    });

    if (obj.type === 'textbox') {
      const tb = obj as any;
      tb.set({
        cursorWidth: 3.5, // Bold cursor
        cursorColor: getContrastCursorColor(tb.fill, '#ffffff'),
        selectionColor: 'rgba(212, 175, 55, 0.35)',
        cursorDuration: 500
      });
    }
  };

  /**
   * Refresh layers list from canvas objects
   */
  const refreshLayers = useCallback((canvas: Canvas) => {
    const objects = canvas.getObjects();
    const layerList = objects.map((obj, index) => {
      const anyObj = obj as any;
      const type = obj.type || 'object';
      const name = anyObj.name || `${type.charAt(0).toUpperCase() + type.slice(1)} ${index + 1}`;
      return {
        id: anyObj.id || `layer-${index}`,
        name,
        type,
        visible: obj.visible !== false,
        locked: Boolean(obj.lockMovementX),
        object: obj
      };
    }).reverse(); // Top layer first

    setEditorState(prev => ({
      ...prev,
      layers: layerList
    }));
  }, []);

  /**
   * Save canvas snapshot to history stack
   */
  const saveState = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas || isUndoRedoRef.current) return;

    try {
      const json = JSON.stringify(canvas.toJSON());
      const nextStack = historyRef.current.slice(0, historyIndexRef.current + 1);
      nextStack.push(json);

      if (nextStack.length > 30) {
        nextStack.shift();
      }

      historyRef.current = nextStack;
      historyIndexRef.current = nextStack.length - 1;

      setEditorState(prev => ({
        ...prev,
        canUndo: historyIndexRef.current > 0,
        canRedo: false
      }));

      refreshLayers(canvas);
    } catch (err) {
      console.warn('Error saving canvas state:', err);
    }
  }, [refreshLayers]);

  /**
   * Determine object classification
   */
  const getObjectType = (obj: FabricObject | null): EditorState['selectedType'] => {
    if (!obj) return 'none';
    const type = obj.type?.toLowerCase() || '';
    if (type.includes('text')) return 'text';
    if (type.includes('image')) return 'image';
    if (type.includes('group')) return 'group';
    if (type.includes('line')) return 'line';
    if (['rect', 'circle', 'triangle', 'polygon'].includes(type)) return 'shape';
    return 'svg';
  };

  /**
   * Initialize Fabric Canvas with 1:1 pixel rendering (enableRetinaScaling: false)
   */
  const initCanvas = useCallback((el: HTMLCanvasElement, width: number, height: number) => {
    if (fabricRef.current) {
      fabricRef.current.dispose();
    }

    FabricObject.ownDefaults.originX = 'left';
    FabricObject.ownDefaults.originY = 'top';

    const canvas = new Canvas(el, {
      width,
      height,
      backgroundColor: '#ffffff',
      preserveObjectStacking: true,
      selection: true,
      fireRightClick: true,
      stopContextMenu: true,
      enableRetinaScaling: false // Exact 1:1 pixel mapping for 672x940
    });

    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    canvas.setZoom(1);

    fabricRef.current = canvas;

    // Selection Handlers
    const updateSelection = () => {
      const active = canvas.getActiveObject() || null;
      if (active) {
        applyCustomControls(active);
      }
      setEditorState(prev => ({
        ...prev,
        activeObject: active,
        selectedType: getObjectType(active)
      }));
    };

    // CorelDraw right-click: select object on right click so context menu targets clicked element
    canvas.on('mouse:down', (opt: any) => {
      if (opt.e && opt.e.button === 2) {
        let target = opt.target;
        if (!target && opt.e) {
          target = canvas.findTarget(opt.e);
        }
        const isBg = target && ((target as any).id?.includes('bg') || (target as any).name?.toLowerCase().includes('paper'));
        if (target && !isBg && target !== canvas.getActiveObject()) {
          canvas.setActiveObject(target);
          canvas.renderAll();
          updateSelection();
        }
      }
    });

    canvas.on('selection:created', updateSelection);
    canvas.on('selection:updated', updateSelection);
    canvas.on('selection:cleared', () => {
      setEditorState(prev => ({
        ...prev,
        activeObject: null,
        selectedType: 'none'
      }));
    });

    canvas.on('object:modified', () => {
      saveState();
      updateSelection();
    });
    canvas.on('object:added', () => {
      if (!isUndoRedoRef.current) {
        saveState();
      }
    });
    canvas.on('object:removed', () => {
      if (!isUndoRedoRef.current) {
        saveState();
      }
    });

    // Dynamic High-Contrast Bold Text Cursor on Typing
    canvas.on('text:editing:entered' as any, (e: any) => {
      const tb = e.target;
      if (tb) {
        tb.set({
          cursorWidth: 3.5,
          cursorColor: getContrastCursorColor(tb.fill, canvas.backgroundColor as string),
          selectionColor: 'rgba(212, 175, 55, 0.4)'
        });
        canvas.renderAll();
      }
    });

    saveState();
    return canvas;
  }, [saveState]);

  /**
   * Undo Action
   */
  const undo = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas || historyIndexRef.current <= 0) return;

    isUndoRedoRef.current = true;
    historyIndexRef.current -= 1;
    const jsonStr = historyRef.current[historyIndexRef.current];

    try {
      await canvas.loadFromJSON(JSON.parse(jsonStr));
      canvas.renderAll();
      refreshLayers(canvas);
      setEditorState(prev => ({
        ...prev,
        canUndo: historyIndexRef.current > 0,
        canRedo: historyIndexRef.current < historyRef.current.length - 1,
        activeObject: null,
        selectedType: 'none'
      }));
    } finally {
      isUndoRedoRef.current = false;
    }
  }, [refreshLayers]);

  /**
   * Redo Action
   */
  const redo = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas || historyIndexRef.current >= historyRef.current.length - 1) return;

    isUndoRedoRef.current = true;
    historyIndexRef.current += 1;
    const jsonStr = historyRef.current[historyIndexRef.current];

    try {
      await canvas.loadFromJSON(JSON.parse(jsonStr));
      canvas.renderAll();
      refreshLayers(canvas);
      setEditorState(prev => ({
        ...prev,
        canUndo: true,
        canRedo: historyIndexRef.current < historyRef.current.length - 1,
        activeObject: null,
        selectedType: 'none'
      }));
    } finally {
      isUndoRedoRef.current = false;
    }
  }, [refreshLayers]);

  /**
   * Add Textbox to canvas with generous default width & non-breaking Devanagari graphemes
   */
  const addText = useCallback((text: string = 'विवाह निमंत्रण', options: Partial<any> = {}) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const canvasW = canvas.width || 672;
    const canvasH = canvas.height || 940;
    const centerY = canvasH / 2;
    const maxAllowedWidth = Math.max(120, canvasW - 40);
    const defaultWidth = Math.min(options.width || 460, maxAllowedWidth);
    const defaultLeft = Math.max(20, (canvasW - defaultWidth) / 2);

    const textbox = new Textbox(text, {
      left: options.left ?? defaultLeft,
      top: options.top ?? Math.max(40, centerY - 30),
      originX: 'left',
      originY: 'top',
      fontFamily: options.fontFamily || "'Rozha One', 'Noto Serif Devanagari', serif",
      fontSize: options.fontSize || 32,
      fill: options.fill || '#000000', // Darkest black default font color
      textAlign: options.textAlign || 'center',
      width: defaultWidth,
      splitByGrapheme: false, // Never split Hindi Unicode grapheme clusters
      charSpacing: options.charSpacing || 0,
      lineHeight: options.lineHeight || 1.2,
      cursorWidth: 3.5, // Bold cursor
      cursorColor: '#000000', // Dark black blinking cursor
      selectionColor: 'rgba(0, 0, 0, 0.25)',
      cursorDuration: 500,
      ...options
    });

    applyCustomControls(textbox);
    (textbox as any).name = options.name || text.slice(0, 16);
    canvas.add(textbox);
    canvas.setActiveObject(textbox);
    canvas.renderAll();
    saveState();
  }, [saveState]);

  /**
   * Add Shape (Rect, Circle, Triangle, Line)
   */
  const addShape = useCallback((type: 'rect' | 'circle' | 'triangle' | 'line', options: Partial<any> = {}) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const canvasW = canvas.width || 672;
    const canvasH = canvas.height || 940;
    const centerX = canvasW / 2;
    const centerY = canvasH / 2;
    let shape: FabricObject;

    switch (type) {
      case 'circle':
        shape = new Circle({
          radius: 60,
          fill: '#D4AF37',
          originX: 'center',
          originY: 'center',
          left: options.left ?? centerX,
          top: options.top ?? centerY,
          ...options
        });
        break;
      case 'triangle':
        shape = new Triangle({
          width: 100,
          height: 90,
          fill: '#8B0000',
          originX: 'center',
          originY: 'center',
          left: options.left ?? centerX,
          top: options.top ?? centerY,
          ...options
        });
        break;
      case 'line':
        shape = new Line([centerX - 100, centerY, centerX + 100, centerY], {
          stroke: '#D4AF37',
          strokeWidth: 3,
          originX: 'center',
          originY: 'center',
          ...options
        });
        break;
      case 'rect':
      default:
        shape = new Rect({
          width: 200,
          height: 120,
          fill: '#8B0000',
          stroke: '#D4AF37',
          strokeWidth: 2,
          rx: 8,
          ry: 8,
          originX: 'center',
          originY: 'center',
          left: options.left ?? centerX,
          top: options.top ?? centerY,
          ...options
        });
        break;
    }

    if (options.left == null) {
      canvas.centerObject(shape);
    }
    shape.setCoords();
    applyCustomControls(shape);
    (shape as any).name = options.name || `${type.charAt(0).toUpperCase() + type.slice(1)}`;
    canvas.add(shape);
    canvas.setActiveObject(shape);
    canvas.renderAll();
    saveState();
  }, [saveState]);

  /**
   * Add Image from URL or Base64 (Strictly centered on canvas, sized safely)
   */
  const addImage = useCallback((
    url: string,
    name: string = 'Uploaded Image',
    options?: { left?: number; top?: number; width?: number; height?: number; fitCanvas?: boolean }
  ) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    FabricImage.fromURL(url).then(img => {
      const canvasW = canvas.width || 672;
      const canvasH = canvas.height || 940;

      const naturalW = img.width || 100;
      const naturalH = img.height || 100;

      if (options?.fitCanvas) {
        // Fit completely as card cover
        const scale = Math.max(canvasW / naturalW, canvasH / naturalH);
        img.scale(scale);
        img.set({
          originX: 'center',
          originY: 'center',
          left: canvasW / 2,
          top: canvasH / 2
        });
      } else {
        // Fits comfortably within canvas margins so it never settles outside or off-center
        const maxAllowedW = Math.max(140, canvasW - 40);
        const maxAllowedH = Math.max(140, canvasH - 40);

        let scale = 1;
        if (naturalW > maxAllowedW || naturalH > maxAllowedH) {
          scale = Math.min(maxAllowedW / naturalW, maxAllowedH / naturalH);
        } else if (naturalW < 180 && naturalH < 180) {
          scale = Math.min(2, maxAllowedW / naturalW);
        }
        img.scale(scale);

        const scaledW = naturalW * (img.scaleX || 1);
        const scaledH = naturalH * (img.scaleY || 1);

        if (options?.left != null && options?.top != null) {
          const clampX = Math.max(scaledW / 2, Math.min(canvasW - scaledW / 2, options.left));
          const clampY = Math.max(scaledH / 2, Math.min(canvasH - scaledH / 2, options.top));
          img.set({
            originX: 'center',
            originY: 'center',
            left: clampX,
            top: clampY
          });
        } else {
          // Strictly centered on canvas sheet
          img.set({
            originX: 'center',
            originY: 'center',
            left: canvasW / 2,
            top: canvasH / 2
          });
          canvas.centerObject(img);
        }
      }

      img.setCoords();
      applyCustomControls(img);
      (img as any).name = name;

      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.renderAll();
      saveState();
    }).catch(err => {
      console.error('Failed to load image:', err);
    });
  }, [saveState]);

  /**
   * Add SVG element or vector decoration (Strictly centered on canvas)
   */
  const addSvg = useCallback((
    svgString: string,
    name: string = 'Vector Element',
    fill?: string,
    options?: { left?: number; top?: number }
  ) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    loadSVGFromString(svgString).then(result => {
      const { objects, options: svgOptions } = result;
      if (!objects || objects.length === 0) return;

      const group = util.groupSVGElements(objects as FabricObject[], svgOptions);
      const canvasW = canvas.width || 672;
      const canvasH = canvas.height || 940;

      const targetSize = Math.min(220, Math.min(canvasW, canvasH) * 0.35);
      if (group.width && group.height) {
        const scale = targetSize / Math.max(group.width, group.height);
        group.scale(scale);
      }

      if (options?.left != null && options?.top != null) {
        group.set({
          originX: 'center',
          originY: 'center',
          left: options.left,
          top: options.top
        });
      } else {
        group.set({
          originX: 'center',
          originY: 'center',
          left: canvasW / 2,
          top: canvasH / 2
        });
        canvas.centerObject(group);
      }

      group.setCoords();

      if (fill && (group as any).forEachObject) {
        (group as any).forEachObject((obj: any) => {
          if (obj.fill && obj.fill !== 'none') {
            obj.set({ fill });
          }
        });
      }

      applyCustomControls(group);
      (group as any).name = name;
      canvas.add(group);
      canvas.setActiveObject(group);
      canvas.renderAll();
      saveState();
    }).catch(err => {
      console.error('Failed to load SVG:', err);
    });
  }, [saveState]);

  /**
   * Set Canvas Background
   */
  const setBackground = useCallback((colorOrGradient: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    canvas.backgroundColor = colorOrGradient;
    canvas.renderAll();
    saveState();
  }, [saveState]);

  /**
   * Update properties on active object
   */
  const updateActiveObject = useCallback((properties: Record<string, any>) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const active = canvas.getActiveObject();
    if (!active) return;

    active.set(properties);
    if ((active as any).initDimensions) {
      (active as any).initDimensions();
    }
    active.setCoords();
    canvas.requestRenderAll();
    saveState();
  }, [saveState]);

  /**
   * Apply CorelDraw Fill Color (Left click on bottom palette)
   */
  const applyFillColor = useCallback((color: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const active = canvas.getActiveObject();
    if (active) {
      active.set({ fill: color });
      active.setCoords();
      canvas.requestRenderAll();
      saveState();
    } else {
      const objects = canvas.getObjects();
      const bgObj = objects.find((o: any) =>
        o.id?.includes('bg') ||
        o.name?.toLowerCase().includes('paper') ||
        o.name?.toLowerCase().includes('background')
      );
      if (bgObj) {
        bgObj.set({ fill: color });
        canvas.requestRenderAll();
        saveState();
      } else {
        canvas.backgroundColor = color;
        canvas.requestRenderAll();
        saveState();
      }
    }
  }, [saveState]);

  /**
   * Apply CorelDraw Outline / Stroke Color (Right click on bottom palette)
   */
  const applyStrokeColor = useCallback((color: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const active = canvas.getActiveObject();
    if (active) {
      const currentWidth = active.strokeWidth || 0;
      active.set({
        stroke: color === 'transparent' ? null : color,
        strokeWidth: color === 'transparent' ? 0 : Math.max(1.5, currentWidth)
      });
      active.setCoords();
      canvas.requestRenderAll();
      saveState();
    }
  }, [saveState]);

  /**
   * Alignment tools: left, center, right, top, middle, bottom
   */
  const alignActiveObject = useCallback((alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const active = canvas.getActiveObject();
    if (!active) return;

    const objWidth = (active.width || 0) * (active.scaleX || 1);
    const objHeight = (active.height || 0) * (active.scaleY || 1);
    const canvasW = canvas.width || 672;
    const canvasH = canvas.height || 940;

    switch (alignment) {
      case 'left':
        active.set({ left: 30 });
        break;
      case 'center':
        active.set({ left: (canvasW - objWidth) / 2 });
        break;
      case 'right':
        active.set({ left: canvasW - objWidth - 30 });
        break;
      case 'top':
        active.set({ top: 30 });
        break;
      case 'middle':
        active.set({ top: (canvasH - objHeight) / 2 });
        break;
      case 'bottom':
        active.set({ top: canvasH - objHeight - 30 });
        break;
    }

    active.setCoords();
    canvas.renderAll();
    saveState();
  }, [saveState]);

  /**
   * Duplicate active object
   */
  const duplicateActiveObject = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const active = canvas.getActiveObject();
    if (!active) return;

    const cloned = await active.clone();
    cloned.set({
      left: (active.left || 0) + 20,
      top: (active.top || 0) + 20,
      evented: true
    });
    applyCustomControls(cloned);
    (cloned as any).name = `${(active as any).name || 'Object'} (Copy)`;

    canvas.add(cloned);
    canvas.setActiveObject(cloned);
    canvas.renderAll();
    saveState();
  }, [saveState]);

  /**
   * Delete active object
   */
  const deleteActiveObject = useCallback((targetObj?: any) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    if (targetObj) {
      canvas.remove(targetObj);
      canvas.discardActiveObject();
      canvas.renderAll();
      saveState();
      return;
    }

    const activeObjects = canvas.getActiveObjects();
    if (activeObjects.length === 0) return;

    activeObjects.forEach(obj => {
      const isBg = (obj as any).id?.includes('bg') || (obj as any).name?.toLowerCase().includes('paper');
      if (!isBg) {
        canvas.remove(obj);
      }
    });
    canvas.discardActiveObject();
    canvas.renderAll();
    saveState();
  }, [saveState]);

  /**
   * Lock / Unlock active object
   */
  const lockUnlockActiveObject = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const active = canvas.getActiveObject();
    if (!active) return;

    const isLocked = Boolean(active.lockMovementX);
    active.set({
      lockMovementX: !isLocked,
      lockMovementY: !isLocked,
      lockRotation: !isLocked,
      lockScalingX: !isLocked,
      lockScalingY: !isLocked
    });

    canvas.renderAll();
    refreshLayers(canvas);
  }, [refreshLayers]);

  /**
   * Flip active object (horizontal / vertical)
   */
  const flipActiveObject = useCallback((direction: 'horizontal' | 'vertical') => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const active = canvas.getActiveObject();
    if (!active) return;

    if (direction === 'horizontal') {
      active.set({ flipX: !active.flipX });
    } else {
      active.set({ flipY: !active.flipY });
    }

    canvas.renderAll();
    saveState();
  }, [saveState]);

  /**
   * Layer re-ordering: bringToFront, bringForward, sendBackward, sendToBack
   */
  const changeLayerOrder = useCallback((action: 'front' | 'forward' | 'backward' | 'back') => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const active = canvas.getActiveObject();
    if (!active) return;

    switch (action) {
      case 'front':
        canvas.bringObjectToFront(active);
        break;
      case 'forward':
        canvas.bringObjectForward(active);
        break;
      case 'backward':
        canvas.sendObjectBackwards(active);
        break;
      case 'back':
        canvas.sendObjectToBack(active);
        break;
    }

    canvas.renderAll();
    saveState();
  }, [saveState]);

  /**
   * Group / Ungroup selected objects
   */
  const toggleGroup = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const active = canvas.getActiveObject();
    if (!active) return;

    if (active.type === 'activeSelection') {
      const group = (active as any).toGroup();
      canvas.setActiveObject(group);
      canvas.renderAll();
      saveState();
    } else if (active.type === 'group') {
      (active as any).toActiveSelection();
      canvas.renderAll();
      saveState();
    }
  }, [saveState]);

  /**
   * Zoom controls
   * CSS transform: scale(zoom) in CanvasArea.tsx handles display scaling smoothly.
   * Fabric canvas stays at crisp 1:1 internal coordinates with identity transform.
   */
  const setZoom = useCallback((zoomLevel: number) => {
    const clamped = Math.max(0.2, Math.min(zoomLevel, 3));
    setEditorState(prev => ({ ...prev, zoom: clamped }));
  }, []);

  /**
   * Load whole canvas from structured JSON (templates, saved designs)
   * With font loading check and textbox width preservation
   */
  const loadCanvasJson = useCallback(async (json: any) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    isUndoRedoRef.current = true;
    try {
      // 1. Ensure all wedding fonts are preloaded into browser
      await fontManager.preloadFonts();

      // Reset Fabric viewport transform and zoom to 1:1 identity
      canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
      canvas.setZoom(1);

      // If json has explicit dimensions, ensure canvas dimensions match them
      const targetW = json.width || canvas.width || 672;
      const targetH = json.height || canvas.height || 940;
      canvas.setDimensions({ width: targetW, height: targetH });

      // Crucial: normalize JSON objects so any object without explicit originX/originY
      // defaults to standard graphics top-left origin ('left', 'top').
      // In Fabric v7, omitting originX/originY causes Fabric to default to 'center',
      // which shifts all template matter half off-canvas to the left and top!
      const normalizedJson = {
        ...json,
        objects: (json.objects || []).map((o: any) => ({
          originX: 'left',
          originY: 'top',
          ...o
        }))
      };

      // 2. Load JSON into canvas
      await canvas.loadFromJSON(normalizedJson);

      // Ensure viewport transform is strictly reset after loadFromJSON
      canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
      canvas.setZoom(1);
      canvas.setDimensions({ width: targetW, height: targetH });

      // 3. Inspect every object to ensure correct bounding box and that matter stays strictly on canvas
      const canvasW = canvas.width || targetW;
      const canvasH = canvas.height || targetH;
      const objects = canvas.getObjects();

      // Find background object if any
      const bgObj = objects.find((o: any) =>
        o.id?.includes('bg') ||
        o.name?.toLowerCase().includes('paper') ||
        o.name?.toLowerCase().includes('background')
      );

      // Original design dimensions from JSON or background rect
      const origW = json.width || (bgObj ? bgObj.width : canvasW);
      const origH = json.height || (bgObj ? bgObj.height : canvasH);

      // If canvas has extra space compared to template design, center the content
      const offsetX = Math.round((canvasW - origW) / 2);
      const offsetY = Math.round((canvasH - origH) / 2);

      objects.forEach((obj: any) => {
        applyCustomControls(obj);

        const isBg = obj === bgObj ||
                     obj.id?.includes('bg') ||
                     obj.name?.toLowerCase().includes('paper') ||
                     obj.name?.toLowerCase().includes('background');

        if (isBg) {
          obj.set({
            originX: 'left',
            originY: 'top',
            left: 0,
            top: 0,
            width: canvasW,
            height: canvasH,
            scaleX: 1,
            scaleY: 1,
            selectable: false,
            evented: false
          });
        } else {
          // If the object's origin was not explicitly set to something else, lock to left/top
          if (!obj.originX || obj.originX === 'center') {
            obj.set({ originX: 'left', originY: 'top' });
          }
          if (offsetX !== 0 || offsetY !== 0) {
            obj.set({
              left: (obj.left || 0) + offsetX,
              top: (obj.top || 0) + offsetY
            });
          }
        }

        if (obj.type === 'textbox') {
          obj.set({
            splitByGrapheme: false,
            cursorWidth: 3.5,
            cursorColor: getContrastCursorColor(obj.fill, '#ffffff'),
            selectionColor: 'rgba(212, 175, 55, 0.4)',
            cursorDuration: 500
          });

          if (obj.initDimensions) {
            obj.initDimensions();
          }
        }

        obj.setCoords();
      });

      canvas.renderAll();
      refreshLayers(canvas);

      // Secondary sync when web fonts finish asynchronously
      if (typeof document !== 'undefined' && document.fonts) {
        document.fonts.ready.then(() => {
          if (fabricRef.current) {
            fabricRef.current.getObjects().forEach((obj: any) => {
              if (obj.type === 'textbox' && obj.initDimensions) {
                obj.initDimensions();
                obj.setCoords();
              }
            });
            fabricRef.current.renderAll();
          }
        });
      }

      historyRef.current = [JSON.stringify(canvas.toJSON())];
      historyIndexRef.current = 0;
      setEditorState(prev => ({
        ...prev,
        canUndo: false,
        canRedo: false,
        activeObject: null,
        selectedType: 'none'
      }));
    } finally {
      isUndoRedoRef.current = false;
    }
  }, [refreshLayers]);

  /**
   * Get current serialized canvas JSON
   */
  const getCanvasJson = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return null;
    return canvas.toJSON();
  }, []);

  /**
   * Resize Canvas dimensions
   */
  const setDimensions = useCallback((width: number, height: number) => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    canvas.setDimensions({ width, height });
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    canvas.setZoom(1);
    canvas.renderAll();
  }, []);

  /**
   * Setup global keyboard shortcuts
   */
  useEffect(() => {
    const handleKeyDown = async (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA'].includes(target.tagName) || target.isContentEditable) {
        return;
      }

      const canvas = fabricRef.current;
      if (!canvas) return;

      // Undo: Ctrl+Z
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }

      // Redo: Ctrl+Y or Ctrl+Shift+Z
      if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        redo();
        return;
      }

      // Copy: Ctrl+C
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        const active = canvas.getActiveObject();
        if (active) {
          e.preventDefault();
          clipboardRef.current = await active.clone();
        }
        return;
      }

      // Paste: Ctrl+V
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
        if (clipboardRef.current) {
          e.preventDefault();
          const cloned = await clipboardRef.current.clone();
          cloned.set({
            left: (cloned.left || 0) + 20,
            top: (cloned.top || 0) + 20,
            evented: true
          });
          applyCustomControls(cloned);
          canvas.add(cloned);
          canvas.setActiveObject(cloned);
          canvas.renderAll();
          saveState();
        }
        return;
      }

      // Delete: Delete or Backspace
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const active = canvas.getActiveObject();
        if (active && (active as any).isEditing) {
          return;
        }
        if (active) {
          e.preventDefault();
          deleteActiveObject();
          return;
        }
      }

      // Arrow keys navigation
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        const active = canvas.getActiveObject();
        if (active && !(active as any).isEditing) {
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          if (e.key === 'ArrowUp') active.set({ top: (active.top || 0) - step });
          if (e.key === 'ArrowDown') active.set({ top: (active.top || 0) + step });
          if (e.key === 'ArrowLeft') active.set({ left: (active.left || 0) - step });
          if (e.key === 'ArrowRight') active.set({ left: (active.left || 0) + step });
          active.setCoords();
          canvas.renderAll();
          saveState();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, saveState, deleteActiveObject]);

  const copyActiveObject = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (active) {
      clipboardRef.current = await active.clone();
    }
  }, []);

  const pasteObject = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas || !clipboardRef.current) return;
    const cloned = await clipboardRef.current.clone();
    cloned.set({
      left: (cloned.left || 0) + 20,
      top: (cloned.top || 0) + 20,
      evented: true
    });
    applyCustomControls(cloned);
    canvas.add(cloned);
    canvas.setActiveObject(cloned);
    canvas.renderAll();
    saveState();
  }, [saveState]);

  const cutActiveObject = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (active) {
      clipboardRef.current = await active.clone();
      deleteActiveObject();
    }
  }, [deleteActiveObject]);

  const selectAllObjects = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const selectableObjects = canvas.getObjects().filter((obj: any) => {
      const isBg = obj.id?.includes('bg') || obj.name?.toLowerCase().includes('paper') || obj.name?.toLowerCase().includes('background');
      return !isBg && obj.selectable !== false;
    });
    if (selectableObjects.length > 0) {
      canvas.discardActiveObject();
      const sel = new ActiveSelection(selectableObjects, { canvas });
      canvas.setActiveObject(sel);
      canvas.requestRenderAll();
    }
  }, []);

  return {
    canvasRef,
    fabric: fabricRef,
    editorState,
    initCanvas,
    undo,
    redo,
    addText,
    addShape,
    addImage,
    addSvg,
    setBackground,
    updateActiveObject,
    alignActiveObject,
    duplicateActiveObject,
    deleteActiveObject,
    lockUnlockActiveObject,
    flipActiveObject,
    changeLayerOrder,
    toggleGroup,
    copyActiveObject,
    pasteObject,
    cutActiveObject,
    selectAllObjects,
    setZoom,
    loadCanvasJson,
    getCanvasJson,
    setDimensions,
    refreshLayers,
    applyFillColor,
    applyStrokeColor
  };
}

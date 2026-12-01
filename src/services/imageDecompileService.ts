import * as pdfjsLib from 'pdfjs-dist';
import { aiService, type CardExtractionResult } from './aiService';

// Set up PDF.js worker
if (typeof window !== 'undefined') {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '4.0.379'}/pdf.worker.min.mjs`;
  } catch (err) {
    console.warn('PDF.js worker initialization warning:', err);
  }
}

export interface DecompileOptions {
  onProgress?: (percent: number, status: string) => void;
}

export class ImageDecompileService {
  /**
   * Convert any PDF page to high-resolution JPEG Data URL
   */
  async renderPdfToImage(arrayBuffer: ArrayBuffer, pageNumber = 1): Promise<string> {
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdfDoc = await loadingTask.promise;
    const page = await pdfDoc.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2.5 }); // High DPI for crisp text extraction

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not initialize canvas context for PDF rendering');

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    // White background
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);

    const renderContext = {
      canvasContext: context,
      viewport: viewport
    };

    await (page.render(renderContext as any).promise);
    return canvas.toDataURL('image/jpeg', 0.95);
  }

  /**
   * Decompile any File (JPEG, PNG, WEBP, PDF) into 100% separate editable layers
   */
  async decompileFile(file: File, options?: DecompileOptions): Promise<CardExtractionResult> {
    const fileName = file.name.toLowerCase();
    const isPdf = file.type === 'application/pdf' || fileName.endsWith('.pdf');

    options?.onProgress?.(10, `Reading file: ${file.name}...`);

    let highResDataUrl = '';

    if (isPdf) {
      options?.onProgress?.(25, 'Rendering PDF pages into high-resolution layout...');
      const buffer = await file.arrayBuffer();
      highResDataUrl = await this.renderPdfToImage(buffer, 1);
    } else {
      options?.onProgress?.(25, 'Loading image data...');
      highResDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    options?.onProgress?.(50, 'Analyzing design layout, typography & motifs...');
    const result = await aiService.decompileCardWithAI(highResDataUrl, options?.onProgress);

    const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
    result.title = `${cleanTitle} (Editable Layers)`;

    return result;
  }

  /**
   * Decompile an existing Image Data URL or Object into editable layers
   */
  async decompileDataUrl(dataUrl: string, title = 'Card Design', options?: DecompileOptions): Promise<CardExtractionResult> {
    options?.onProgress?.(30, 'Decompiling image into individual editable layers...');
    const result = await aiService.decompileCardWithAI(dataUrl, options?.onProgress);
    result.title = `${title} (Editable Layers)`;
    return result;
  }
}

export const imageDecompileService = new ImageDecompileService();

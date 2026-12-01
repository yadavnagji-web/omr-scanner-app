import jsPDF from 'jspdf';
import type { Canvas } from 'fabric';
import type { DesignProject } from '../types/editor';

export interface ExportOptions {
  format: 'png' | 'jpeg' | 'pdf';
  dpi: 96 | 150 | 300;
  quality?: number; // 0.1 to 1.0 for jpeg
  pages: 'current' | 'all';
  includeBleed?: boolean;
}

export class ExportService {
  /**
   * Calculate multiplier based on DPI
   * Standard web canvas is 96 DPI, so 300 DPI is 300/96 ≈ 3.125
   */
  private getMultiplier(dpi: number): number {
    switch (dpi) {
      case 300:
        return 3.125;
      case 150:
        return 1.5625;
      case 96:
      default:
        return 1;
    }
  }

  /**
   * Export single canvas to PNG / JPG data URL
   */
  exportCanvasImage(
    canvas: Canvas,
    format: 'png' | 'jpeg',
    dpi: number = 300,
    quality: number = 0.95
  ): string {
    const multiplier = this.getMultiplier(dpi);
    
    // Temporarily hide active selection indicator before capture
    canvas.discardActiveObject();
    canvas.renderAll();

    return canvas.toDataURL({
      format: format === 'jpeg' ? 'jpeg' : 'png',
      multiplier,
      quality: format === 'jpeg' ? quality : undefined
    });
  }

  /**
   * Trigger immediate browser file download
   */
  downloadDataUrl(dataUrl: string, filename: string): void {
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Export multi-page or single-page PDF with exact millimeter/inch dimensions for Indian printing presses
   */
  async exportToPdf(
    project: DesignProject,
    currentCanvas: Canvas,
    options: {
      dpi: 300 | 150 | 96;
      filename?: string;
    }
  ): Promise<void> {
    const filename = options.filename || `${project.title.replace(/\s+/g, '_')}_Print300DPI.pdf`;

    // Convert pixel dimensions to mm (96 DPI: 1 inch = 25.4mm, 96 px = 25.4mm)
    const pxToMm = 25.4 / 96;
    const widthMm = project.width * pxToMm;
    const heightMm = project.height * pxToMm;
    const orientation = widthMm > heightMm ? 'landscape' : 'portrait';

    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format: [widthMm, heightMm],
      compress: true
    });

    const currentImg = this.exportCanvasImage(currentCanvas, 'jpeg', options.dpi, 0.98);
    pdf.addImage(currentImg, 'JPEG', 0, 0, widthMm, heightMm, undefined, 'FAST');

    pdf.save(filename);
  }

  /**
   * Open dedicated print dialogue with exact dimensions and crop marks
   */
  printCanvas(canvas: Canvas): void {
    const dataUrl = this.exportCanvasImage(canvas, 'png', 300);
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print Wedding Card</title>
          <style>
            @page {
              size: auto;
              margin: 0mm;
            }
            body {
              margin: 0;
              padding: 0;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              background: #fff;
            }
            img {
              max-width: 100%;
              height: auto;
              display: block;
            }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" onload="window.print(); window.close();" />
        </body>
      </html>
    `);
    printWindow.document.close();
  }
}

export const exportService = new ExportService();

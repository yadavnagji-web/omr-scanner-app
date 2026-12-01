import Tesseract from 'tesseract.js';

export interface ExtractedBlock {
  id: string;
  text: string;
  category: 'header' | 'names' | 'body' | 'date' | 'venue' | 'rsvp';
  fontSize: number;
  bbox?: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  };
  confidence?: number;
}

export type OcrProgressCallback = (percent: number, status: string) => void;

function categorizeText(text: string): 'header' | 'names' | 'body' | 'date' | 'venue' | 'rsvp' {
  const t = text.trim();
  if (/गणेश|जोहार|प्रकृति|भील|आदिवासी|विवाह|परिणय|मंगल|ॐ|श्री|शुभ|महोत्सव|कार्यारम्भ|शुभकामनाएं/i.test(t)) {
    return 'header';
  }
  if (/आयुष्मान|आयु\.|सौ\.|सुपुत्र|सुपुत्री|आत्मज|आत्मजा|चि\.|कु\.|संग|वधू|वर|दुल्हा|दुल्हन|सगाई/i.test(t)) {
    return 'names';
  }
  if (/दिनांक|वार|रविवार|सोमवार|मंगलवार|बुधवार|गुरुवार|शुक्रवार|शनिवार|तारीख|मुहूर्त|बजे|हल्दी|मायरा|मंडप|प्रीतिभोज|पाणिग्रहण|बारात|विदाई|लग्न|भात/i.test(t)) {
    return 'date';
  }
  if (/स्थल|होटल|पैलेस|भवन|निवास|गार्डन|वाटिका|ग्राम|तहसील|जिला|रोड|मार्ग|सभागृह/i.test(t)) {
    return 'venue';
  }
  if (/दर्शनाभिलाषी|विनीत|स्वागतोत्सुक|प्रेषक|परिवार|सपरिवार|निवेदक|आकांक्षी|सस्नेह/i.test(t)) {
    return 'rsvp';
  }
  return 'body';
}

class OcrService {
  /**
   * Process wedding card image to extract editable text blocks using real client-side Tesseract.js OCR
   * Supports Hindi (Devanagari) + English scripts
   */
  async extractWeddingCardText(
    fileOrBase64: File | Blob | string,
    onProgress?: OcrProgressCallback
  ): Promise<ExtractedBlock[]> {
    try {
      if (onProgress) onProgress(5, 'OCR Engine Initializing (हिंदी + English)...');

      // Attempt recognition with Hindi and English
      let result: any = null;
      try {
        result = await Tesseract.recognize(fileOrBase64, 'hin+eng', {
          logger: (m: any) => {
            if (m.status === 'recognizing text' && onProgress) {
              const pct = Math.round((m.progress || 0) * 100);
              onProgress(Math.min(95, Math.max(10, pct)), `Scanning card text: ${pct}%`);
            } else if (onProgress && m.status) {
              onProgress(15, `${m.status}...`);
            }
          }
        });
      } catch (hinErr) {
        console.warn('Hindi OCR failed or unavailable, falling back to English OCR:', hinErr);
        if (onProgress) onProgress(30, 'Retrying with English OCR...');
        result = await Tesseract.recognize(fileOrBase64, 'eng', {
          logger: (m: any) => {
            if (m.status === 'recognizing text' && onProgress) {
              onProgress(Math.round((m.progress || 0) * 100), 'Scanning card text (ENG)...');
            }
          }
        });
      }

      if (onProgress) onProgress(100, 'OCR Processing Complete!');

      const extractedBlocks: ExtractedBlock[] = [];
      const lines = result?.data?.lines || [];

      if (lines.length > 0) {
        lines.forEach((line: any, idx: number) => {
          const cleanText = (line.text || '').trim();
          // Filter out noise or single junk characters
          if (cleanText.length >= 2) {
            const bbox = line.bbox || { x0: 0, y0: 0, x1: 0, y1: 0 };
            const height = bbox.y1 - bbox.y0;
            // Scale font size based on bbox height
            const fontSize = Math.max(16, Math.min(38, Math.round(height * 0.75))) || 20;

            extractedBlocks.push({
              id: `ocr-line-${Date.now()}-${idx}`,
              text: cleanText,
              category: categorizeText(cleanText),
              fontSize,
              bbox,
              confidence: line.confidence
            });
          }
        });
      }

      // If lines array was empty but data.text exists, split into lines
      if (extractedBlocks.length === 0 && result?.data?.text) {
        const textLines = result.data.text.split('\n');
        textLines.forEach((t: string, idx: number) => {
          const clean = t.trim();
          if (clean.length >= 2) {
            extractedBlocks.push({
              id: `ocr-split-${Date.now()}-${idx}`,
              text: clean,
              category: categorizeText(clean),
              fontSize: 22
            });
          }
        });
      }

      // If image had text that Tesseract recognized, return it
      if (extractedBlocks.length > 0) {
        return extractedBlocks;
      }
    } catch (err) {
      console.error('Tesseract OCR error:', err);
    }

    // Default Press structure if image is completely unreadable (e.g. blank canvas or low quality)
    return [
      {
        id: 'ocr-fallback-1',
        text: '॥ श्री गणेशाय नमः ॥',
        category: 'header',
        fontSize: 24
      },
      {
        id: 'ocr-fallback-2',
        text: 'शुभ विवाह',
        category: 'header',
        fontSize: 36
      },
      {
        id: 'ocr-fallback-3',
        text: 'आयुष्मान वर संग सौ. वधू',
        category: 'names',
        fontSize: 32
      },
      {
        id: 'ocr-fallback-4',
        text: 'मांगलिक स्थल: निज निवास / मैरिज गार्डन',
        category: 'venue',
        fontSize: 18
      }
    ];
  }
}

export const ocrService = new OcrService();

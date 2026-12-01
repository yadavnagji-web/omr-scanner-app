import { db } from '../db';
import { SYSTEM_FONTS } from '../data/sampleFonts';
import type { FontCategory, FontItem } from '../types/font';

class FontManager {
  private registeredFamilies: Set<string> = new Set();

  /**
   * Dynamically loads and registers a font into the browser via FontFace API
   */
  async registerFontFace(fontFamily: string, fontSource: ArrayBuffer | string): Promise<boolean> {
    try {
      if (this.registeredFamilies.has(fontFamily)) {
        return true;
      }
      const font = new FontFace(fontFamily, fontSource);
      const loadedFont = await font.load();
      document.fonts.add(loadedFont);
      this.registeredFamilies.add(fontFamily);
      return true;
    } catch (error) {
      console.error(`Failed to register font: ${fontFamily}`, error);
      return false;
    }
  }

  /**
   * Preloads all critical wedding fonts into the browser cache
   */
  async preloadFonts(): Promise<void> {
    const fontsToLoad = [
      '16px "Rozha One"',
      '16px "Yatra One"',
      '16px "Tiro Devanagari Hindi"',
      '16px "Noto Serif Devanagari"',
      '16px "Noto Serif Gujarati"',
      '16px "Mukta"',
      '16px "Cinzel Decorative"',
      '16px "Great Vibes"',
      '16px "Playfair Display"',
      '16px "Poppins"',
      '16px "Alex Brush"',
      '16px "Pinyon Script"',
      '16px "Marcellus"'
    ];

    if (typeof document !== 'undefined' && document.fonts) {
      try {
        await Promise.allSettled(fontsToLoad.map(f => document.fonts.load(f)));
        await document.fonts.ready;
      } catch (e) {
        console.warn('Font preload warning:', e);
      }
    }
  }

  /**
   * Dynamically loads any Google Font by name into the document and saves it
   */
  async addGoogleFont(fontName: string): Promise<FontItem | null> {
    const cleanName = fontName.trim();
    if (!cleanName) return null;

    const linkId = `google-font-${cleanName.replace(/\s+/g, '-').toLowerCase()}`;
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(cleanName)}:wght@400;600;700;800&display=swap`;
      document.head.appendChild(link);
    }

    // Wait briefly for font stylesheet to be processed
    await new Promise(r => setTimeout(r, 400));

    const fontItem: FontItem = {
      id: `gfont-${Date.now()}-${cleanName.toLowerCase().replace(/\s+/g, '-')}`,
      name: cleanName,
      fontFamily: `"${cleanName}", sans-serif`,
      category: 'Google Fonts',
      format: 'woff2',
      isCustomUpload: true,
      active: true,
      previewText: cleanName,
      createdAt: Date.now()
    };

    await db.customFonts.put(fontItem);
    return fontItem;
  }

  /**
   * Initializes all custom fonts saved in IndexedDB
   */
  async initCustomFonts(): Promise<void> {
    try {
      const storedFonts = await db.customFonts.toArray();
      for (const fontItem of storedFonts) {
        if (fontItem.active && fontItem.fileBlob) {
          const buffer = await fontItem.fileBlob.arrayBuffer();
          await this.registerFontFace(fontItem.fontFamily, buffer);
        }
      }
    } catch (err) {
      console.warn('Error loading custom fonts from DB:', err);
    }
  }

  /**
   * Retrieves all available fonts (system + user custom uploads)
   */
  async getAllFonts(categoryFilter?: string, searchQuery?: string): Promise<FontItem[]> {
    let custom = await db.customFonts.toArray();
    let all = [...SYSTEM_FONTS, ...custom];

    if (categoryFilter && categoryFilter !== 'All') {
      if (categoryFilter === 'My Uploaded Fonts') {
        all = all.filter(f => f.isCustomUpload);
      } else {
        all = all.filter(f => f.category === categoryFilter);
      }
    }

    if (searchQuery && searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      all = all.filter(f => f.name.toLowerCase().includes(q) || f.fontFamily.toLowerCase().includes(q));
    }

    return all;
  }

  /**
   * Uploads and registers a new custom font (.ttf, .otf, .woff, .woff2)
   */
  async uploadFont(
    file: File,
    name: string,
    category: FontCategory,
    previewText?: string
  ): Promise<FontItem> {
    const ext = file.name.split('.').pop()?.toLowerCase() as 'ttf' | 'otf' | 'woff' | 'woff2';
    const cleanName = name.trim() || file.name.replace(/\.[^/.]+$/, '');
    const fontFamily = `Custom_${cleanName.replace(/\s+/g, '_')}_${Date.now()}`;

    const buffer = await file.arrayBuffer();
    await this.registerFontFace(fontFamily, buffer);

    const fontItem: FontItem = {
      id: `font-custom-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      name: cleanName,
      fontFamily,
      category,
      format: ext,
      isCustomUpload: true,
      active: true,
      previewText: previewText || cleanName,
      fileBlob: file,
      createdAt: Date.now()
    };

    await db.customFonts.put(fontItem);
    return fontItem;
  }

  /**
   * Toggle font active status
   */
  async toggleActive(id: string): Promise<void> {
    const font = await db.customFonts.get(id);
    if (font) {
      await db.customFonts.update(id, { active: !font.active });
    }
  }

  /**
   * Delete custom font
   */
  async deleteFont(id: string): Promise<void> {
    await db.customFonts.delete(id);
  }
}

export const fontManager = new FontManager();

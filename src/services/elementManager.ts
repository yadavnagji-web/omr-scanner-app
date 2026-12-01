import { db } from '../db';
import { ALL_INITIAL_ELEMENTS } from '../data/sampleElements';
import type { ElementCategory, ElementItem } from '../types/element';

class ElementManager {
  /**
   * Retrieves elements matching category filter and search keyword
   */
  async getElements(options?: {
    category?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ elements: ElementItem[]; total: number }> {
    const custom = await db.customElements.toArray();
    let all = [...ALL_INITIAL_ELEMENTS, ...custom];

    // Filter active only
    all = all.filter(el => el.active);

    // Category filter
    if (options?.category && options.category !== 'All') {
      all = all.filter(el => el.category === options.category);
    }

    // Search filter
    if (options?.search && options.search.trim() !== '') {
      const q = options.search.toLowerCase().trim();
      all = all.filter(el =>
        el.name.toLowerCase().includes(q) ||
        el.tags.some(t => t.toLowerCase().includes(q)) ||
        el.category.toLowerCase().includes(q)
      );
    }

    const total = all.length;
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 40;
    const start = (page - 1) * pageSize;
    const elements = all.slice(start, start + pageSize);

    return { elements, total };
  }

  /**
   * Uploads an element (PNG, JPG, SVG, WEBP) from the Admin Element Manager
   */
  async uploadElement(
    file: File,
    name: string,
    category: ElementCategory,
    tags: string[]
  ): Promise<ElementItem> {
    const isSvg = file.type.includes('svg') || file.name.endsWith('.svg');
    const id = `el-custom-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;

    let svgContent: string | undefined = undefined;
    let url: string | undefined = undefined;

    if (isSvg) {
      svgContent = await file.text();
    } else {
      // Create Base64 data URL for image
      url = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    const newElement: ElementItem = {
      id,
      name: name.trim() || file.name.replace(/\.[^/.]+$/, ''),
      category,
      tags: tags.map(t => t.trim().toLowerCase()).filter(Boolean),
      type: isSvg ? 'svg' : 'png',
      svgContent,
      url,
      thumbnailUrl: url,
      isVector: isSvg,
      defaultFill: isSvg ? '#d4af37' : undefined,
      isCustomUpload: true,
      active: true,
      createdAt: Date.now()
    };

    await db.customElements.put(newElement);
    return newElement;
  }

  /**
   * Admin: toggle active state of element
   */
  async toggleActive(id: string): Promise<void> {
    const el = await db.customElements.get(id);
    if (el) {
      await db.customElements.update(id, { active: !el.active });
    }
  }

  /**
   * Admin: delete custom element
   */
  async deleteElement(id: string): Promise<void> {
    await db.customElements.delete(id);
  }
}

export const elementManager = new ElementManager();

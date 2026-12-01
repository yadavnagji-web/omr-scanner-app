import Dexie, { type Table } from 'dexie';
import type { DesignProject, ProofShare } from '../types/editor';
import type { ElementItem } from '../types/element';
import type { FontItem } from '../types/font';
import type { TemplateItem } from '../types/template';

export class WeddingDesignerDB extends Dexie {
  designs!: Table<DesignProject, string>;
  customFonts!: Table<FontItem, string>;
  customElements!: Table<ElementItem, string>;
  customTemplates!: Table<TemplateItem, string>;
  proofs!: Table<ProofShare, string>;

  constructor() {
    super('WeddingDesignerDB');
    this.version(1).stores({
      designs: 'id, title, updatedAt, createdAt',
      customFonts: 'id, name, fontFamily, category, active, isCustomUpload',
      customElements: 'id, name, category, active, isCustomUpload, type',
      customTemplates: 'id, title, category, active, isCustomUpload',
      proofs: 'id, designId, status, createdAt'
    });
  }
}

export const db = new WeddingDesignerDB();

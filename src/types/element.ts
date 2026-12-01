export type ElementCategory =
  | 'Ganesh'
  | 'Bride'
  | 'Groom'
  | 'Couple'
  | 'Doli'
  | 'Kalash'
  | 'Mangal Kalash'
  | 'Horse'
  | 'Elephant'
  | 'Peacock'
  | 'Flowers'
  | 'Floral'
  | 'Mandap'
  | 'Wedding'
  | 'Border'
  | 'Corner'
  | 'Om'
  | 'Swastik'
  | 'Rings'
  | 'Decorations'
  | 'Background'
  | 'Other';

export interface ElementItem {
  id: string;
  name: string;
  category: ElementCategory;
  tags: string[];
  type: 'svg' | 'png';
  svgContent?: string;
  url?: string;
  thumbnailUrl?: string;
  isVector: boolean;
  defaultFill?: string;
  isCustomUpload?: boolean;
  active: boolean;
  createdAt: number;
}

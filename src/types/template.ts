export type TemplateCategory =
  | 'Hindu Wedding'
  | 'Muslim Wedding'
  | 'Engagement'
  | 'Reception'
  | 'Tilak'
  | 'Haldi'
  | 'Mehndi'
  | 'Wedding Envelope'
  | 'Press Black & White'
  | 'Birthday'
  | 'Anniversary'
  | 'Mundan'
  | 'Invitation'
  | 'Religious'
  | 'Other';

export interface TemplatePage {
  id: string;
  name: string;
  canvasJson: any; // Full Fabric.js object tree with all editable layers
  thumbnail?: string;
}

export interface TemplateItem {
  id: string;
  title: string;
  category: TemplateCategory;
  thumbnail: string;
  width: number;
  height: number;
  pages: TemplatePage[];
  tags: string[];
  isCustomUpload?: boolean;
  active: boolean;
  createdAt: number;
}

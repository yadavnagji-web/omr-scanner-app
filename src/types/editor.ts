export interface CanvasSizePreset {
  id: string;
  name: string;
  category: 'Indian Wedding Cards' | 'Wedding Envelopes (लिफाफा)' | 'Standard Paper' | 'Custom';
  width: number; // in pixels at base 96 DPI or display scale
  height: number;
  widthInch: number;
  heightInch: number;
  widthMm: number;
  heightMm: number;
  description: string;
}

export const CANVAS_SIZE_PRESETS: CanvasSizePreset[] = [
  {
    id: 'paper-a4',
    name: 'A4 Standard Press Sheet (210 x 297 mm)',
    category: 'Standard Paper',
    width: 794,
    height: 1123,
    widthInch: 8.27,
    heightInch: 11.69,
    widthMm: 210,
    heightMm: 297,
    description: 'CorelDraw default standard A4 printing sheet'
  },
  {
    id: 'wedding-vertical-5x7',
    name: 'Standard Wedding Card (5 x 7 in)',
    category: 'Indian Wedding Cards',
    width: 672,
    height: 940,
    widthInch: 5,
    heightInch: 7,
    widthMm: 127,
    heightMm: 178,
    description: 'Most popular vertical invitation insert size for Indian weddings'
  },
  {
    id: 'card-double-spread-10x7',
    name: '2-Page Folding Press Card (10 x 7.5 in)',
    category: 'Indian Wedding Cards',
    width: 960,
    height: 720,
    widthInch: 10,
    heightInch: 7.5,
    widthMm: 254,
    heightMm: 190,
    description: 'Double-side offset press printing card (Jhala Rajputana style)'
  },
  {
    id: 'card-single-offset-5x8',
    name: 'Offset Card Sheet (5.5 x 8.5 in)',
    category: 'Indian Wedding Cards',
    width: 528,
    height: 816,
    widthInch: 5.5,
    heightInch: 8.5,
    widthMm: 140,
    heightMm: 216,
    description: 'Standard single leaf Indian offset wedding card'
  },
  {
    id: 'wedding-horizontal-7x5',
    name: 'Landscape Invitation (7 x 5 in)',
    category: 'Indian Wedding Cards',
    width: 940,
    height: 672,
    widthInch: 7,
    heightInch: 5,
    widthMm: 178,
    heightMm: 127,
    description: 'Perfect for horizontal Royal Shubh Vivah cards'
  },
  // --- Wedding Envelopes (शादी के लिफाफे) ---
  {
    id: 'envelope-vertical-shadi',
    name: 'Shadi Lifafa Vertical (शादी का लिफाफा 5.5 x 8.5 in)',
    category: 'Wedding Envelopes (लिफाफा)',
    width: 528,
    height: 816,
    widthInch: 5.5,
    heightInch: 8.5,
    widthMm: 140,
    heightMm: 216,
    description: 'Actual printing press vertical wedding envelope with recipient lines & sender info'
  },
  {
    id: 'envelope-standard-9x4',
    name: 'Standard Horizontal Lifafa (9 x 4.25 in)',
    category: 'Wedding Envelopes (लिफाफा)',
    width: 864,
    height: 408,
    widthInch: 9,
    heightInch: 4.25,
    widthMm: 228,
    heightMm: 108,
    description: 'Traditional horizontal mailing envelope with Shubh Vivah & Press footer'
  },
  {
    id: 'envelope-royal-9x5',
    name: 'Royal Card Lifafa (9.5 x 5 in)',
    category: 'Wedding Envelopes (लिफाफा)',
    width: 912,
    height: 480,
    widthInch: 9.5,
    heightInch: 5,
    widthMm: 241,
    heightMm: 127,
    description: 'Large luxury wedding invitation envelope'
  },
  {
    id: 'envelope-shagun-7x3',
    name: 'Shagun Lifafa (शगुन लिफाफा 7.5 x 3.5 in)',
    category: 'Wedding Envelopes (लिफाफा)',
    width: 720,
    height: 336,
    widthInch: 7.5,
    heightInch: 3.5,
    widthMm: 190,
    heightMm: 89,
    description: 'Traditional cash gift and blessings envelope'
  },
  {
    id: 'wedding-square-6x6',
    name: 'Royal Square Card (6 x 6 in)',
    category: 'Indian Wedding Cards',
    width: 800,
    height: 800,
    widthInch: 6,
    heightInch: 6,
    widthMm: 152,
    heightMm: 152,
    description: 'Modern luxury square card with ornate mandala'
  },
  {
    id: 'paper-a5',
    name: 'A5 Invitation Pamphlet (148 x 210 mm)',
    category: 'Standard Paper',
    width: 560,
    height: 794,
    widthInch: 5.83,
    heightInch: 8.27,
    widthMm: 148,
    heightMm: 210,
    description: 'Half-A4 wedding booklet / Patrika'
  }
];

export interface AISettings {
  provider: 'gemini' | 'openai' | 'groq' | 'claude' | 'openrouter' | 'custom';
  apiKey: string;
  modelName: string;
  baseUrl?: string;
  isFreeTier?: boolean;
}

export interface PageData {
  id: string;
  name: string;
  canvasJson?: any;
  thumbnail?: string;
  width?: number;
  height?: number;
}

export interface DesignProject {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  presetId: string;
  width: number;
  height: number;
  pages: PageData[];
  currentPageIndex: number;
  bleedMargin: number; // in pixels
  safeMargin: number;  // in pixels
  showBleed: boolean;
  showSafeMargin: boolean;
  showGrid: boolean;
  unit: 'inch' | 'mm' | 'px';
}

export type SidebarTab = 
  | 'templates' 
  | 'elements' 
  | 'text' 
  | 'photos' 
  | 'background' 
  | 'fonts' 
  | 'shapes' 
  | 'borders' 
  | 'my-designs'
  | 'proof';

export interface ProofComment {
  id: string;
  xPercent: number; // percentage of canvas width
  yPercent: number; // percentage of canvas height
  pageIndex: number;
  author: string;
  text: string;
  timestamp: number;
  status: 'pending' | 'resolved';
}

export interface ProofShare {
  id: string;
  designId: string;
  designTitle: string;
  createdAt: number;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  status: 'pending' | 'correction_required' | 'approved';
  comments: ProofComment[];
  lastFeedbackAt?: number;
}

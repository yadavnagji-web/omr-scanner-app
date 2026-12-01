export type FontCategory =
  | 'Hindi Fonts'
  | 'Hindi Raj Fonts'
  | 'Google Fonts'
  | 'English Fonts'
  | 'Gujarati Fonts'
  | 'Calligraphy Fonts'
  | 'Wedding Fonts'
  | 'Decorative Fonts'
  | 'My Uploaded Fonts';

export interface FontItem {
  id: string;
  name: string;
  fontFamily: string;
  category: FontCategory;
  url?: string;
  format?: 'ttf' | 'otf' | 'woff' | 'woff2';
  isCustomUpload: boolean;
  active: boolean;
  previewText?: string;
  fileBlob?: Blob;
  createdAt: number;
}

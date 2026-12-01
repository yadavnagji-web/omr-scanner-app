import type { FontItem } from '../types/font';

export const SYSTEM_FONTS: FontItem[] = [
  // Hindi & Sanskrit Fonts
  {
    id: 'font-rozha',
    name: 'Rozha One (शाही हिंदी)',
    fontFamily: "'Rozha One', serif",
    category: 'Hindi Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'शुभ विवाह',
    createdAt: Date.now()
  },
  {
    id: 'font-yatra',
    name: 'Yatra One (देवनागरी हेडिंग)',
    fontFamily: "'Yatra One', cursive",
    category: 'Hindi Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'श्री गणेशाय नमः',
    createdAt: Date.now()
  },
  {
    id: 'font-tiro-hindi',
    name: 'Tiro Devanagari (पारंपरिक हिंदी)',
    fontFamily: "'Tiro Devanagari Hindi', serif",
    category: 'Hindi Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'सप्रेम निमंत्रण',
    createdAt: Date.now()
  },
  {
    id: 'font-noto-devanagari',
    name: 'Noto Serif Devanagari',
    fontFamily: "'Noto Serif Devanagari', serif",
    category: 'Hindi Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'मांगलिक कार्यक्रम',
    createdAt: Date.now()
  },
  {
    id: 'font-mukta',
    name: 'Mukta Clean Hindi',
    fontFamily: "'Mukta', sans-serif",
    category: 'Hindi Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'विनीत एवं दर्शनाभिलाषी',
    createdAt: Date.now()
  },

  // Hindi Raj Fonts & CorelDraw Press Fonts
  {
    id: 'font-raj-01',
    name: 'Raj 01 Bold (राज 01 हेडिंग)',
    fontFamily: "'Rozha One', 'Yatra One', serif",
    category: 'Hindi Raj Fonts',
    isCustomUpload: false,
    active: true,
    previewText: '॥ श्री गणेशाय नमः ॥ शुभ विवाह',
    createdAt: Date.now()
  },
  {
    id: 'font-raj-02',
    name: 'Raj 02 Fancy (राज 02 वंदना)',
    fontFamily: "'Yatra One', 'Tiro Devanagari Hindi', cursive",
    category: 'Hindi Raj Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'मांगलिक परिणयोत्सव',
    createdAt: Date.now()
  },
  {
    id: 'font-raj-kruti',
    name: 'KrutiDev 010 (कृतिदेव 010 प्रेस स्टाइल)',
    fontFamily: "'Mukta', 'Noto Serif Devanagari', sans-serif",
    category: 'Hindi Raj Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'प्रतिष्ठान एवं आमंत्रण',
    createdAt: Date.now()
  },
  {
    id: 'font-raj-chanakya',
    name: 'Chanakya Hindi (चाणक्य क्लासिक प्रेस)',
    fontFamily: "'Tiro Devanagari Hindi', serif",
    category: 'Hindi Raj Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'विनीत समस्त परिवार',
    createdAt: Date.now()
  },
  {
    id: 'font-kalam',
    name: 'Kalam (कलम हस्तलेखन सुलेख)',
    fontFamily: "'Kalam', 'Yatra One', cursive",
    category: 'Hindi Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'स्नेह भरा निमंत्रण',
    createdAt: Date.now()
  },
  {
    id: 'font-rajdhani',
    name: 'Rajdhani Bold (राजधानी आधुनिक)',
    fontFamily: "'Rajdhani', sans-serif",
    category: 'Hindi Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'शुभ परिणय संस्कार',
    createdAt: Date.now()
  },

  // Gujarati Fonts
  {
    id: 'font-noto-gujarati',
    name: 'Noto Serif Gujarati (શુભ લગ્ન)',
    fontFamily: "'Noto Serif Gujarati', serif",
    category: 'Gujarati Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'શુભ વિવાહ નિમંત્રણ',
    createdAt: Date.now()
  },

  // Calligraphy & Script Fonts
  {
    id: 'font-great-vibes',
    name: 'Great Vibes Calligraphy',
    fontFamily: "'Great Vibes', cursive",
    category: 'Calligraphy Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'Wedding Ceremony',
    createdAt: Date.now()
  },
  {
    id: 'font-alex-brush',
    name: 'Alex Brush Cursive',
    fontFamily: "'Alex Brush', cursive",
    category: 'Calligraphy Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'Bride & Groom',
    createdAt: Date.now()
  },
  {
    id: 'font-pinyon',
    name: 'Pinyon Royal Script',
    fontFamily: "'Pinyon Script', cursive",
    category: 'Calligraphy Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'Save The Date',
    createdAt: Date.now()
  },

  // Wedding Serif Fonts
  {
    id: 'font-cinzel',
    name: 'Cinzel Decorative (Royal)',
    fontFamily: "'Cinzel Decorative', serif",
    category: 'Wedding Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'ROYAL WEDDING',
    createdAt: Date.now()
  },
  {
    id: 'font-playfair',
    name: 'Playfair Display Luxury',
    fontFamily: "'Playfair Display', serif",
    category: 'Wedding Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'Grand Reception',
    createdAt: Date.now()
  },
  {
    id: 'font-marcellus',
    name: 'Marcellus Classic',
    fontFamily: "'Marcellus', serif",
    category: 'Wedding Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'Auspicious Occasion',
    createdAt: Date.now()
  },

  // English & Modern Fonts
  {
    id: 'font-poppins',
    name: 'Poppins Modern',
    fontFamily: "'Poppins', sans-serif",
    category: 'English Fonts',
    isCustomUpload: false,
    active: true,
    previewText: 'R.S.V.P & Venue',
    createdAt: Date.now()
  }
];

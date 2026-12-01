// Phonetic Hindi Transliteration and Wedding Shlokas / Phrases

export interface WeddingPhrase {
  category: 'Shlok' | 'Heading' | 'Invitation' | 'Programs' | 'English Luxury';
  title: string;
  content: string;
  hindi: string;
}

export const COMMON_HINDI_DICTIONARY: Record<string, string> = {
  // Wedding terms
  'shubh': 'शुभ',
  'vivah': 'विवाह',
  'nimantran': 'निमंत्रण',
  'shree': 'श्री',
  'shri': 'श्री',
  'ganesh': 'गणेश',
  'ganeshay': 'गणेशाय',
  'namah': 'नमः',
  'namaskar': 'नमस्कार',
  'patrika': 'पत्रिका',
  'kripa': 'कृपा',
  'aashirwad': 'आशीर्वाद',
  'aashirwaad': 'आशीर्वाद',
  'manglik': 'मांगलिक',
  'karyakram': 'कार्यक्रम',
  'sangeet': 'संगीत',
  'haldi': 'हल्दी',
  'mehndi': 'मेहंदी',
  'mehandi': 'मेहंदी',
  'tilak': 'तिलक',
  'sagaai': 'सगाई',
  'sagai': 'सगाई',
  'barat': 'बारात',
  'vidai': 'विदाई',
  'preetibhoj': 'प्रीतिभोज',
  'preeti': 'प्रीति',
  'bhoj': 'भोज',
  'dulha': 'दूल्हा',
  'dulhan': 'दुल्हन',
  'parivar': 'परिवार',
  'swagat': 'स्वागत',
  'vineet': 'विनीत',
  'darshnabhilashi': 'दर्शनाभिलाषी',
  'snehi': 'स्नेही',
  'mitra': 'मित्र',
  'mandal': 'मंडल',
  'bhavya': 'भव्य',
  'utsav': 'उत्सव',
  'samaroh': 'समारोह',
  'lagan': 'लगन',
  'mandap': 'मंडप',
  'shubh vivah': 'शुभ विवाह',
  'shubh lagan': 'शुभ लगन',
  'saprem nimantran': 'सप्रेम निमंत्रण',
  'bal manuhar': 'बाल मनुहार',
  'sthan': 'स्थान',
  'dinank': 'दिनांक',
  'samay': 'समय',
  'shubh muhurat': 'शुभ मुहूर्त',
  'swagatotshuk': 'स्वागातोत्सुक',
  'aakaankshi': 'आकांक्षी'
};

// Syllable transliteration mapping for dynamic phonetic typing
export const CONSONANTS: Record<string, string> = {
  'k': 'क', 'kh': 'ख', 'g': 'ग', 'gh': 'घ',
  'ch': 'च', 'chh': 'छ', 'j': 'ज', 'jh': 'झ',
  't': 'त', 'th': 'थ', 'd': 'द', 'dh': 'ध', 'n': 'न',
  'p': 'प', 'ph': 'फ', 'f': 'फ', 'b': 'ब', 'bh': 'भ', 'm': 'म',
  'y': 'य', 'r': 'र', 'l': 'ल', 'v': 'व', 'w': 'व',
  'sh': 'श', 's': 'स', 'h': 'ह'
};

/**
 * Transliterates an English phonetic word into Hindi Devanagari script
 */
export function transliteratePhonetic(input: string): string {
  if (!input) return '';

  const lower = input.toLowerCase().trim();
  if (COMMON_HINDI_DICTIONARY[lower]) {
    return COMMON_HINDI_DICTIONARY[lower];
  }

  // Split words and check dictionary word-by-word
  const words = input.split(' ');
  const convertedWords = words.map(w => {
    const wLower = w.toLowerCase().replace(/[.,!?;:]/g, '');
    if (COMMON_HINDI_DICTIONARY[wLower]) {
      return COMMON_HINDI_DICTIONARY[wLower];
    }
    return w; // fallback
  });

  return convertedWords.join(' ');
}

export const WEDDING_PRESET_PHRASES: WeddingPhrase[] = [
  {
    category: 'Shlok',
    title: 'Ganesh Vandana Shlok',
    content: '॥ श्री गणेशाय नमः ॥\nवक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥',
    hindi: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।'
  },
  {
    category: 'Shlok',
    title: 'Mangalam Bhagwan Vishnu',
    content: 'मंगलम् भगवान विष्णुः मंगलम् गरुड़ध्वजः।\nमंगलम् पुण्डरीकाक्षः मंगलाय तनो हरिः॥',
    hindi: 'मंगलम् भगवान विष्णुः...'
  },
  {
    category: 'Heading',
    title: 'Shubh Vivah (शुभ विवाह)',
    content: '॥ शुभ विवाह ॥',
    hindi: 'शुभ विवाह'
  },
  {
    category: 'Heading',
    title: 'Saprem Nimantran (सप्रेम निमंत्रण)',
    content: '॥ सप्रेम निमंत्रण ॥',
    hindi: 'सप्रेम निमंत्रण'
  },
  {
    category: 'Heading',
    title: 'Mangal Parinotsav (मंगल परिणयोत्सव)',
    content: 'मांगलिक परिणयोत्सव',
    hindi: 'मांगलिक परिणयोत्सव'
  },
  {
    category: 'Invitation',
    title: 'Formal Indian Invitation Letter (हिंदी)',
    content: 'मान्यवर,\nपरमपिता परमात्मा की असीम अनुकम्पा से हमारे सुपुत्र / सुपुत्री का शुभ विवाह संस्कार संपन्न होना निश्चित हुआ है।\nअतः आप सपरिवार पधारकर नवदम्पति को अपना शुभाशीर्वाद प्रदान करें।',
    hindi: 'मान्यवर, परमपिता परमात्मा की असीम कृपा से...'
  },
  {
    category: 'Programs',
    title: 'Karyakram Schedule (कार्यक्रम विवरण)',
    content: '॥ मांगलिक कार्यक्रम ॥\n• हल्दी एवं मेहंदी: प्रातः १०:०० बजे\n• बारात आगमन: सायं ०७:०० बजे\n• जयमाला एवं पाणिग्रहण संस्कार: रात्रि ०९:०० बजे\n• प्रीतिभोज: सायं ०८:०० बजे से प्रभु इच्छा तक',
    hindi: 'मांगलिक कार्यक्रम'
  },
  {
    category: 'Invitation',
    title: 'Bal Manuhar (बाल मनुहार)',
    content: '॥ बाल मनुहार ॥\n"भेज रहा हूँ स्नेह निमंत्रण, प्रियवर तुम्हें बुलाने को।\nहे मानस के राजहंस, तुम भूल ना जाना आने को॥"\n- बालकांक्षी: आरव, अन्या एवं समस्त बच्चे',
    hindi: 'बाल मनुहार'
  },
  {
    category: 'Invitation',
    title: 'Vineet & Darshnabhilashi',
    content: '॥ विनीत ॥\nसमस्त परिवार एवं रिश्तेदार\n\n॥ दर्शनाभिलाषी ॥\nसर्वमित्र मंडल एवं स्नेहीजन',
    hindi: 'विनीत एवं दर्शनाभिलाषी'
  },
  {
    category: 'English Luxury',
    title: 'Royal English Invitation',
    content: 'Together with their families\nRequest the honour of your gracious presence\nat the auspicious wedding ceremony of their children',
    hindi: 'Together with their families...'
  },
  {
    category: 'English Luxury',
    title: 'Save The Date Announcement',
    content: 'SAVE THE DATE\nFOR THE WEDDING CELEBRATION OF\nAarav & Diya\nDecember 12, 2026 • Jaipur, Rajasthan',
    hindi: 'SAVE THE DATE'
  }
];

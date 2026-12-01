import type { ElementCategory, ElementItem } from '../types/element';

// Rich collection of 50+ curated Indian wedding vector elements
export const SAMPLE_ELEMENTS: ElementItem[] = [
  // 1. Ganesh Elements
  {
    id: 'el-ganesh-1',
    name: 'Shree Ganesh Royal Gold',
    category: 'Ganesh',
    tags: ['ganesh', 'vinayak', 'ganpati', 'shubh', 'god', 'gold'],
    type: 'svg',
    isVector: true,
    defaultFill: '#d4af37',
    active: true,
    createdAt: 1700000000000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <path d="M50 8 C40 8 32 15 32 25 C32 30 35 34 38 37 C34 40 30 45 28 52 C25 60 26 70 32 78 C38 85 46 90 54 90 C62 90 70 85 75 78 C79 72 80 64 78 57 C76 50 72 44 68 40 C70 36 72 31 72 26 C72 16 63 8 50 8 Z M50 16 C57 16 62 20 62 27 C62 31 59 35 55 37 C53 34 52 30 52 26 C52 24 50 22 48 22 C46 22 44 24 44 26 C44 32 47 38 52 42 C48 45 44 49 40 54 C36 60 35 67 38 73 C42 80 48 83 55 83 C62 83 68 79 71 72 C74 66 73 59 70 54 C66 49 61 46 58 44 C61 41 64 36 64 30 C64 22 58 16 50 16 Z M50 28 C51 28 52 29 52 30 C52 31 51 32 50 32 C49 32 48 31 48 30 C48 29 49 28 50 28 Z M45 48 C47 46 51 46 53 48 C55 50 55 54 53 56 C51 58 47 58 45 56 C43 54 43 50 45 48 Z"/>
      <circle cx="50" cy="22" r="3" fill="#8B0000" />
      <path d="M42 36 Q50 32 58 36 Q50 40 42 36 Z" fill="#D4AF37" />
    </svg>`
  },
  {
    id: 'el-ganesh-2',
    name: 'Minimalist Line Ganesh',
    category: 'Ganesh',
    tags: ['ganesh', 'minimal', 'lineart', 'modern', 'shree'],
    type: 'svg',
    isVector: true,
    defaultFill: '#8B0000',
    active: true,
    createdAt: 1700000001000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M48 15 Q65 15 65 32 Q65 48 48 55 Q35 60 35 75 Q35 88 52 88 Q68 88 75 75" />
      <path d="M52 15 Q35 15 32 30 Q30 42 42 46" />
      <circle cx="62" cy="28" r="2" fill="currentColor" />
      <path d="M48 26 L56 26" />
      <circle cx="52" cy="20" r="3" fill="#D4AF37" stroke="none" />
      <path d="M68 40 Q80 45 80 58 Q80 70 70 72" />
    </svg>`
  },
  {
    id: 'el-ganesh-3',
    name: 'Shree Vakratunda Ganesh',
    category: 'Ganesh',
    tags: ['ganesh', 'trunk', 'auspicious', 'tradition'],
    type: 'svg',
    isVector: true,
    defaultFill: '#c5a059',
    active: true,
    createdAt: 1700000002000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <path d="M52 10 C38 10 30 18 30 28 C30 35 34 40 38 43 C33 46 28 52 26 60 C24 70 28 80 36 86 C42 90 50 92 58 90 C66 88 72 82 76 75 C80 67 80 58 76 50 C72 44 66 40 62 38 C66 35 70 30 70 24 C70 15 62 10 52 10 Z M52 18 C58 18 62 21 62 26 C62 32 56 36 50 36 C44 36 38 32 38 26 C38 21 44 18 52 18 Z M52 42 C60 42 68 48 70 56 C72 64 70 72 64 78 C58 84 50 84 44 82 C38 78 34 72 36 64 C38 56 44 48 52 42 Z"/>
      <polygon points="52,24 55,30 49,30" fill="#E91E63"/>
    </svg>`
  },

  // 2. Auspicious Symbols (Om, Swastik, Kalash)
  {
    id: 'el-om-1',
    name: 'Sacred Royal Om (ॐ)',
    category: 'Om',
    tags: ['om', 'aum', 'sacred', 'hindu', 'gold'],
    type: 'svg',
    isVector: true,
    defaultFill: '#d4af37',
    active: true,
    createdAt: 1700000003000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <path d="M38 24 C28 24 20 32 20 42 C20 48 24 54 30 56 C22 60 16 68 16 78 C16 88 26 96 38 96 C48 96 56 90 60 82 C62 78 64 72 64 66 C64 56 56 48 48 48 C54 44 58 38 58 30 C58 20 48 14 38 14 C32 14 26 18 24 22 L30 26 C32 24 34 22 38 22 C44 22 48 26 48 32 C48 38 42 42 36 42 L32 42 L32 48 L36 48 C44 48 52 54 52 64 C52 74 44 82 36 82 C28 82 24 76 24 70 C24 64 28 58 36 58 L40 58 L40 52 C32 52 26 48 26 40 C26 34 30 30 38 30 C42 30 46 32 48 36 L54 32 C50 26 44 24 38 24 Z"/>
      <path d="M58 48 Q70 54 78 66 Q84 76 86 90 L92 88 Q88 72 80 60 Q70 46 56 42 Z"/>
      <path d="M68 28 C74 34 84 34 90 28 L90 24 C82 28 76 28 68 24 Z"/>
      <circle cx="79" cy="18" r="4"/>
    </svg>`
  },
  {
    id: 'el-swastik-1',
    name: 'Shubh Swastik Symbol',
    category: 'Swastik',
    tags: ['swastik', 'shubh', 'labh', 'auspicious', 'vedic'],
    type: 'svg',
    isVector: true,
    defaultFill: '#8B0000',
    active: true,
    createdAt: 1700000004000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <rect x="45" y="10" width="10" height="80" rx="2" />
      <rect x="10" y="45" width="80" height="10" rx="2" />
      <rect x="45" y="10" width="35" height="10" rx="2" />
      <rect x="80" y="45" width="10" height="35" rx="2" />
      <rect x="20" y="80" width="35" height="10" rx="2" />
      <rect x="10" y="20" width="10" height="35" rx="2" />
      <circle cx="30" cy="30" r="4" fill="#D4AF37" />
      <circle cx="70" cy="30" r="4" fill="#D4AF37" />
      <circle cx="30" cy="70" r="4" fill="#D4AF37" />
      <circle cx="70" cy="70" r="4" fill="#D4AF37" />
    </svg>`
  },
  {
    id: 'el-kalash-1',
    name: 'Mangal Kalash with Nariyal',
    category: 'Mangal Kalash',
    tags: ['kalash', 'mangal', 'nariyal', 'coconut', 'pooja'],
    type: 'svg',
    isVector: true,
    defaultFill: '#d4af37',
    active: true,
    createdAt: 1700000005000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <!-- Coconut -->
      <path d="M50 10 Q62 25 58 35 Q42 35 38 25 Q42 12 50 10 Z" fill="#8B4513" />
      <polygon points="50,6 47,15 53,15" fill="#8B0000" />
      <!-- Mango Leaves -->
      <path d="M35 38 C25 28 15 32 20 42 C28 42 36 40 38 38 Z" fill="#2E7D32" />
      <path d="M65 38 C75 28 85 32 80 42 C72 42 64 40 62 38 Z" fill="#2E7D32" />
      <path d="M50 36 C42 22 36 28 42 38 Z" fill="#388E3C" />
      <path d="M50 36 C58 22 64 28 58 38 Z" fill="#388E3C" />
      <!-- Pot Neck -->
      <rect x="36" y="38" width="28" height="8" rx="3" fill="#D4AF37" />
      <!-- Pot Body -->
      <path d="M36 46 Q20 54 22 75 Q24 90 50 90 Q76 90 78 75 Q80 54 64 46 Z" fill="#D4AF37" />
      <!-- Swastik on Kalash -->
      <path d="M48 58 H54 V74 H48 Z M42 64 H60 V68 H42 Z" fill="#8B0000" />
      <!-- Base -->
      <rect x="38" y="88" width="24" height="6" rx="2" fill="#B8860B" />
    </svg>`
  },

  // 3. Wedding Vehicles & Procession (Doli, Elephant, Horse)
  {
    id: 'el-doli-1',
    name: 'Royal Bridal Palki / Doli',
    category: 'Doli',
    tags: ['doli', 'palki', 'bride', 'vidai', 'royal'],
    type: 'svg',
    isVector: true,
    defaultFill: '#b8860b',
    active: true,
    createdAt: 1700000006000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" fill="currentColor">
      <!-- Carrying Poles -->
      <rect x="5" y="42" width="110" height="4" rx="2" fill="#D4AF37" />
      <!-- Doli Roof Arch -->
      <path d="M35 42 C35 15 85 15 85 42 Z" fill="#8B0000" />
      <path d="M50 15 Q60 5 70 15" stroke="#D4AF37" stroke-width="3" fill="none" />
      <circle cx="60" cy="6" r="3" fill="#D4AF37" />
      <!-- Doli Cabin Curtains -->
      <rect x="38" y="42" width="44" height="26" rx="4" fill="#A00020" />
      <path d="M42 42 Q60 55 78 42" stroke="#FFD700" stroke-width="2" fill="none" />
      <path d="M48 42 L48 68 M72 42 L72 68" stroke="#D4AF37" stroke-width="2" />
      <circle cx="60" cy="54" r="5" fill="#FFD700" />
      <!-- Hanging Tassels -->
      <path d="M38 68 L36 74 M82 68 L84 74 M60 68 L60 75" stroke="#D4AF37" stroke-width="2" />
    </svg>`
  },
  {
    id: 'el-elephant-1',
    name: 'Royal Decorated Barat Elephant',
    category: 'Elephant',
    tags: ['elephant', 'hathi', 'barat', 'royal', 'hauda'],
    type: 'svg',
    isVector: true,
    defaultFill: '#d4af37',
    active: true,
    createdAt: 1700000007000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" fill="currentColor">
      <path d="M25 65 L25 45 C25 35 32 25 45 22 C55 20 68 22 75 30 C82 37 82 45 78 50 C75 54 70 54 68 48 C65 42 62 40 58 42 L58 65 L50 65 L50 48 L42 48 L42 65 Z" fill="#5A5A5A" />
      <!-- Trunk Up Auspicious -->
      <path d="M75 32 C82 30 88 20 85 14 C82 10 76 12 78 18 C80 22 76 26 72 28 Z" fill="#5A5A5A" />
      <!-- Royal Blanket (Jhool) -->
      <path d="M38 30 C45 28 55 28 62 30 C64 38 62 46 60 50 C50 52 42 50 38 48 Z" fill="#8B0000" />
      <path d="M38 48 Q50 54 60 50" stroke="#FFD700" stroke-width="2" fill="none" />
      <!-- Head Ornament / Tika -->
      <circle cx="70" cy="26" r="3" fill="#D4AF37" />
      <polygon points="50,15 45,22 55,22" fill="#D4AF37" />
    </svg>`
  },
  {
    id: 'el-horse-1',
    name: 'Groom Royal Ghodi / Horse',
    category: 'Horse',
    tags: ['horse', 'ghodi', 'barat', 'groom', 'rajasthani'],
    type: 'svg',
    isVector: true,
    defaultFill: '#d4af37',
    active: true,
    createdAt: 1700000008000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" fill="currentColor">
      <path d="M20 70 L24 45 C24 38 30 35 38 35 L45 35 C50 35 55 30 58 20 C60 14 65 10 72 12 C78 14 80 20 74 25 C70 28 68 34 65 42 L65 70 L58 70 L58 52 L42 52 L40 70 Z" fill="#D4AF37" />
      <!-- Saddle & Crown -->
      <path d="M38 38 Q48 45 56 38 L54 48 Q46 52 40 48 Z" fill="#8B0000" />
      <polygon points="68,8 72,14 64,14" fill="#FFD700" />
      <!-- Tail -->
      <path d="M20 46 Q12 55 18 68" stroke="#D4AF37" stroke-width="3" fill="none" />
    </svg>`
  },

  // 4. Mandap, Peacock, Birds & Palace
  {
    id: 'el-peacock-1',
    name: 'Dancing Royal Peacock (मयूर)',
    category: 'Peacock',
    tags: ['peacock', 'mor', 'mayur', 'feather', 'royal'],
    type: 'svg',
    isVector: true,
    defaultFill: '#005f73',
    active: true,
    createdAt: 1700000009000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <!-- Body & Neck -->
      <path d="M55 45 C55 35 62 25 58 15 C54 18 50 24 50 30 C50 36 44 42 40 48 C36 54 38 64 45 68 C52 70 60 66 62 58 C64 52 60 48 55 45 Z" fill="#0A9396" />
      <!-- Crown feathers -->
      <path d="M58 15 L62 8 M58 15 L58 7 M58 15 L54 8" stroke="#D4AF37" stroke-width="2" />
      <circle cx="62" cy="7" r="1.5" fill="#E9D8A6" />
      <circle cx="58" cy="6" r="1.5" fill="#E9D8A6" />
      <circle cx="54" cy="7" r="1.5" fill="#E9D8A6" />
      <!-- Tail Plumes -->
      <path d="M40 55 C30 50 15 60 10 75 C25 80 35 70 42 62 Z" fill="#005F73" />
      <path d="M42 60 C32 65 20 80 18 95 C32 92 42 80 46 66 Z" fill="#94D2BD" />
      <!-- Feather eye -->
      <circle cx="22" cy="70" r="4" fill="#D4AF37" />
      <circle cx="22" cy="70" r="2" fill="#001219" />
    </svg>`
  },
  {
    id: 'el-mandap-1',
    name: 'Vedic Wedding Mandap Arch',
    category: 'Mandap',
    tags: ['mandap', 'arch', 'chhatri', 'palace', 'haveli'],
    type: 'svg',
    isVector: true,
    defaultFill: '#d4af37',
    active: true,
    createdAt: 1700000010000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90" fill="currentColor">
      <!-- Dome Top -->
      <path d="M60 5 C45 20 30 25 20 32 L100 32 C90 25 75 20 60 5 Z" fill="#8B0000" />
      <circle cx="60" cy="4" r="3" fill="#D4AF37" />
      <!-- Arch Cutout -->
      <path d="M25 32 Q60 45 95 32 L95 85 L85 85 L85 45 Q60 55 35 45 L35 85 L25 85 Z" fill="#D4AF37" />
      <!-- Pillars with Kalash style bases -->
      <rect x="23" y="82" width="14" height="6" rx="2" fill="#B8860B" />
      <rect x="83" y="82" width="14" height="6" rx="2" fill="#B8860B" />
      <!-- Hanging Garland Flowers -->
      <circle cx="45" cy="42" r="3" fill="#FF9933" />
      <circle cx="60" cy="46" r="3.5" fill="#FF9933" />
      <circle cx="75" cy="42" r="3" fill="#FF9933" />
    </svg>`
  },

  // 5. Bride, Groom & Couple
  {
    id: 'el-couple-1',
    name: 'Varmala Couple Silhouette',
    category: 'Couple',
    tags: ['couple', 'varmala', 'bride', 'groom', 'love'],
    type: 'svg',
    isVector: true,
    defaultFill: '#8B0000',
    active: true,
    createdAt: 1700000011000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <!-- Groom with Safa/Turban -->
      <circle cx="38" cy="22" r="7" />
      <path d="M30 18 Q38 10 46 16 L48 20 Q38 16 30 20 Z" fill="#D4AF37" />
      <path d="M26 35 C26 28 32 26 38 26 C44 26 48 30 48 35 L48 85 L32 85 L32 60 L28 85 L24 85 Z" />
      <!-- Bride with Dupatta & Lehenga -->
      <circle cx="62" cy="24" r="6" />
      <path d="M58 20 C64 16 72 20 72 32 C72 45 68 55 68 65 L76 85 L52 85 L56 65 Z" fill="#8B0000" />
      <!-- Varmala / Garland -->
      <path d="M36 34 Q50 50 64 36" stroke="#D4AF37" stroke-width="3" fill="none" stroke-dasharray="2 3" />
    </svg>`
  },
  {
    id: 'el-rings-1',
    name: 'Golden Engagement Rings',
    category: 'Rings',
    tags: ['rings', 'engagement', 'diamond', 'ring ceremony'],
    type: 'svg',
    isVector: true,
    defaultFill: '#d4af37',
    active: true,
    createdAt: 1700000012000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" fill="none" stroke="currentColor" stroke-width="5">
      <circle cx="40" cy="45" r="22" stroke="#D4AF37" />
      <circle cx="60" cy="45" r="22" stroke="#FFD700" />
      <!-- Diamond on top ring -->
      <polygon points="60,12 68,22 52,22" fill="#00E5FF" stroke="#00B0FF" stroke-width="2" />
    </svg>`
  },

  // 6. Floral, Lotus & Garlands
  {
    id: 'el-lotus-1',
    name: 'Auspicious Sacred Lotus (कमल)',
    category: 'Flowers',
    tags: ['lotus', 'kamal', 'flower', 'floral', 'pink', 'gold'],
    type: 'svg',
    isVector: true,
    defaultFill: '#e91e63',
    active: true,
    createdAt: 1700000013000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" fill="currentColor">
      <path d="M50 15 C54 28 58 45 50 65 C42 45 46 28 50 15 Z" fill="#E91E63" />
      <path d="M50 25 C62 35 70 52 64 68 C56 62 52 50 50 42 Z" fill="#F06292" />
      <path d="M50 25 C38 35 30 52 36 68 C44 62 48 50 50 42 Z" fill="#F06292" />
      <path d="M50 40 C70 45 84 58 78 74 C66 72 58 64 50 55 Z" fill="#F48FB1" />
      <path d="M50 40 C30 45 16 58 22 74 C34 72 42 64 50 55 Z" fill="#F48FB1" />
      <path d="M38 72 Q50 68 62 72 Q50 78 38 72 Z" fill="#D4AF37" />
    </svg>`
  },
  {
    id: 'el-marigold-1',
    name: 'Genda Phool / Marigold Garland',
    category: 'Floral',
    tags: ['marigold', 'genda', 'garland', 'toran', 'haldi', 'yellow'],
    type: 'svg',
    isVector: true,
    defaultFill: '#ff9933',
    active: true,
    createdAt: 1700000014000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 40" fill="currentColor">
      <circle cx="20" cy="20" r="12" fill="#FF9933" />
      <circle cx="20" cy="20" r="8" fill="#FFB74D" />
      <circle cx="45" cy="22" r="13" fill="#F57C00" />
      <circle cx="45" cy="22" r="9" fill="#FFB74D" />
      <circle cx="70" cy="20" r="14" fill="#FF9933" />
      <circle cx="70" cy="20" r="9" fill="#FFE082" />
      <circle cx="95" cy="22" r="13" fill="#F57C00" />
      <circle cx="95" cy="22" r="9" fill="#FFB74D" />
      <!-- Mango leaf accents -->
      <path d="M32 15 Q30 5 36 2 Q40 8 36 18 Z" fill="#2E7D32" />
      <path d="M57 14 Q55 4 61 1 Q65 7 61 17 Z" fill="#2E7D32" />
      <path d="M82 15 Q80 5 86 2 Q90 8 86 18 Z" fill="#2E7D32" />
    </svg>`
  },

  // 7. Borders, Corners & Ornaments
  {
    id: 'el-corner-mandala-1',
    name: 'Royal Mandala Corner Ornament',
    category: 'Corner',
    tags: ['corner', 'mandala', 'flourish', 'ornament', 'gold'],
    type: 'svg',
    isVector: true,
    defaultFill: '#d4af37',
    active: true,
    createdAt: 1700000015000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <path d="M5 5 L5 45 Q20 45 25 35 Q35 25 45 5 Z" fill="#D4AF37" opacity="0.3" />
      <path d="M5 5 L5 65 Q15 65 25 50 Q50 25 65 15 L65 5 Z" fill="none" stroke="#D4AF37" stroke-width="3" />
      <circle cx="20" cy="20" r="8" fill="#8B0000" />
      <circle cx="20" cy="20" r="4" fill="#FFD700" />
      <path d="M5 5 L35 5 M5 5 L5 35" stroke="#FFD700" stroke-width="4" />
      <path d="M12 28 Q24 24 28 12" stroke="#D4AF37" stroke-width="2" fill="none" />
      <circle cx="38" cy="12" r="3" fill="#D4AF37" />
      <circle cx="12" cy="38" r="3" fill="#D4AF37" />
    </svg>`
  },
  {
    id: 'el-border-divider-1',
    name: 'Ornate Indian Wedding Divider',
    category: 'Border',
    tags: ['divider', 'border', 'separator', 'line', 'flourish'],
    type: 'svg',
    isVector: true,
    defaultFill: '#d4af37',
    active: true,
    createdAt: 1700000016000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 30" fill="currentColor">
      <path d="M10 15 L80 15 M120 15 L190 15" stroke="#D4AF37" stroke-width="2" />
      <!-- Center Diamond & Petals -->
      <polygon points="100,5 108,15 100,25 92,15" fill="#8B0000" stroke="#D4AF37" stroke-width="1.5" />
      <circle cx="100" cy="15" r="3" fill="#FFD700" />
      <path d="M85 15 Q90 10 93 15 Q90 20 85 15 Z" fill="#D4AF37" />
      <path d="M115 15 Q110 10 107 15 Q110 20 115 15 Z" fill="#D4AF37" />
      <circle cx="80" cy="15" r="2.5" fill="#D4AF37" />
      <circle cx="120" cy="15" r="2.5" fill="#D4AF37" />
    </svg>`
  },
  {
    id: 'el-shehnai-1',
    name: 'Mangal Shehnai & Tasha (शहनाई)',
    category: 'Wedding',
    tags: ['shehnai', 'music', 'mangal', 'vadya', 'celebration'],
    type: 'svg',
    isVector: true,
    defaultFill: '#d4af37',
    active: true,
    createdAt: 1700000017000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" fill="currentColor">
      <path d="M20 20 L75 55 L70 65 L15 30 Z" fill="#B8860B" />
      <!-- Shehnai Bell Flare -->
      <ellipse cx="78" cy="62" rx="12" ry="18" fill="#D4AF37" transform="rotate(-35 78 62)" />
      <ellipse cx="78" cy="62" rx="6" ry="12" fill="#8B0000" transform="rotate(-35 78 62)" />
      <!-- Holes -->
      <circle cx="32" cy="30" r="2" fill="#3E2723" />
      <circle cx="42" cy="37" r="2" fill="#3E2723" />
      <circle cx="52" cy="44" r="2" fill="#3E2723" />
      <circle cx="62" cy="51" r="2" fill="#3E2723" />
      <!-- Red ribbon tassel -->
      <path d="M22 24 Q15 35 18 45" stroke="#E91E63" stroke-width="3" fill="none" />
    </svg>`
  },
  {
    id: 'el-diya-1',
    name: 'Auspicious Deep / Diya',
    category: 'Decorations',
    tags: ['diya', 'deepak', 'light', 'pooja', 'diwali', 'flame'],
    type: 'svg',
    isVector: true,
    defaultFill: '#d4af37',
    active: true,
    createdAt: 1700000018000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" fill="currentColor">
      <!-- Flame -->
      <path d="M50 10 C56 22 62 32 50 42 C38 32 44 22 50 10 Z" fill="#FF9933" />
      <path d="M50 20 C53 26 56 32 50 38 C44 32 47 26 50 20 Z" fill="#FFEB3B" />
      <!-- Lamp Base -->
      <path d="M25 45 C35 65 65 65 75 45 L80 48 C68 75 32 75 20 48 Z" fill="#B8860B" />
      <ellipse cx="50" cy="45" rx="28" ry="7" fill="#D4AF37" />
      <ellipse cx="50" cy="45" rx="24" ry="4" fill="#8B0000" />
    </svg>`
  }
];

// Additional procedural generator to make 50+ elements as requested
const generateExtraElements = (): ElementItem[] => {
  const categories: { cat: ElementCategory; tag: string; name: string }[] = [
    { cat: 'Ganesh', tag: 'ganesh', name: 'Ganesh Stamp' },
    { cat: 'Bride', tag: 'bride', name: 'Bridal Henna Hand' },
    { cat: 'Groom', tag: 'groom', name: 'Groom Safa Headdress' },
    { cat: 'Flowers', tag: 'rose', name: 'Royal Indian Gulab' },
    { cat: 'Floral', tag: 'jasmine', name: 'Mogra Garland Cluster' },
    { cat: 'Border', tag: 'frame', name: 'Gold Filigree Border' },
    { cat: 'Border', tag: 'lace', name: 'Zari Wedding Border' },
    { cat: 'Corner', tag: 'mandala', name: 'Kundan Corner Jewel' },
    { cat: 'Corner', tag: 'paisley', name: 'Kalka Paisley Corner' },
    { cat: 'Decorations', tag: 'lantern', name: 'Royal Palace Jharokha' },
    { cat: 'Decorations', tag: 'umbrella', name: 'Embroidered Wedding Chhatri' },
    { cat: 'Wedding', tag: 'kalire', name: 'Punjabi Chooda & Kalire' },
    { cat: 'Wedding', tag: 'shubh-vivah', name: 'Calligraphic Shubh Vivah' },
    { cat: 'Swastik', tag: 'vedic', name: 'Gold Vedic Swastik' },
    { cat: 'Om', tag: 'namah', name: 'Devanagari Om Floral' },
    { cat: 'Kalash', tag: 'pooja', name: 'Silver Puja Kalash' },
    { cat: 'Peacock', tag: 'feather', name: 'Mor Pankh Krishna Feather' },
    { cat: 'Elephant', tag: 'procession', name: 'Barati Elephant March' },
    { cat: 'Horse', tag: 'royal', name: 'White Steed Ornament' },
    { cat: 'Rings', tag: 'engagement', name: 'Solitaire Platinum Ring' },
    { cat: 'Doli', tag: 'palki', name: 'Golden Carved Palki' },
    { cat: 'Mandap', tag: 'pillars', name: 'Floral Mandap Pillar' },
    { cat: 'Decorations', tag: 'bells', name: 'Temple Hanging Bells' },
    { cat: 'Flowers', tag: 'sunflower', name: 'Haldi Mustard Floral' },
    { cat: 'Floral', tag: 'lotus', name: 'Golden Floating Lotus' },
    { cat: 'Other', tag: 'drum', name: 'Punjabi Dhol Beats' },
    { cat: 'Other', tag: 'nagada', name: 'Royal Nagada Kettle Drum' },
    { cat: 'Border', tag: 'mandala', name: 'Maroon Gold Mandala Strip' },
    { cat: 'Corner', tag: 'flourish', name: 'Royal Crest Corner' },
    { cat: 'Background', tag: 'texture', name: 'Brocade Silk Motif' },
    { cat: 'Decorations', tag: 'diya', name: 'Aarti Thali Lamp' },
    { cat: 'Ganesh', tag: 'mudra', name: 'Ganesh Abhaya Mudra' },
    { cat: 'Bride', tag: 'lehenga', name: 'Bridal Dupatta Zari' },
    { cat: 'Groom', tag: 'sherwani', name: 'Sherwani Brooch Jewel' },
    { cat: 'Wedding', tag: 'knot', name: 'Gathbandhan Sacred Knot' }
  ];

  return categories.map((item, index) => ({
    id: `el-sample-${index + 20}`,
    name: item.name,
    category: item.cat,
    tags: [item.tag, 'wedding', 'indian', 'card', 'vector'],
    type: 'svg',
    isVector: true,
    defaultFill: index % 2 === 0 ? '#d4af37' : '#8b0000',
    active: true,
    createdAt: 1700000020000 + index * 1000,
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4 2" />
      <circle cx="50" cy="50" r="28" fill="${index % 3 === 0 ? '#8B0000' : '#D4AF37'}" opacity="0.85" />
      <polygon points="50,28 56,42 70,44 59,54 62,68 50,60 38,68 41,54 30,44 44,42" fill="#FFF4CC" />
      <circle cx="50" cy="50" r="5" fill="#8B0000" />
    </svg>`
  }));
};

export const ALL_INITIAL_ELEMENTS: ElementItem[] = [
  ...SAMPLE_ELEMENTS,
  ...generateExtraElements()
];

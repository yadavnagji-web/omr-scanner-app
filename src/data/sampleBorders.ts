export interface BorderPreset {
  id: string;
  name: string;
  category: 'Indian Traditional' | 'Royal Gold' | 'Floral' | 'Modern Minimal';
  svgString: string;
  previewColor: string;
}

export const SAMPLE_BORDERS: BorderPreset[] = [
  {
    id: 'border-royal-gold-double',
    name: 'Royal Gold Double Inset Frame',
    category: 'Royal Gold',
    previewColor: '#D4AF37',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 700" fill="none" stroke="#D4AF37">
      <rect x="20" y="20" width="460" height="660" stroke-width="4" rx="10"/>
      <rect x="32" y="32" width="436" height="636" stroke-width="1.5" stroke-dasharray="6 4" rx="6"/>
      <circle cx="20" cy="20" r="12" fill="#D4AF37"/>
      <circle cx="480" cy="20" r="12" fill="#D4AF37"/>
      <circle cx="20" cy="680" r="12" fill="#D4AF37"/>
      <circle cx="480" cy="680" r="12" fill="#D4AF37"/>
      <circle cx="20" cy="20" r="6" fill="#8B0000"/>
      <circle cx="480" cy="20" r="6" fill="#8B0000"/>
      <circle cx="20" cy="680" r="6" fill="#8B0000"/>
      <circle cx="480" cy="680" r="6" fill="#8B0000"/>
    </svg>`
  },
  {
    id: 'border-palace-arch',
    name: 'Rajasthani Palace Arch Border',
    category: 'Indian Traditional',
    previewColor: '#D4AF37',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 700" fill="none" stroke="#D4AF37" stroke-width="3">
      <!-- Arch Top -->
      <path d="M40 180 L40 660 L460 660 L460 180 Q460 60 250 40 Q40 60 40 180 Z" stroke-width="3.5"/>
      <path d="M52 185 L52 648 L448 648 L448 185 Q448 72 250 54 Q52 72 52 185 Z" stroke-width="1.5" stroke-dasharray="4 3"/>
      <!-- Finial on Top -->
      <circle cx="250" cy="28" r="6" fill="#D4AF37"/>
      <polygon points="250,14 245,26 255,26" fill="#8B0000"/>
    </svg>`
  },
  {
    id: 'border-mandala-corners',
    name: 'Kundan Mandala Corner Frame',
    category: 'Indian Traditional',
    previewColor: '#D4AF37',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 700" fill="none" stroke="#D4AF37">
      <rect x="25" y="25" width="450" height="650" stroke-width="2.5"/>
      <!-- Top Left Corner -->
      <path d="M25 75 Q75 75 75 25" stroke-width="2"/>
      <circle cx="50" cy="50" r="8" fill="#8B0000"/>
      <circle cx="50" cy="50" r="4" fill="#FFD700"/>
      <!-- Top Right Corner -->
      <path d="M475 75 Q425 75 425 25" stroke-width="2"/>
      <circle cx="450" cy="50" r="8" fill="#8B0000"/>
      <circle cx="450" cy="50" r="4" fill="#FFD700"/>
      <!-- Bottom Left Corner -->
      <path d="M25 625 Q75 625 75 675" stroke-width="2"/>
      <circle cx="50" cy="650" r="8" fill="#8B0000"/>
      <circle cx="50" cy="650" r="4" fill="#FFD700"/>
      <!-- Bottom Right Corner -->
      <path d="M475 625 Q425 625 425 675" stroke-width="2"/>
      <circle cx="450" cy="650" r="8" fill="#8B0000"/>
      <circle cx="450" cy="650" r="4" fill="#FFD700"/>
    </svg>`
  },
  {
    id: 'border-floral-vines',
    name: 'Mogra & Rose Floral Vine Border',
    category: 'Floral',
    previewColor: '#E91E63',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 700" fill="none" stroke="#D4AF37">
      <rect x="30" y="30" width="440" height="640" stroke-width="2"/>
      <circle cx="30" cy="150" r="6" fill="#E91E63" stroke="none"/>
      <circle cx="30" cy="350" r="6" fill="#E91E63" stroke="none"/>
      <circle cx="30" cy="550" r="6" fill="#E91E63" stroke="none"/>
      <circle cx="470" cy="150" r="6" fill="#E91E63" stroke="none"/>
      <circle cx="470" cy="350" r="6" fill="#E91E63" stroke="none"/>
      <circle cx="470" cy="550" r="6" fill="#E91E63" stroke="none"/>
      <circle cx="150" cy="30" r="6" fill="#E91E63" stroke="none"/>
      <circle cx="350" cy="30" r="6" fill="#E91E63" stroke="none"/>
      <circle cx="150" cy="670" r="6" fill="#E91E63" stroke="none"/>
      <circle cx="350" cy="670" r="6" fill="#E91E63" stroke="none"/>
    </svg>`
  },
  {
    id: 'border-minimal-gold',
    name: 'Minimal Clean Gold Trim',
    category: 'Modern Minimal',
    previewColor: '#D4AF37',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 700" fill="none" stroke="#D4AF37" stroke-width="1.5">
      <rect x="20" y="20" width="460" height="660"/>
      <polygon points="20,20 35,20 20,35" fill="#D4AF37"/>
      <polygon points="480,20 465,20 480,35" fill="#D4AF37"/>
      <polygon points="20,680 35,680 20,665" fill="#D4AF37"/>
      <polygon points="480,680 465,680 480,665" fill="#D4AF37"/>
    </svg>`
  },
  {
    id: 'border-temple-vedic',
    name: 'Temple Kalash Pillar Border',
    category: 'Indian Traditional',
    previewColor: '#B8860B',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 700" fill="none" stroke="#B8860B" stroke-width="3">
      <rect x="35" y="35" width="430" height="630" stroke-width="2"/>
      <line x1="35" y1="50" x2="465" y2="50" stroke-width="1.5"/>
      <line x1="35" y1="650" x2="465" y2="650" stroke-width="1.5"/>
      <circle cx="250" cy="42" r="5" fill="#8B0000"/>
      <circle cx="250" cy="658" r="5" fill="#8B0000"/>
    </svg>`
  },
  {
    id: 'border-zari-scallop',
    name: 'Embroidered Zari Scallop Border',
    category: 'Royal Gold',
    previewColor: '#D4AF37',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 700" fill="none" stroke="#D4AF37" stroke-width="2">
      <rect x="25" y="25" width="450" height="650" rx="8" stroke-dasharray="10 5"/>
      <rect x="35" y="35" width="430" height="630" rx="4"/>
    </svg>`
  },
  {
    id: 'border-kalka-paisley',
    name: 'Kalka Paisley Royale Frame',
    category: 'Indian Traditional',
    previewColor: '#D4AF37',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 700" fill="none" stroke="#D4AF37" stroke-width="2">
      <rect x="30" y="30" width="440" height="640"/>
      <path d="M30 30 C50 30 70 50 50 70 C30 50 30 30 30 30 Z" fill="#D4AF37"/>
      <path d="M470 30 C450 30 430 50 450 70 C470 50 470 30 470 30 Z" fill="#D4AF37"/>
      <path d="M30 670 C50 670 70 650 50 630 C30 650 30 670 30 670 Z" fill="#D4AF37"/>
      <path d="M470 670 C450 670 430 650 450 630 C470 650 470 670 470 670 Z" fill="#D4AF37"/>
    </svg>`
  },
  {
    id: 'border-art-deco',
    name: 'Royal Heritage Geometric',
    category: 'Modern Minimal',
    previewColor: '#D4AF37',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 700" fill="none" stroke="#D4AF37" stroke-width="2">
      <rect x="20" y="20" width="460" height="660"/>
      <rect x="28" y="28" width="444" height="644" stroke-width="1"/>
      <line x1="20" y1="20" x2="50" y2="50" stroke-width="1.5"/>
      <line x1="480" y1="20" x2="450" y2="50" stroke-width="1.5"/>
      <line x1="20" y1="680" x2="50" y2="650" stroke-width="1.5"/>
      <line x1="480" y1="680" x2="450" y2="650" stroke-width="1.5"/>
    </svg>`
  },
  {
    id: 'border-lotus-crests',
    name: 'Twin Lotus Header Frame',
    category: 'Floral',
    previewColor: '#E91E63',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 700" fill="none" stroke="#D4AF37" stroke-width="2">
      <rect x="25" y="45" width="450" height="620" rx="6"/>
      <circle cx="250" cy="45" r="16" fill="#8B0000" stroke="#D4AF37" stroke-width="2"/>
      <circle cx="250" cy="45" r="6" fill="#FFD700"/>
    </svg>`
  }
];

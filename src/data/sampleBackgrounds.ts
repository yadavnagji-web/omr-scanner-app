export interface BackgroundPreset {
  id: string;
  name: string;
  type: 'color' | 'gradient' | 'pattern';
  value: string;
  category: 'Royal Colors' | 'Luxury Gradients' | 'Wedding Patterns';
  preview: string;
}

export const SAMPLE_BACKGROUNDS: BackgroundPreset[] = [
  // Royal Solid Colors
  {
    id: 'bg-maroon',
    name: 'Royal Maroon (शाही महरून)',
    type: 'color',
    value: '#6B0F1A',
    category: 'Royal Colors',
    preview: '#6B0F1A'
  },
  {
    id: 'bg-purple',
    name: 'Regal Wedding Purple (शाही जामुनी)',
    type: 'color',
    value: '#3B0764',
    category: 'Royal Colors',
    preview: '#3B0764'
  },
  {
    id: 'bg-cream',
    name: 'Ivory Cream Raw Silk (क्रीम सिल्क)',
    type: 'color',
    value: '#FDFBF7',
    category: 'Royal Colors',
    preview: '#FDFBF7'
  },
  {
    id: 'bg-gold-solid',
    name: 'Sandalwood Gold (चंदन स्वर्ण)',
    type: 'color',
    value: '#D4AF37',
    category: 'Royal Colors',
    preview: '#D4AF37'
  },
  {
    id: 'bg-rose',
    name: 'Gulabi Rose (गुलाबी)',
    type: 'color',
    value: '#831843',
    category: 'Royal Colors',
    preview: '#831843'
  },
  {
    id: 'bg-navy',
    name: 'Midnight Royal Blue (शाही नीला)',
    type: 'color',
    value: '#0F172A',
    category: 'Royal Colors',
    preview: '#0F172A'
  },

  // Luxury Gradients
  {
    id: 'bg-grad-gold',
    name: 'Royal Golden Aura',
    type: 'gradient',
    value: 'linear-gradient(135deg, #FFE082 0%, #D4AF37 50%, #B8860B 100%)',
    category: 'Luxury Gradients',
    preview: 'linear-gradient(135deg, #FFE082 0%, #D4AF37 50%, #B8860B 100%)'
  },
  {
    id: 'bg-grad-maroon-dusk',
    name: 'Sindoor Maroon Sunset',
    type: 'gradient',
    value: 'linear-gradient(135deg, #8B0000 0%, #4A000A 100%)',
    category: 'Luxury Gradients',
    preview: 'linear-gradient(135deg, #8B0000 0%, #4A000A 100%)'
  },
  {
    id: 'bg-grad-purple-pink',
    name: 'Royal Purple to Rose Pink',
    type: 'gradient',
    value: 'linear-gradient(135deg, #3B0764 0%, #701A75 50%, #9D174D 100%)',
    category: 'Luxury Gradients',
    preview: 'linear-gradient(135deg, #3B0764 0%, #701A75 50%, #9D174D 100%)'
  },
  {
    id: 'bg-grad-emerald',
    name: 'Emerald & Gold Palace',
    type: 'gradient',
    value: 'linear-gradient(135deg, #064E3B 0%, #022C22 100%)',
    category: 'Luxury Gradients',
    preview: 'linear-gradient(135deg, #064E3B 0%, #022C22 100%)'
  },
  {
    id: 'bg-grad-haldi',
    name: 'Haldi Mustard Glow',
    type: 'gradient',
    value: 'linear-gradient(135deg, #FEF08A 0%, #F59E0B 100%)',
    category: 'Luxury Gradients',
    preview: 'linear-gradient(135deg, #FEF08A 0%, #F59E0B 100%)'
  },
  {
    id: 'bg-grad-champagne',
    name: 'Ivory Champagne Velvet',
    type: 'gradient',
    value: 'linear-gradient(135deg, #FFFDF8 0%, #F5EBE1 100%)',
    category: 'Luxury Gradients',
    preview: 'linear-gradient(135deg, #FFFDF8 0%, #F5EBE1 100%)'
  }
];

import React, { useState } from 'react';
import { UploadCloud, Image as ImageIcon, Sparkles, Trash2, Link as LinkIcon, ArrowRight, Loader2 } from 'lucide-react';

interface PhotosTabProps {
  onAddImage: (url: string, name: string) => void;
  onAddSvg?: (svgString: string, name: string) => void;
}

export const PhotosTab: React.FC<PhotosTabProps> = ({ onAddImage, onAddSvg }) => {
  const [userUploads, setUserUploads] = useState<{ id: string; url: string; name: string }[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const [isImportingUrl, setIsImportingUrl] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  // Sample curated wedding royalty-free portraits & florals
  const SAMPLE_PHOTOS = [
    {
      id: 'photo-1',
      name: 'Bride & Groom Royal Varmala',
      url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'photo-2',
      name: 'Henna Mehndi Hands Bridal',
      url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'photo-3',
      name: 'Marigold Floral Mandap',
      url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'photo-4',
      name: 'Indian Wedding Jewelry & Jhumka',
      url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=600&q=80'
    }
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const url = reader.result as string;
        setUserUploads(prev => [
          {
            id: `upload-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            url,
            name: file.name
          },
          ...prev
        ]);
        onAddImage(url, file.name);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleImportUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = urlInput.trim();
    if (!url) return;

    setIsImportingUrl(true);
    setImportError(null);
    try {
      const isSvg = url.toLowerCase().includes('.svg') || url.startsWith('data:image/svg+xml');
      if (isSvg && onAddSvg) {
        if (url.startsWith('data:image/svg+xml')) {
          const svgContent = decodeURIComponent(url.split(',')[1]);
          onAddSvg(svgContent, 'Imported SVG');
        } else {
          try {
            const res = await fetch(url);
            const svgText = await res.text();
            if (svgText.includes('<svg')) {
              onAddSvg(svgText, 'Imported SVG');
            } else {
              onAddImage(url, 'Imported Object');
            }
          } catch {
            onAddImage(url, 'Imported Object');
          }
        }
      } else {
        onAddImage(url, 'Imported Image');
      }
      setUrlInput('');
    } catch (err: any) {
      setImportError('Failed to import object from link');
    } finally {
      setIsImportingUrl(false);
    }
  };

  return (
    <div className="flex flex-col h-full text-slate-200 overflow-y-auto p-3 space-y-4">
      {/* 1. Import by Link / URL */}
      <form onSubmit={handleImportUrl} className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl space-y-2">
        <div className="flex items-center space-x-1.5 text-xs font-semibold text-amber-300">
          <LinkIcon className="w-3.5 h-3.5 text-amber-400" />
          <span>Import Object by Link (PNG / SVG)</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste PNG / SVG direct URL here..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400 font-mono"
          />
          <button
            type="submit"
            disabled={isImportingUrl || !urlInput.trim()}
            className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold rounded-lg text-xs flex items-center space-x-1 transition-colors cursor-pointer"
          >
            {isImportingUrl ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
            <span>Import</span>
          </button>
        </div>
        {importError && (
          <span className="text-[10px] text-rose-400 block">{importError}</span>
        )}
      </form>

      {/* 2. Upload Box */}
      <div>
        <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-amber-500/40 hover:border-amber-400 bg-amber-500/5 hover:bg-amber-500/10 rounded-2xl cursor-pointer transition-colors text-center group">
          <UploadCloud className="w-8 h-8 text-amber-400 group-hover:scale-110 transition-transform mb-1.5" />
          <span className="text-xs font-semibold text-amber-300">Upload Your Photo</span>
          <span className="text-[10px] text-slate-400 mt-0.5">Supports JPG, PNG, WEBP</span>
          <input
            type="file"
            accept="image/png, image/jpeg, image/webp"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* User Uploaded Photos */}
      {userUploads.length > 0 && (
        <div className="space-y-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Your Uploads ({userUploads.length})
          </span>
          <div className="grid grid-cols-2 gap-2">
            {userUploads.map(photo => (
              <div
                key={photo.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/json', JSON.stringify({ type: 'image', url: photo.url, name: photo.name }));
                }}
                onClick={() => onAddImage(photo.url, photo.name)}
                className="group relative h-28 bg-slate-800 rounded-xl overflow-hidden border border-slate-700 hover:border-amber-400 cursor-pointer shadow transition-all hover:scale-[1.02]"
              >
                <img src={photo.url} alt={photo.name} className="w-full h-full object-cover pointer-events-none" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] text-white font-medium">
                  Insert Center
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sample Wedding Stock Photos */}
      <div className="space-y-2">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Wedding Photography & Assets
        </span>
        <div className="grid grid-cols-2 gap-2">
          {SAMPLE_PHOTOS.map(photo => (
            <div
              key={photo.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('application/json', JSON.stringify({ type: 'image', url: photo.url, name: photo.name }));
              }}
              onClick={() => onAddImage(photo.url, photo.name)}
              className="group relative h-28 bg-slate-800 rounded-xl overflow-hidden border border-slate-700 hover:border-amber-400 cursor-pointer shadow transition-all hover:scale-[1.02]"
            >
              <img src={photo.url} alt={photo.name} className="w-full h-full object-cover pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-1.5">
                <span className="text-[9px] text-amber-200 truncate font-serif">{photo.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

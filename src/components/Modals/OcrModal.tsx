import React, { useState } from 'react';
import { X, ScanText, UploadCloud, ArrowRight, Plus, Sparkles, Check, Wand2, Layers, Cpu } from 'lucide-react';
import { aiService, type CardExtractionResult } from '../../services/aiService';
import type { ExtractedBlock } from '../../services/ocrService';

interface OcrModalProps {
  onClose: () => void;
  onInsertTextBlock: (text: string, options?: any) => void;
  onInsertAllBlocks: (blocks: ExtractedBlock[]) => void;
  onLoadDecompiledCard?: (result: CardExtractionResult) => void;
}

export const OcrModal: React.FC<OcrModalProps> = ({
  onClose,
  onInsertTextBlock,
  onInsertAllBlocks,
  onLoadDecompiledCard
}) => {
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [ocrStatus, setOcrStatus] = useState<string>('');
  const [ocrProgress, setOcrProgress] = useState<number>(0);
  const [decompiledResult, setDecompiledResult] = useState<CardExtractionResult | null>(null);
  const [extractedBlocks, setExtractedBlocks] = useState<ExtractedBlock[]>([]);
  const [insertedIds, setInsertedIds] = useState<Set<string>>(new Set());

  const isAIConfigured = aiService.isConfigured();
  const aiSettings = aiService.getSettings();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setFilePreview(base64);

      setIsProcessing(true);
      setOcrProgress(5);
      setOcrStatus('Starting OCR engine...');
      try {
        const result = await aiService.decompileCardWithAI(base64, (pct, status) => {
          setOcrProgress(pct);
          setOcrStatus(status);
        });
        setDecompiledResult(result);

        // Convert canvas objects into selectable blocks
        const objects = result.canvasJson?.objects || [];
        const blocks: ExtractedBlock[] = objects
          .filter((o: any) => o.type === 'textbox')
          .map((o: any, idx: number) => ({
            id: o.id || `ocr-block-${idx}`,
            text: o.text,
            category: (o.name?.toLowerCase().includes('shlok') ? 'header'
              : o.name?.toLowerCase().includes('groom') || o.name?.toLowerCase().includes('bride') ? 'names'
              : o.name?.toLowerCase().includes('event') || o.name?.toLowerCase().includes('prog') ? 'date'
              : o.name?.toLowerCase().includes('venue') ? 'venue'
              : o.name?.toLowerCase().includes('darshan') || o.name?.toLowerCase().includes('host') ? 'rsvp'
              : 'body') as any,
            fontSize: o.fontSize || 18
          }));

        setExtractedBlocks(blocks);
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInsertSingle = (block: ExtractedBlock) => {
    onInsertTextBlock(block.text, {
      fontFamily: block.category === 'header' || block.category === 'names' ? "'Rozha One', serif" : "'Mukta', sans-serif",
      fontSize: block.fontSize,
      fill: '#000000',
      textAlign: 'center'
    });
    setInsertedIds(prev => new Set(prev).add(block.id));
  };

  const handleInsertAll = () => {
    if (decompiledResult && onLoadDecompiledCard) {
      onLoadDecompiledCard(decompiledResult);
    } else {
      onInsertAllBlocks(extractedBlocks);
    }
    onClose();
  };

  const handleLoadFullCard = () => {
    if (decompiledResult && onLoadDecompiledCard) {
      onLoadDecompiledCard(decompiledResult);
      onClose();
    } else {
      onInsertAllBlocks(extractedBlocks);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 text-slate-200 select-none">
      <div className="w-full max-w-4xl bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-purple-950 via-slate-900 to-amber-950 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
              <ScanText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-amber-300">
                AI Wedding Card & Lifafa Decompiler (CorelDraw Style OCR)
              </h3>
              <p className="text-[11px] text-slate-400">
                Upload card or lifafa photo → Convert to 100% moveable, editable text & shapes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* AI Status Badge */}
          <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-xs">
            <div className="flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span className="text-slate-300">
                AI Engine: <strong className="text-amber-300 uppercase">{aiSettings.provider} ({aiSettings.modelName})</strong>
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${isAIConfigured ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                {isAIConfigured ? 'Live AI Vision Active' : 'Smart Offline Press Mode'}
              </span>
            </div>
            {!isAIConfigured && (
              <span className="text-[11px] text-slate-400">
                Tip: Add free Gemini/OpenAI API key in Admin Hub for custom vision recognition
              </span>
            )}
          </div>

          {/* File Upload Box */}
          {!filePreview ? (
            <label className="flex flex-col items-center justify-center p-10 border-2 border-dashed border-amber-500/40 hover:border-amber-400 bg-amber-500/5 hover:bg-amber-500/10 rounded-2xl cursor-pointer transition-colors text-center group">
              <UploadCloud className="w-14 h-14 text-amber-400 group-hover:scale-110 transition-transform mb-3" />
              <span className="text-base font-bold text-amber-300">
                Upload Scanned Wedding Card / Lifafa Photo
              </span>
              <span className="text-xs text-slate-400 mt-1 max-w-md">
                Decompiles Hindi (देवनागरी), English, Bride/Groom, programs, and family RSVP into editable CorelDraw-style canvas layers
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left: Original Photo */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                <span className="text-xs font-semibold text-slate-300 block">
                  Original Card Photo
                </span>
                <div className="h-72 rounded-lg overflow-hidden bg-slate-900 flex items-center justify-center border border-slate-800">
                  <img
                    src={filePreview}
                    alt="Original Card"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              </div>

              {/* Right: Decompiled Layers */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 flex flex-col">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-300 flex items-center">
                    <Sparkles className="w-3.5 h-3.5 mr-1" />
                    Decompiled Objects ({extractedBlocks.length} Editable Layers)
                  </span>
                  {isProcessing && (
                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] text-amber-400 font-mono flex items-center">
                        <Wand2 className="w-3 h-3 mr-1 animate-spin text-amber-400" />
                        {ocrStatus || 'Processing...'} ({ocrProgress}%)
                      </span>
                    </div>
                  )}
                </div>

                {isProcessing && (
                  <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-yellow-300 h-full transition-all duration-300 rounded-full"
                      style={{ width: `${Math.max(5, ocrProgress)}%` }}
                    />
                  </div>
                )}

                <div className="flex-1 max-h-72 overflow-y-auto space-y-2 pr-1">
                  {extractedBlocks.map(block => {
                    const isAdded = insertedIds.has(block.id);

                    return (
                      <div
                        key={block.id}
                        className="p-2.5 bg-slate-900 border border-slate-700/80 rounded-lg flex items-center justify-between space-x-2"
                      >
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] text-amber-400/80 font-mono uppercase">
                            {block.category}
                          </span>
                          <p className="text-xs text-slate-200 font-serif truncate">
                            {block.text}
                          </p>
                        </div>

                        <button
                          onClick={() => handleInsertSingle(block)}
                          className={`p-1.5 rounded-lg text-xs font-medium transition-colors flex items-center space-x-1 ${
                            isAdded
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          }`}
                        >
                          {isAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Workflow Note */}
          <div className="bg-slate-800/40 border border-slate-700/60 p-3 rounded-xl flex items-center justify-center space-x-4 text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Photo / Scan</span>
            <ArrowRight className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-amber-300">AI Vision Parser</span>
            <ArrowRight className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-emerald-400">Moveable CorelDraw Layers</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          {filePreview ? (
            <button
              onClick={() => {
                setFilePreview(null);
                setExtractedBlocks([]);
                setDecompiledResult(null);
              }}
              className="text-xs text-slate-400 hover:text-white"
            >
              Upload Different Image
            </button>
          ) : <div />}

          <div className="flex items-center space-x-2.5 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-medium text-slate-300 transition-colors"
            >
              Cancel
            </button>

            {extractedBlocks.length > 0 && (
              <>
                <button
                  onClick={() => {
                    onInsertAllBlocks(extractedBlocks);
                    onClose();
                  }}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium rounded-xl text-xs border border-slate-700 transition-all cursor-pointer"
                  title="Insert extracted lines without borders"
                >
                  Insert Raw Text Only (केवल टेक्स्ट)
                </button>

                <button
                  onClick={handleLoadFullCard}
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-1.5 cursor-pointer"
                  title="Load the complete card design with same borders, shlok, and moveable editable layers"
                >
                  <Layers className="w-4 h-4 text-slate-950" />
                  <span>Import with Same Pattern & Design (समान डिज़ाइन व पैटर्न - 100% Editable)</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

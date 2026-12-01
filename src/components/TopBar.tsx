import React, { useState, useRef, useEffect } from 'react';
import {
  Undo2,
  Redo2,
  Download,
  Printer,
  Eye,
  Maximize2,
  Save,
  ShieldAlert,
  Sparkles,
  Share2,
  FileText,
  ChevronDown,
  FolderOpen,
  Plus,
  ScanText,
  FileDown,
  FileUp,
  Stamp,
  Wifi,
  WifiOff
} from 'lucide-react';
import type { DesignProject } from '../types/editor';
import { networkService, type NetworkStatus } from '../services/networkService';

interface TopBarProps {
  project: DesignProject;
  canUndo: boolean;
  canRedo: boolean;
  isSaving: boolean;
  lastSavedTime: string;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onOpenResize: () => void;
  onOpenPreview: () => void;
  onOpenExport: () => void;
  onPrint: () => void;
  onOpenAdmin: () => void;
  onOpenProof: () => void;
  onOpenOcr: () => void;
  onNewDesign: () => void;
  onOpenMyDesigns: () => void;
  onRenameTitle: (title: string) => void;
  onExportWcd?: () => void;
  onImportWcd?: (file: File) => void;
  onImportCdr?: (file: File) => void;
  onImportImagePdf?: (file: File) => void;
  onInsertJaladImprint?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  project,
  canUndo,
  canRedo,
  isSaving,
  lastSavedTime,
  onUndo,
  onRedo,
  onSave,
  onOpenResize,
  onOpenPreview,
  onOpenExport,
  onPrint,
  onOpenAdmin,
  onOpenProof,
  onOpenOcr,
  onNewDesign,
  onOpenMyDesigns,
  onRenameTitle,
  onExportWcd,
  onImportWcd,
  onImportCdr,
  onImportImagePdf,
  onInsertJaladImprint
}) => {
  const [showFileMenu, setShowFileMenu] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(project.title);
  const [netStatus, setNetStatus] = useState<NetworkStatus>(networkService.getStatus());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cdrFileInputRef = useRef<HTMLInputElement>(null);
  const imagePdfInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return networkService.subscribe(setNetStatus);
  }, []);

  const handleTitleSubmit = () => {
    setIsEditingTitle(false);
    if (titleInput.trim()) {
      onRenameTitle(titleInput.trim());
    } else {
      setTitleInput(project.title);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImportWcd) {
      onImportWcd(file);
    }
    // Reset input so same file can be reopened if desired
    if (e.target) e.target.value = '';
  };

  const handleCdrFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImportCdr) {
      onImportCdr(file);
    }
    if (e.target) e.target.value = '';
  };

  const handleImagePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImportImagePdf) {
      onImportImagePdf(file);
    }
    if (e.target) e.target.value = '';
  };

  return (
    <header className="h-14 bg-gradient-to-r from-purple-950 via-slate-900 to-rose-950 border-b border-amber-500/30 px-3 flex items-center justify-between shadow-lg select-none z-30 relative">
      {/* Hidden file input for opening .wcd project file from disk */}
      <input
        type="file"
        ref={fileInputRef}
        accept=".wcd,.json"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Hidden file input for opening CorelDraw .cdr file from disk */}
      <input
        type="file"
        ref={cdrFileInputRef}
        accept=".cdr"
        onChange={handleCdrFileChange}
        className="hidden"
      />

      {/* Hidden file input for opening JPEG, PNG, or PDF file from disk */}
      <input
        type="file"
        ref={imagePdfInputRef}
        accept=".jpg,.jpeg,.png,.webp,.pdf"
        onChange={handleImagePdfChange}
        className="hidden"
      />

      {/* Left: Brand Logo & File Navigation */}
      <div className="flex items-center space-x-3">
        {/* JALAD Brand Badge */}
        <div className="flex items-center space-x-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 flex items-center justify-center shadow-md shadow-amber-900/40">
            <Sparkles className="w-5 h-5 text-purple-950" />
          </div>
          <div className="hidden sm:block leading-tight">
            <span className="font-bold text-sm tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 font-serif">
              JALAD Wedding Card Designer
            </span>
            <span className="block text-[10px] text-amber-300/80 font-mono">
              जलद प्रिन्टर्स साकोदरा • Press Pro Edition
            </span>
          </div>
        </div>

        <div className="h-6 w-px bg-slate-700/60 mx-1 hidden sm:block" />

        {/* File Dropdown Menu */}
        <div className="relative">
          <button
            onClick={() => setShowFileMenu(!showFileMenu)}
            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-amber-400 mr-1" />
            <span>File</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {showFileMenu && (
            <div
              className="absolute left-0 mt-1 w-64 bg-slate-900/95 backdrop-blur-md border border-amber-500/30 rounded-xl shadow-2xl py-1.5 z-50 text-xs text-slate-200"
              onMouseLeave={() => setShowFileMenu(false)}
            >
              <button
                onClick={() => {
                  setShowFileMenu(false);
                  onNewDesign();
                }}
                className="w-full text-left px-3 py-2 flex items-center hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 mr-2 text-amber-400" />
                New Design (नया डिज़ाइन)
              </button>
              <button
                onClick={() => {
                  setShowFileMenu(false);
                  onOpenMyDesigns();
                }}
                className="w-full text-left px-3 py-2 flex items-center hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
              >
                <FolderOpen className="w-3.5 h-3.5 mr-2 text-amber-400" />
                Open Saved Designs (सहेजे गए)
              </button>
              <button
                onClick={() => {
                  setShowFileMenu(false);
                  onSave();
                }}
                className="w-full text-left px-3 py-2 flex items-center hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
              >
                <Save className="w-3.5 h-3.5 mr-2 text-emerald-400" />
                Save Design (Ctrl+S)
              </button>
              
              <div className="h-px bg-slate-800 my-1" />
              
              {/* Local Drive .wcd Project Save & Open */}
              <button
                onClick={() => {
                  setShowFileMenu(false);
                  if (onExportWcd) onExportWcd();
                }}
                className="w-full text-left px-3 py-2 flex items-center hover:bg-emerald-500/20 hover:text-emerald-300 transition-colors"
                title="Save project file (.wcd) directly to your computer local drive"
              >
                <FileDown className="w-3.5 h-3.5 mr-2 text-emerald-400" />
                <div>
                  <span className="font-semibold block">Save Project (.wcd to Local Drive)</span>
                  <span className="text-[10px] text-slate-400 block">कंप्यूटर डिस्क में सेव करें (.wcd)</span>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowFileMenu(false);
                  fileInputRef.current?.click();
                }}
                className="w-full text-left px-3 py-2 flex items-center hover:bg-cyan-500/20 hover:text-cyan-300 transition-colors"
                title="Open saved .wcd project file from your computer"
              >
                <FileUp className="w-3.5 h-3.5 mr-2 text-cyan-400" />
                <div>
                  <span className="font-semibold block">Open Project (.wcd from Local Drive)</span>
                  <span className="text-[10px] text-slate-400 block">कंप्यूटर से फाइल खोलें</span>
                </div>
              </button>

              {onImportCdr && (
                <button
                  onClick={() => {
                    setShowFileMenu(false);
                    cdrFileInputRef.current?.click();
                  }}
                  className="w-full text-left px-3 py-2 flex items-center hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
                  title="Import CorelDraw (.CDR) File into editable workspace"
                >
                  <Sparkles className="w-3.5 h-3.5 mr-2 text-amber-400" />
                  <div>
                    <span className="font-semibold block">Import CorelDraw (.CDR File)</span>
                    <span className="text-[10px] text-slate-400 block">कोरलड्रॉ .CDR फाइल खोलें (एडिटेबल)</span>
                  </div>
                </button>
              )}

              {onImportImagePdf && (
                <button
                  onClick={() => {
                    setShowFileMenu(false);
                    imagePdfInputRef.current?.click();
                  }}
                  className="w-full text-left px-3 py-2 flex items-center hover:bg-rose-500/20 hover:text-rose-300 transition-colors"
                  title="Import JPEG, PNG or PDF and decompile into 100% editable layers"
                >
                  <FileText className="w-3.5 h-3.5 mr-2 text-rose-400" />
                  <div>
                    <span className="font-semibold block">Import Image / PDF (फोटो / PDF)</span>
                    <span className="text-[10px] text-slate-400 block">सारे लेयर्स अलग करें (100% एडिटेबल)</span>
                  </div>
                </button>
              )}

              <div className="h-px bg-slate-800 my-1" />

              {/* Jalad Printers Sakodara Imprint */}
              {onInsertJaladImprint && (
                <button
                  onClick={() => {
                    setShowFileMenu(false);
                    onInsertJaladImprint();
                  }}
                  className="w-full text-left px-3 py-2 flex items-center hover:bg-amber-500/20 hover:text-amber-300 transition-colors text-amber-300 font-medium"
                >
                  <Stamp className="w-3.5 h-3.5 mr-2 text-amber-400" />
                  <span>[ जलद प्रिन्टर्स साकोदरा, 9982151938 ] छापें</span>
                </button>
              )}

              <div className="h-px bg-slate-800 my-1" />

              <button
                onClick={() => {
                  setShowFileMenu(false);
                  onOpenResize();
                }}
                className="w-full text-left px-3 py-2 flex items-center hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5 mr-2 text-amber-400" />
                Page Size & Lifafa (लिफाफा)
              </button>
              <button
                onClick={() => {
                  setShowFileMenu(false);
                  onOpenOcr();
                }}
                className="w-full text-left px-3 py-2 flex items-center hover:bg-amber-500/20 hover:text-amber-300 transition-colors"
              >
                <ScanText className="w-3.5 h-3.5 mr-2 text-amber-400" />
                AI Card OCR (फोटो से टेक्स्ट)
              </button>
            </div>
          )}
        </div>

        {/* Resize Preset Button */}
        <button
          onClick={onOpenResize}
          className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 transition-colors"
          title="Change Card Dimensions & Bleed"
        >
          <Maximize2 className="w-3 h-3 text-amber-400" />
          <span>{project.width} × {project.height} px</span>
          <span className="text-[10px] text-amber-400 font-mono bg-amber-400/10 px-1 rounded">
            {project.presetId.includes('5x7') ? '5×7"' : project.presetId.includes('a4') ? 'A4' : 'Custom'}
          </span>
        </button>

        {/* Undo / Redo */}
        <div className="flex items-center space-x-1 bg-slate-800/60 p-0.5 rounded-lg border border-slate-700/60">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`p-1.5 rounded-md transition-colors ${
              canUndo ? 'text-slate-200 hover:bg-white/10 hover:text-amber-300' : 'text-slate-600 cursor-not-allowed'
            }`}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={`p-1.5 rounded-md transition-colors ${
              canRedo ? 'text-slate-200 hover:bg-white/10 hover:text-amber-300' : 'text-slate-600 cursor-not-allowed'
            }`}
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Center: Editable Title & Autosave status */}
      <div className="hidden lg:flex items-center space-x-2">
        {isEditingTitle ? (
          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
            autoFocus
            className="bg-slate-800 border border-amber-400/50 rounded px-2 py-0.5 text-xs text-white focus:outline-none"
          />
        ) : (
          <button
            onClick={() => setIsEditingTitle(true)}
            className="text-xs font-medium text-slate-200 hover:text-amber-300 hover:underline max-w-xs truncate"
            title="Click to rename design"
          >
            {project.title}
          </button>
        )}

        <div className="flex items-center text-[10px] text-slate-400 space-x-1 bg-slate-800/40 px-2 py-0.5 rounded-full border border-slate-700/40">
          <div className={`w-1.5 h-1.5 rounded-full ${isSaving ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
          <span>{isSaving ? 'Saving...' : `Saved (${lastSavedTime})`}</span>
        </div>

        {/* Live Internet ON / OFF Toggle System */}
        <button
          onClick={() => {
            const newState = networkService.toggleInternet();
            // Optional quick notification
          }}
          className={`flex items-center space-x-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full border transition-all cursor-pointer shadow-sm ${
            netStatus.isOnline
              ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300 hover:bg-emerald-500/30 ring-1 ring-emerald-500/30'
              : 'bg-rose-500/20 border-rose-400/60 text-rose-300 hover:bg-rose-500/30 ring-1 ring-rose-500/30'
          }`}
          title={
            netStatus.isOnline
              ? `Internet is ON (${netStatus.latencyMs ? `${netStatus.latencyMs}ms` : 'Connected'}) - Cloud AI & Google Fonts active. Click to switch OFF (Offline Press Mode).`
              : 'Internet is OFF (Offline Press Mode) - Zero data used. Click to switch ON.'
          }
        >
          {netStatus.isOnline ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="font-bold">Net: ON</span>
              <span className="text-[9px] opacity-80">({netStatus.latencyMs ? `${netStatus.latencyMs}ms` : 'Cloud'})</span>
              <div className="w-3.5 h-2 bg-emerald-500 rounded-full flex items-center justify-end px-0.5 ml-1">
                <div className="w-1.5 h-1.5 bg-white rounded-full" />
              </div>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-rose-400" />
              <span className="font-bold">Net: OFF</span>
              <span className="text-[9px] opacity-80">(प्रेस मोड)</span>
              <div className="w-3.5 h-2 bg-slate-700 rounded-full flex items-center justify-start px-0.5 ml-1">
                <div className="w-1.5 h-1.5 bg-rose-400 rounded-full" />
              </div>
            </>
          )}
        </button>
      </div>

      {/* Right: Actions (Save, Preview, Proof, OCR, Download, Print, Admin) */}
      <div className="flex items-center space-x-1.5 sm:space-x-2">
        {/* Save button */}
        <button
          onClick={onSave}
          className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-800 border border-slate-700 transition-colors flex items-center space-x-1"
          title="Save Design to Local Database (Ctrl+S)"
        >
          <Save className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden md:inline">Save</span>
        </button>

        {/* Save .wcd to Computer Local Drive */}
        {onExportWcd && (
          <button
            onClick={onExportWcd}
            className="hidden sm:flex items-center space-x-1 p-1.5 sm:px-2.5 sm:py-1 rounded-lg text-xs font-medium text-emerald-300 hover:text-white bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/40 transition-colors"
            title="Download project (.wcd) directly to computer local drive"
          >
            <FileDown className="w-3.5 h-3.5 text-emerald-400" />
            <span>.wcd Save</span>
          </button>
        )}

        {/* Jalad Printers Sakodara Imprint Button */}
        {onInsertJaladImprint && (
          <button
            onClick={onInsertJaladImprint}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 hover:border-amber-400 shadow-sm transition-all"
            title="कार्ड/लिफाफे के नीचे [ जलद प्रिन्टर्स साकोदरा, 9982151938 ] छापें"
          >
            <Stamp className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-serif">जलद प्रिन्टर्स</span>
          </button>
        )}

        {/* OCR Tool */}
        <button
          onClick={onOpenOcr}
          className="hidden xl:flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-medium text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-colors"
          title="Extract Hindi/English text from photo into editable layers"
        >
          <ScanText className="w-3.5 h-3.5 text-amber-400" />
          <span>Card OCR</span>
        </button>

        {/* Client Proof */}
        <button
          onClick={onOpenProof}
          className="flex items-center space-x-1 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-medium text-purple-200 bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 transition-colors"
          title="Generate Client Proof & Review Link"
        >
          <Share2 className="w-3.5 h-3.5 text-purple-400" />
          <span className="hidden sm:inline">Client Proof</span>
        </button>

        {/* Preview */}
        <button
          onClick={onOpenPreview}
          className="flex items-center space-x-1 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-medium text-slate-200 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 transition-colors"
          title="Preview Final Wedding Card"
        >
          <Eye className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden sm:inline">Preview</span>
        </button>

        {/* Print */}
        <button
          onClick={onPrint}
          className="hidden sm:flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-200 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 transition-colors"
          title="Direct Print"
        >
          <Printer className="w-3.5 h-3.5 text-slate-300" />
          <span>Print</span>
        </button>

        {/* Download Menu Button */}
        <button
          onClick={onOpenExport}
          className="flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 shadow-md shadow-amber-500/20 transition-all transform active:scale-95"
          title="Download 300 DPI PNG, JPG, or Print-ready PDF"
        >
          <Download className="w-3.5 h-3.5 text-slate-950" />
          <span>Download</span>
        </button>

        {/* Admin Dashboard */}
        <button
          onClick={onOpenAdmin}
          className="flex items-center space-x-1 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-medium text-rose-300 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 transition-colors ml-1"
          title="Admin Manager (Fonts, Elements, Templates)"
        >
          <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
          <span className="hidden md:inline">Admin Hub</span>
        </button>
      </div>
    </header>
  );
};

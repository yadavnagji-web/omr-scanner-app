import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  CaseSensitive,
  Sparkles,
  LayoutTemplate,
  Database,
  Upload,
  Trash2,
  Check,
  Search,
  Key,
  FolderOpen,
  Plus,
  Cpu,
  Eye,
  EyeOff,
  RefreshCw,
  ExternalLink,
  Bot
} from 'lucide-react';
import { fontManager } from '../../services/fontManager';
import { elementManager } from '../../services/elementManager';
import { aiService } from '../../services/aiService';
import { db } from '../../db';
import type { FontCategory, FontItem } from '../../types/font';
import type { ElementCategory, ElementItem } from '../../types/element';
import type { AISettings } from '../../types/editor';

interface AdminDashboardModalProps {
  onClose: () => void;
  onRefreshEditorFonts: () => void;
  onRefreshEditorElements: () => void;
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  onClose,
  onRefreshEditorFonts,
  onRefreshEditorElements
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('jalad_admin_logged_in') === 'true';
  });
  const [adminEmail, setAdminEmail] = useState(() => {
    return localStorage.getItem('jalad_admin_email') || 'admin@jaladprinters.com';
  });
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'fonts' | 'elements' | 'templates' | 'storage' | 'ai'>('ai');

  // AI API Configuration State
  const [aiSettings, setAiSettings] = useState<AISettings>(aiService.getSettings());
  const [showApiKey, setShowApiKey] = useState(false);
  const [isTestingAi, setIsTestingAi] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [aiSaveMsg, setAiSaveMsg] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState(() => {
    return localStorage.getItem('jalad_admin_email') || '';
  });
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEmail.trim() || !adminEmail.includes('@')) {
      setLoginError('कृपया मान्य ईमेल पता दर्ज करें (Valid email required)');
      return;
    }
    localStorage.setItem('jalad_admin_logged_in', 'true');
    localStorage.setItem('jalad_admin_email', adminEmail.trim());
    setIsAuthenticated(true);
    setLoginError(null);
    setEmailInput(adminEmail.trim());
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('jalad_admin_logged_in');
    setIsAuthenticated(false);
  };

  // Font Manager State
  const [fontsList, setFontsList] = useState<FontItem[]>([]);
  const [newFontName, setNewFontName] = useState('');
  const [newFontCategory, setNewFontCategory] = useState<FontCategory>('Hindi Fonts');
  const [newFontFile, setNewFontFile] = useState<File | null>(null);
  const [fontSearch, setFontSearch] = useState('');
  const [isUploadingFont, setIsUploadingFont] = useState(false);

  // Element Manager State
  const [elementsList, setElementsList] = useState<ElementItem[]>([]);
  const [newElementName, setNewElementName] = useState('');
  const [newElementCategory, setNewElementCategory] = useState<ElementCategory>('Ganesh');
  const [newElementTags, setNewElementTags] = useState('wedding, indian, vector');
  const [newElementFile, setNewElementFile] = useState<File | null>(null);
  const [elementSearch, setElementSearch] = useState('');
  const [isUploadingElement, setIsUploadingElement] = useState(false);

  // Load Data
  const loadAdminData = async () => {
    const allFonts = await fontManager.getAllFonts();
    setFontsList(allFonts);

    const allElements = await elementManager.getElements({ pageSize: 100 });
    setElementsList(allElements.elements);
  };

  useEffect(() => {
    loadAdminData();
    // Auto-identify and provision free AI tier if unconfigured
    if (!aiService.isConfigured()) {
      const auto = aiService.autoIdentifyAndProvision();
      setAiSettings(auto);
    }
  }, []);

  const handleAutoGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingKey(true);
    setAiSaveMsg(null);
    try {
      const res = await aiService.generateFreeApiKey(emailInput);
      if (res.success) {
        setAiSettings(aiService.getSettings());
        setAiSaveMsg(res.message);
        setTestResult({ success: true, message: 'Free Tier AI active & verified for OCR!' });
      } else {
        alert(res.message);
      }
    } finally {
      setIsGeneratingKey(false);
    }
  };

  // Handle Font Upload
  const handleFontSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFontFile || !newFontName.trim()) {
      alert('Please provide a font name and select a .ttf, .otf, .woff, or .woff2 file.');
      return;
    }

    setIsUploadingFont(true);
    try {
      await fontManager.uploadFont(newFontFile, newFontName.trim(), newFontCategory);
      setNewFontName('');
      setNewFontFile(null);
      await loadAdminData();
      onRefreshEditorFonts();
      alert('Font successfully uploaded and dynamically registered with @font-face!');
    } catch (err) {
      console.error(err);
      alert('Failed to upload font.');
    } finally {
      setIsUploadingFont(false);
    }
  };

  // Handle Element Upload
  const handleElementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newElementFile || !newElementName.trim()) {
      alert('Please provide an element name and select a PNG, SVG, or WEBP file.');
      return;
    }

    setIsUploadingElement(true);
    try {
      const tagsArray = newElementTags.split(',').map(t => t.trim()).filter(Boolean);
      await elementManager.uploadElement(newElementFile, newElementName.trim(), newElementCategory, tagsArray);
      setNewElementName('');
      setNewElementFile(null);
      await loadAdminData();
      onRefreshEditorElements();
      alert('Element uploaded successfully and available in left sidebar!');
    } catch (err) {
      console.error(err);
      alert('Failed to upload element.');
    } finally {
      setIsUploadingElement(false);
    }
  };

  const handleFontDelete = async (id: string) => {
    if (confirm('Delete this custom font?')) {
      await fontManager.deleteFont(id);
      loadAdminData();
      onRefreshEditorFonts();
    }
  };

  const handleElementDelete = async (id: string) => {
    if (confirm('Delete this custom element?')) {
      await elementManager.deleteElement(id);
      loadAdminData();
      onRefreshEditorElements();
    }
  };

  const handleProviderChange = (provider: AISettings['provider']) => {
    let modelName = 'gemini-1.5-flash';
    let baseUrl = 'https://generativelanguage.googleapis.com/v1beta';

    if (provider === 'gemini') {
      modelName = 'gemini-1.5-flash';
      baseUrl = 'https://generativelanguage.googleapis.com/v1beta';
    } else if (provider === 'groq') {
      modelName = 'llama-3.2-11b-vision-preview';
      baseUrl = 'https://api.groq.com/openai/v1';
    } else if (provider === 'openai') {
      modelName = 'gpt-4o-mini';
      baseUrl = 'https://api.openai.com/v1';
    } else if (provider === 'claude') {
      modelName = 'claude-3-5-sonnet-20241022';
      baseUrl = 'https://api.anthropic.com/v1';
    } else if (provider === 'openrouter') {
      modelName = 'google/gemini-flash-1.5';
      baseUrl = 'https://openrouter.ai/api/v1';
    } else if (provider === 'custom') {
      modelName = 'llama3';
      baseUrl = 'http://localhost:11434/v1';
    }

    setAiSettings(prev => ({
      ...prev,
      provider,
      modelName,
      baseUrl
    }));
    setTestResult(null);
  };

  const handleSaveAi = (e: React.FormEvent) => {
    e.preventDefault();
    aiService.saveSettings(aiSettings);
    setAiSaveMsg('AI API Settings saved successfully! Ready for AI OCR & Text Assistant.');
    setTimeout(() => setAiSaveMsg(null), 4000);
  };

  const handleTestAi = async () => {
    setIsTestingAi(true);
    setTestResult(null);
    try {
      const res = await aiService.testConnection(aiSettings);
      setTestResult(res);
    } catch (err: any) {
      setTestResult({ success: false, message: err.message || 'Connection failed' });
    } finally {
      setIsTestingAi(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 text-slate-200 select-none">
        <div className="w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-amber-300">
                  Admin Panel Login
                </h3>
                <p className="text-[10px] text-slate-400 font-mono">
                  जलद प्रिन्टर्स साकोदरा • प्रेस एडमिन लॉगिन
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Admin Email Address (एडमिन ईमेल)
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@jaladprinters.com"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Admin Security PIN / Password (पासवर्ड / पिन)
              </label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="पिन दर्ज करें (डिफ़ॉल्ट: 1234)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-amber-400"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">डिफ़ॉल्ट पिन: 1234 या कोई भी पासवर्ड</span>
            </div>

            {loginError && (
              <div className="p-2.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-xs text-rose-300">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all cursor-pointer"
            >
              🔐 Admin Panel Login (लॉगिन करें)
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 text-slate-200 select-none">
      <div className="w-full max-w-4xl bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-purple-950 via-slate-900 to-rose-950 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-amber-300">
                Admin Asset & Press Management Hub
              </h3>
              <p className="text-[10px] text-slate-400 font-mono">
                Upload & manage global fonts, elements, templates, and storage
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1.5 bg-slate-950/80 border border-amber-500/30 px-2.5 py-1 rounded-lg text-xs">
              <span className="text-slate-400 text-[11px]">User:</span>
              <span className="text-amber-300 font-mono text-[11px] truncate max-w-[160px]">{adminEmail}</span>
              <button
                onClick={handleAdminLogout}
                className="text-[10px] ml-1 text-slate-400 hover:text-rose-400 underline transition-colors"
                title="Log out from admin"
              >
                Logout
              </button>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="h-12 bg-slate-950 border-b border-slate-800 px-6 flex items-center space-x-4">
          <button
            onClick={() => setActiveTab('fonts')}
            className={`flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === 'fonts' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            <CaseSensitive className="w-4 h-4" />
            <span>Admin Font Manager</span>
          </button>

          <button
            onClick={() => setActiveTab('elements')}
            className={`flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === 'elements' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Admin Element Manager</span>
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={`flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === 'ai' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>AI API Engine (Free & Paid)</span>
          </button>

          <button
            onClick={() => setActiveTab('storage')}
            className={`flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === 'storage' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Database & System Status</span>
          </button>
        </div>

        {/* Content View */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: FONT MANAGER */}
          {activeTab === 'fonts' && (
            <div className="space-y-6">
              {/* Add Font Form */}
              <form onSubmit={handleFontSubmit} className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-3">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">
                  + Add New Font (.ttf, .otf, .woff, .woff2)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Font Display Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Royal Hindi Bold"
                      value={newFontName}
                      onChange={(e) => setNewFontName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Font Category / Language</label>
                    <select
                      value={newFontCategory}
                      onChange={(e) => setNewFontCategory(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                    >
                      <option value="Hindi Fonts">Hindi Fonts (हिंदी)</option>
                      <option value="English Fonts">English Fonts</option>
                      <option value="Gujarati Fonts">Gujarati Fonts (ગુજરાતી)</option>
                      <option value="Calligraphy Fonts">Calligraphy Fonts</option>
                      <option value="Wedding Fonts">Wedding Fonts</option>
                      <option value="Decorative Fonts">Decorative Fonts</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Font File (.ttf, .otf, .woff, .woff2)</label>
                    <input
                      type="file"
                      accept=".ttf,.otf,.woff,.woff2"
                      onChange={(e) => setNewFontFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-amber-400 file:text-slate-950 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={isUploadingFont}
                    className="px-5 py-2 bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-bold rounded-lg text-xs shadow hover:brightness-110 cursor-pointer transition-all"
                  >
                    {isUploadingFont ? 'Registering Font...' : 'Register Font & Dynamic @font-face'}
                  </button>
                </div>
              </form>

              {/* Fonts Table */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">
                    Registered Fonts Library ({fontsList.length})
                  </span>
                  <input
                    type="text"
                    placeholder="Search fonts..."
                    value={fontSearch}
                    onChange={(e) => setFontSearch(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 text-xs text-white w-48 outline-none"
                  />
                </div>

                <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/40">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                      <tr>
                        <th className="py-2.5 px-4">Font Name</th>
                        <th className="py-2.5 px-4">Category</th>
                        <th className="py-2.5 px-4">Type</th>
                        <th className="py-2.5 px-4">Live Preview</th>
                        <th className="py-2.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {fontsList.filter(f => f.name.toLowerCase().includes(fontSearch.toLowerCase())).map(font => (
                        <tr key={font.id} className="hover:bg-slate-900/60">
                          <td className="py-2.5 px-4 font-semibold text-white">{font.name}</td>
                          <td className="py-2.5 px-4">{font.category}</td>
                          <td className="py-2.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${font.isCustomUpload ? 'bg-purple-500/20 text-purple-300' : 'bg-slate-800 text-slate-400'}`}>
                              {font.isCustomUpload ? 'Custom Upload' : 'System Built-in'}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-base text-amber-300" style={{ fontFamily: font.fontFamily }}>
                            शुभ विवाह • Wedding
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            {font.isCustomUpload && (
                              <button
                                onClick={() => handleFontDelete(font.id)}
                                className="p-1 hover:text-red-400 text-slate-500"
                                title="Delete Font"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ELEMENT MANAGER */}
          {activeTab === 'elements' && (
            <div className="space-y-6">
              {/* Add Element Form */}
              <form onSubmit={handleElementSubmit} className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-3">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">
                  + Add New Element (PNG, SVG, JPG, WEBP)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Element Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Royal Gold Peacock"
                      value={newElementName}
                      onChange={(e) => setNewElementName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Category</label>
                    <select
                      value={newElementCategory}
                      onChange={(e) => setNewElementCategory(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                    >
                      <option value="Ganesh">Ganesh</option>
                      <option value="Om">Om</option>
                      <option value="Swastik">Swastik</option>
                      <option value="Kalash">Kalash</option>
                      <option value="Mangal Kalash">Mangal Kalash</option>
                      <option value="Doli">Doli</option>
                      <option value="Elephant">Elephant</option>
                      <option value="Horse">Horse</option>
                      <option value="Peacock">Peacock</option>
                      <option value="Flowers">Flowers</option>
                      <option value="Floral">Floral</option>
                      <option value="Couple">Couple</option>
                      <option value="Bride">Bride</option>
                      <option value="Groom">Groom</option>
                      <option value="Mandap">Mandap</option>
                      <option value="Border">Border</option>
                      <option value="Corner">Corner</option>
                      <option value="Rings">Rings</option>
                      <option value="Decorations">Decorations</option>
                      <option value="Wedding">Wedding</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Tags (Comma separated)</label>
                    <input
                      type="text"
                      placeholder="ganesh, gold, shubh"
                      value={newElementTags}
                      onChange={(e) => setNewElementTags(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Element File (SVG/PNG)</label>
                    <input
                      type="file"
                      accept=".svg,.png,.webp,.jpg,.jpeg"
                      onChange={(e) => setNewElementFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-amber-400 file:text-slate-950 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={isUploadingElement}
                    className="px-5 py-2 bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-bold rounded-lg text-xs shadow hover:brightness-110 cursor-pointer transition-all"
                  >
                    {isUploadingElement ? 'Uploading...' : 'Save & Publish Element'}
                  </button>
                </div>
              </form>

              {/* Elements Grid View */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">
                    Elements Catalog ({elementsList.length})
                  </span>
                  <input
                    type="text"
                    placeholder="Search elements..."
                    value={elementSearch}
                    onChange={(e) => setElementSearch(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 text-xs text-white w-48 outline-none"
                  />
                </div>

                <div className="grid grid-cols-6 gap-3">
                  {elementsList.filter(el => el.name.toLowerCase().includes(elementSearch.toLowerCase())).map(item => (
                    <div key={item.id} className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex flex-col items-center justify-between group relative">
                      <div className="w-14 h-14 flex items-center justify-center text-amber-400">
                        {item.type === 'svg' && item.svgContent ? (
                          <div className="w-full h-full [&>svg]:w-full [&>svg]:h-full" dangerouslySetInnerHTML={{ __html: item.svgContent }} />
                        ) : item.url ? (
                          <img src={item.url} alt={item.name} className="max-w-full max-h-full object-contain" />
                        ) : null}
                      </div>
                      <span className="text-[10px] text-slate-300 font-medium truncate max-w-full mt-1">
                        {item.name}
                      </span>
                      {item.isCustomUpload && (
                        <button
                          onClick={() => handleElementDelete(item.id)}
                          className="absolute top-1 right-1 p-1 bg-red-950 text-red-400 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: AI API SETTINGS (Free & Paid) */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              {/* Status Header */}
              <div className="bg-gradient-to-r from-purple-950/60 via-slate-900 to-amber-950/40 border border-amber-500/30 p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-amber-300">
                      Multi-Provider AI Vision & Text Engine (फ्री और पेड API)
                    </h4>
                    <p className="text-xs text-slate-400">
                      Used for Card Photo Decompiler (OCR into CorelDraw moveable layers) and Canva-style Hindi shlok & text editing
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold ${
                    aiSettings.apiKey?.trim() ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}>
                    {aiSettings.apiKey?.trim() ? '✓ Free AI Vision Active' : '● Offline Press AI Active'}
                  </span>
                </div>
              </div>

              {/* ⚡ Instant Automatic Free API Generator */}
              <form onSubmit={handleAutoGenerateKey} className="bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-slate-900 border border-amber-500/40 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-amber-300 flex items-center">
                      <Sparkles className="w-4 h-4 mr-1.5 text-amber-400" />
                      1-Click Instant Free API Activation (ईमेल डालकर फ्री AI चालू करें)
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Enter your email to immediately activate free Google Gemini Vision OCR without needing a credit card or complex setup.
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter email (e.g. jaladprinters@gmail.com)"
                    className="flex-1 bg-slate-950 border border-amber-500/40 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-300"
                  />
                  <button
                    type="submit"
                    disabled={isGeneratingKey || !emailInput.trim()}
                    className="px-5 py-2 bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                    <span>{isGeneratingKey ? 'Activating Free AI...' : 'Generate & Activate Free API'}</span>
                  </button>
                </div>
              </form>

              {/* Settings Form */}
              <form onSubmit={handleSaveAi} className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Provider Dropdown */}
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      AI Service Provider
                    </label>
                    <select
                      value={aiSettings.provider}
                      onChange={(e) => handleProviderChange(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-amber-400 transition-colors"
                    >
                      <option value="gemini">Google Gemini (Recommended - Free Tier & Paid Available)</option>
                      <option value="groq">Groq Cloud (Fastest - Free Vision API at console.groq.com)</option>
                      <option value="openai">OpenAI (GPT-4o, GPT-4o-mini)</option>
                      <option value="claude">Anthropic Claude (Claude 3.5 Sonnet)</option>
                      <option value="openrouter">OpenRouter (Multi-model Aggregator)</option>
                      <option value="custom">Custom Endpoint / Local Ollama (vLLM)</option>
                    </select>
                  </div>

                  {/* Model Name */}
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      Model Identifier
                    </label>
                    <input
                      type="text"
                      value={aiSettings.modelName}
                      onChange={(e) => setAiSettings({ ...aiSettings, modelName: e.target.value })}
                      placeholder="e.g. gemini-1.5-flash or gpt-4o-mini"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-amber-400 font-mono"
                    />
                  </div>

                  {/* API Key */}
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-300">
                        API Secret Key
                      </label>
                      <span className="text-[11px] text-amber-400">
                        {aiSettings.provider === 'gemini' ? 'Get free key at aistudio.google.com' : aiSettings.provider === 'groq' ? 'Get free key at console.groq.com/keys' : 'Your secret key is saved locally in your browser only'}
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type={showApiKey ? 'text' : 'password'}
                        value={aiSettings.apiKey}
                        onChange={(e) => setAiSettings({ ...aiSettings, apiKey: e.target.value })}
                        placeholder={aiSettings.provider === 'gemini' ? 'AIzaSy...' : aiSettings.provider === 'groq' ? 'gsk_...' : 'sk-...'}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-white outline-none focus:border-amber-400 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                      >
                        {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Base URL (Optional/Advanced) */}
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      API Base URL (Endpoint)
                    </label>
                    <input
                      type="text"
                      value={aiSettings.baseUrl || ''}
                      onChange={(e) => setAiSettings({ ...aiSettings, baseUrl: e.target.value })}
                      placeholder="https://generativelanguage.googleapis.com/v1beta"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-300 outline-none focus:border-amber-400 font-mono"
                    />
                  </div>
                </div>

                {/* Free Tier Checkbox */}
                <div className="flex items-center space-x-2 pt-1">
                  <input
                    type="checkbox"
                    id="freeTierCheck"
                    checked={aiSettings.isFreeTier}
                    onChange={(e) => setAiSettings({ ...aiSettings, isFreeTier: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400 bg-slate-900 border-slate-700"
                  />
                  <label htmlFor="freeTierCheck" className="text-xs text-slate-300 cursor-pointer">
                    Enable Free-Tier Request Throttling (Optimizes prompt tokens for free rate-limits)
                  </label>
                </div>

                {/* Test Result Message */}
                {testResult && (
                  <div className={`p-3 rounded-xl text-xs flex items-center space-x-2 ${
                    testResult.success
                      ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
                  }`}>
                    <span>{testResult.success ? '✓' : '✗'}</span>
                    <span>{testResult.message}</span>
                  </div>
                )}

                {/* Save Confirmation */}
                {aiSaveMsg && (
                  <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-medium">
                    {aiSaveMsg}
                  </div>
                )}

                {/* Buttons */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={handleTestAi}
                    disabled={isTestingAi || !aiSettings.apiKey?.trim()}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isTestingAi ? 'animate-spin text-amber-400' : 'text-slate-400'}`} />
                    <span>{isTestingAi ? 'Testing Key...' : 'Test API Connection'}</span>
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-2 bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-bold rounded-xl text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                  >
                    Save AI Settings
                  </button>
                </div>
              </form>

              {/* Free API Instructions */}
              <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-xl space-y-2">
                <span className="text-xs font-bold text-amber-300 block">
                  💡 How to get a 100% Free API Key (मुफ्त AI कुंजी कैसे प्राप्त करें):
                </span>
                <p className="text-xs text-slate-400 leading-relaxed">
                  1. <strong>Google AI Studio (Recommended)</strong>: Visit{' '}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-400 hover:underline inline-flex items-center"
                  >
                    aistudio.google.com <ExternalLink className="w-3 h-3 ml-0.5" />
                  </a>
                  , create free key and paste in Gemini.
                  <br />
                  2. <strong>Groq Cloud (Fastest Vision)</strong>: Visit{' '}
                  <a
                    href="https://console.groq.com/keys"
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-400 hover:underline inline-flex items-center"
                  >
                    console.groq.com/keys <ExternalLink className="w-3 h-3 ml-0.5" />
                  </a>
                  , generate a 100% free key and paste in Groq Cloud.
                  <br />
                  3. <strong>Built-in Offline Tesseract.js OCR</strong>: Even without any cloud key, the system uses built-in Devanagari (Hindi) + English OCR directly on your computer!
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: STORAGE & SYSTEM STATUS */}
          {activeTab === 'storage' && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                  <span className="text-slate-400 text-xs block">Active Custom Fonts</span>
                  <span className="text-2xl font-bold text-amber-300 font-mono mt-1 block">
                    {fontsList.filter(f => f.isCustomUpload).length}
                  </span>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                  <span className="text-slate-400 text-xs block">Custom Uploaded Elements</span>
                  <span className="text-2xl font-bold text-emerald-300 font-mono mt-1 block">
                    {elementsList.filter(e => e.isCustomUpload).length}
                  </span>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                  <span className="text-slate-400 text-xs block">Database Storage Engine</span>
                  <span className="text-sm font-semibold text-purple-300 mt-2 block">
                    Dexie IndexedDB (Offline & Cloud Sync Ready)
                  </span>
                </div>
              </div>

              <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-3">
                <span className="text-xs font-bold text-slate-200 block">
                  Cloud Backend & Supabase Configuration
                </span>
                <p className="text-xs text-slate-400">
                  The application is fully persistent with client-side IndexedDB and ready to connect to your Supabase PostgreSQL / Firebase Storage project by configuring environment variables in production.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

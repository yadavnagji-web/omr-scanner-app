import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Save, 
  CheckCircle2, 
  RotateCcw, 
  Sliders, 
  Scale, 
  ArrowLeft, 
  ArrowRight 
} from 'lucide-react';
import { omrApi } from '../services/omrApi';
import type { SettingsData } from '../types/omr';
import { translations, type Language } from '../utils/translations';

interface SettingsModalProps {
  lang: Language;
  setLang: (lang: Language) => void;
  onSettingsSaved?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ lang, onSettingsSaved, onNavigateTab }) => {
  const t = translations[lang];

  const [settings, setSettings] = useState<SettingsData>({
    marks_correct: 1.0,
    negative_marks: 0.0,
    blank_marks: 0.0,
    pass_percentage: 40.0,
    total_questions: 100,
    thresholds: {
      emptyThreshold: 0.18,
      filledThreshold: 0.40,
      ambiguousThreshold: 0.28,
      confidenceThreshold: 70.0,
    }
  });

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await omrApi.getSettings();
      setSettings(data);
    } catch {
      // ignore
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);

    try {
      await omrApi.saveSettings(settings);
      setSuccessMsg('✓ मूल्यांकन सेटिंग्स और नियम सफलतापूर्वक सहेजे गए!');
      if (onSettingsSaved) onSettingsSaved();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setSettings({
      marks_correct: 1.0,
      negative_marks: 0.0,
      blank_marks: 0.0,
      pass_percentage: 40.0,
      total_questions: 100,
      thresholds: {
        emptyThreshold: 0.18,
        filledThreshold: 0.40,
        ambiguousThreshold: 0.28,
        confidenceThreshold: 70.0,
      }
    });
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="bg-white border border-sky-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Step 3: {t.settings} (मूल्यांकन नियम व कट-ऑफ)</h2>
            <p className="text-xs text-slate-500 font-medium">
              प्रति सही प्रश्न अंक, निगेटिव मार्किंग, न्यूनतम पासिंग प्रतिशत और बबल्स डार्कनेस सेटिंग्स।
            </p>
          </div>
        </div>

        <button
          onClick={handleResetDefaults}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 border border-slate-300 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center space-x-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Scoring Rules Section */}
        <div className="bg-white border border-sky-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-sky-100 text-xs font-extrabold text-slate-900 uppercase tracking-wider">
            <Scale className="w-4 h-4 text-blue-600" />
            <span>{t.scoringRules} (अंक निर्धारण)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-700 font-bold block mb-1">
                {t.marksPerCorrect}:
              </label>
              <input
                type="number"
                step="0.25"
                value={settings.marks_correct}
                onChange={(e) => setSettings({ ...settings, marks_correct: parseFloat(e.target.value) || 0 })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-blue-500"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Default: +1.0 mark</span>
            </div>

            <div>
              <label className="text-slate-700 font-bold block mb-1">
                {t.negativeMarks} (e.g. 0.25):
              </label>
              <input
                type="number"
                step="0.05"
                value={settings.negative_marks}
                onChange={(e) => setSettings({ ...settings, negative_marks: parseFloat(e.target.value) || 0 })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-blue-500"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Enter positive number (e.g. 0.25 for -0.25 penalty)</span>
            </div>

            <div>
              <label className="text-slate-700 font-bold block mb-1">
                {t.blankMarks}:
              </label>
              <input
                type="number"
                step="0.1"
                value={settings.blank_marks}
                onChange={(e) => setSettings({ ...settings, blank_marks: parseFloat(e.target.value) || 0 })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-blue-500"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Default: 0.0 marks</span>
            </div>

            <div>
              <label className="text-slate-700 font-bold block mb-1">
                {t.passThresholdPct}:
              </label>
              <input
                type="number"
                step="1"
                min="0"
                max="100"
                value={settings.pass_percentage}
                onChange={(e) => setSettings({ ...settings, pass_percentage: parseFloat(e.target.value) || 0 })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-blue-500"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Default: 40%</span>
            </div>
          </div>
        </div>

        {/* OMR Darkness Thresholds Section */}
        <div className="bg-white border border-sky-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-sky-100 text-xs font-extrabold text-slate-900 uppercase tracking-wider">
            <Sliders className="w-4 h-4 text-purple-600" />
            <span>{t.thresholdConfig} (सेंसर थ्रेशोल्ड)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-700 font-bold block mb-1">
                {t.emptyThreshold} (0.0 to 1.0):
              </label>
              <input
                type="number"
                step="0.02"
                min="0.05"
                max="0.5"
                value={settings.thresholds.emptyThreshold}
                onChange={(e) => setSettings({
                  ...settings,
                  thresholds: { ...settings.thresholds, emptyThreshold: parseFloat(e.target.value) || 0.18 }
                })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-blue-500"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Default: 0.18</span>
            </div>

            <div>
              <label className="text-slate-700 font-bold block mb-1">
                {t.filledThreshold} (0.0 to 1.0):
              </label>
              <input
                type="number"
                step="0.02"
                min="0.2"
                max="0.8"
                value={settings.thresholds.filledThreshold}
                onChange={(e) => setSettings({
                  ...settings,
                  thresholds: { ...settings.thresholds, filledThreshold: parseFloat(e.target.value) || 0.40 }
                })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-blue-500"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Default: 0.40</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-md shadow-blue-500/25 transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings (नियम सहेजें)'}</span>
          </button>
        </div>
      </form>

      {/* Guided Step Workflow Navigation */}
      <div className="bg-white border border-sky-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
        <button
          onClick={() => onNavigateTab && onNavigateTab('answer-key')}
          className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back: Step 2 - Answer Key (उत्तर कुंजी)</span>
        </button>

        <button
          onClick={() => onNavigateTab && onNavigateTab('scanner')}
          className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-blue-500/25 transition transform hover:-translate-y-0.5"
        >
          <span>Next: Step 4 - Scan OMR Sheets (शीट स्कैन करें)</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

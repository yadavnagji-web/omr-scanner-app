import React, { useState } from 'react';
import { 
  FileCheck, 
  ShieldCheck, 
  PhoneCall, 
  MapPin, 
  User, 
  CheckCircle2, 
  ArrowRight,
  BookOpen,
  Award,
  Sparkles
} from 'lucide-react';
import type { Language } from '../utils/translations';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenManual: () => void;
  lang: Language;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
  isOpen,
  onClose,
  onOpenManual,
  lang,
}) => {
  if (!isOpen) return null;

  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [countdown, setCountdown] = useState<number>(5);

  React.useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, onClose]);

  const handleProceed = () => {
    if (dontShowAgain) {
      localStorage.setItem('omr_welcome_dismissed', 'true');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-blue-500/40 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl relative my-auto animate-in fade-in zoom-in duration-300">
        {/* Glow ambient background effects */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Hero Banner */}
        <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 p-6 sm:p-8 border-b border-slate-800 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-xs font-semibold px-3 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            title="Close this screen"
          >
            ✕ Auto-closing in {countdown}s
          </button>

          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white p-1 shadow-2xl shadow-blue-500/40 mb-3 ring-4 ring-blue-500/20 overflow-hidden">
            <img src="/omr_logo.png" alt="OMR App Logo" className="w-full h-full object-contain" />
          </div>

          <div className="flex items-center justify-center space-x-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30 uppercase tracking-widest">
              ClassGrade Edition V2.0
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 tracking-tight">
            OMR Sheet Scanner
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-1 max-w-xl mx-auto">
            {lang === 'hi'
              ? 'हाई-स्पीड कंप्यूटर विज़न ओएमआर शीट मूल्यांकन डेस्कटॉप सॉफ्टवेयर'
              : 'High-Speed Computer Vision OMR Sheet Evaluation Desktop Software'}
          </p>
        </div>

        {/* Developer Attribution Card */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-amber-500/30 rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-amber-400" />
                <span className="text-xs uppercase font-extrabold tracking-wider text-amber-400">
                  Author & Developer Details / निर्माता विवरण
                </span>
              </div>
              <span className="text-[11px] font-semibold text-slate-400 bg-slate-800/80 px-2.5 py-0.5 rounded-full">
                Certified
              </span>
            </div>

            <div className="space-y-2 text-xs sm:text-sm text-slate-200">
              <div className="flex items-start space-x-2.5">
                <User className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 text-xs block">Lead Designer & Developer:</span>
                  <span className="font-bold text-white text-base tracking-wide">
                    NAGJI YADAV SAKODARA
                  </span>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 pt-1">
                <MapPin className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 text-xs block">Postal Address:</span>
                  <span className="text-slate-300 font-medium">
                    V SAKODARA, P CHIKHALI, D DUNGARPUR, RAJASTHAN, PIN 314030
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-2.5 pt-1">
                <PhoneCall className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <div>
                  <span className="text-slate-400 text-xs">Help & Support Helpline: </span>
                  <a href="tel:9982151938" className="font-bold text-emerald-400 hover:underline font-mono text-base ml-1">
                    9982151938
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* User Consent & System Permissions */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 text-xs space-y-3">
            <div className="flex items-center space-x-2 text-blue-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>User Consent & Offline Security Acceptance (स्वीकृति)</span>
            </div>
            <ul className="text-slate-300 space-y-1.5 list-disc list-inside">
              <li>100% Offline Local Processing: All OMR scans and student data remain securely on this PC.</li>
              <li>Per-page Multi-Sheet Checking: Handles 1 to 500+ page PDFs, evaluating 1 student OMR per page.</li>
              <li>Automated Student ID detection directly from OMR bubble rows 0-9 (no OCR required).</li>
              <li>Non-destructive visual overlays and automatic score recalculation upon manual edits.</li>
            </ul>

            <label className="flex items-center space-x-2.5 pt-2 text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
              />
              <span className="text-xs">Do not show this welcome screen on future launches (भविष्य में सीधा डैशबोर्ड खोलें)</span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              onClick={() => {
                onClose();
                onOpenManual();
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Open User Manual (उपयोगकर्ता मार्गदर्शिका)</span>
            </button>

            <button
              onClick={handleProceed}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-blue-600/30 transition transform hover:-translate-y-0.5"
            >
              <span>Accept & Launch OMR Scanner ({countdown}s)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

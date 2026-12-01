import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, Loader2, LogIn, Award } from 'lucide-react';
import { omrApi } from '../services/omrApi';

interface LoginScreenProps {
  onLoginSuccess: (email: string) => void;
  onOpenPublicResult: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, onOpenPublicResult }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await omrApi.login(email, password);
      localStorage.setItem('omr_admin_token', res.token);
      localStorage.setItem('omr_admin_email', res.email);
      onLoginSuccess(res.email);
    } catch (err: any) {
      setError(err.message || 'गलत ईमेल या पासवर्ड।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a1d37] via-[#123562] to-[#1a4980] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
        <div className="bg-gradient-to-r from-[#0d2a4a] to-[#174e8a] text-white p-6 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white p-1.5 shadow-lg mb-3">
            <img src="/omr_logo.png" alt="OMR Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-xl font-black tracking-tight">OMR Exam & Result System</h1>
          <p className="text-xs text-sky-200 mt-1">सुरक्षित एडमिन लॉगिन पोर्टल</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3.5 py-2.5 rounded-xl text-xs font-bold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Admin Email ID</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ईमेल आईडी दर्ज करें"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-sm font-semibold text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type={showPwd ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="पासवर्ड दर्ज करें"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-sm font-semibold text-slate-800"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            लॉगिन करें (Login)
          </button>

          <div className="pt-3 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={onOpenPublicResult}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              <Award className="w-4 h-4" />
              छात्र रिजल्ट व प्रशस्ति-पत्र देखें (Public Result Portal)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

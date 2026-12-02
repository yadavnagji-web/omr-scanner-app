import React, { useState } from 'react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  Award,
  UserPlus,
  User,
  Phone,
  FileSpreadsheet,
  Presentation,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  Download,
} from 'lucide-react';
import { omrApi } from '../services/omrApi';

interface LoginScreenProps {
  onLoginSuccess: (user: { email: string; role: 'admin' | 'user'; name?: string }) => void;
  onOpenPublicResult: () => void;
  onInstallApp?: () => void;
}

type AuthMode = 'login' | 'register' | 'forgot-email' | 'forgot-password';

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  onOpenPublicResult,
  onInstallApp,
}) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [slideUrl, setSlideUrl] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [recoveredAccounts, setRecoveredAccounts] = useState<{ name: string; email: string }[]>([]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setSuccessMsg(null);
    setRecoveredAccounts([]);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await omrApi.login(email, password);
      localStorage.setItem('omr_admin_token', res.token);
      localStorage.setItem('omr_admin_email', res.email);
      localStorage.setItem('omr_user_role', res.role);
      localStorage.setItem('omr_user_name', res.name || '');
      onLoginSuccess({ email: res.email, role: res.role, name: res.name });
    } catch (err: any) {
      setError(err.message || 'गलत ईमेल या पासवर्ड।');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await omrApi.register({
        name,
        email,
        mobile,
        password,
        sheet_url: sheetUrl,
        slide_url: slideUrl,
      });
      localStorage.setItem('omr_admin_token', res.token);
      localStorage.setItem('omr_admin_email', res.email);
      localStorage.setItem('omr_user_role', res.role);
      localStorage.setItem('omr_user_name', res.name || name);
      onLoginSuccess({ email: res.email, role: res.role, name: res.name || name });
    } catch (err: any) {
      setError(err.message || 'रजिस्ट्रेशन विफल रहा।');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRecoveredAccounts([]);
    setLoading(true);
    try {
      const res = await omrApi.forgotEmail(mobile);
      setRecoveredAccounts(res.accounts || []);
    } catch (err: any) {
      setError(err.message || 'कोई अकाउंट नहीं मिला।');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const res = await omrApi.forgotPassword(email, mobile, newPassword);
      setSuccessMsg(res.message || 'पासवर्ड सफलतापूर्वक बदल दिया गया।');
      setPassword('');
      setNewPassword('');
    } catch (err: any) {
      setError(err.message || 'पासवर्ड रीसेट विफल रहा।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a1d37] via-[#123562] to-[#1a4980] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
        <div className="bg-gradient-to-r from-[#0d2a4a] to-[#174e8a] text-white p-5 text-center relative">
          {onInstallApp && (
            <button
              type="button"
              onClick={onInstallApp}
              className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black shadow-md transition"
              title="Install OMR App"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
          )}
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white p-1.5 shadow-lg mb-2.5">
            <img src="/omr_logo.png" alt="OMR Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-xl font-black tracking-tight">OMR Exam &amp; Result System</h1>
          <p className="text-xs text-sky-200 mt-0.5">Smart OMR Scanning, Ranking &amp; Certificate Portal</p>
        </div>

        {(mode === 'login' || mode === 'register') && (
          <div className="grid grid-cols-2 bg-slate-100 p-1.5 mx-5 mt-5 rounded-xl">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2 rounded-lg text-xs font-black transition flex items-center justify-center gap-1.5 ${
                mode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Login (लॉगिन)
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2 rounded-lg text-xs font-black transition flex items-center justify-center gap-1.5 ${
                mode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Sign Up (नया अकाउंट)
            </button>
          </div>
        )}

        <div className="p-6 space-y-4">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3.5 py-2.5 rounded-xl text-xs font-bold">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Email ID (ईमेल आईडी)</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="अपनी ईमेल आईडी दर्ज करें"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-sm font-semibold text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Password (पासवर्ड)</label>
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

              <div className="flex items-center justify-between text-xs font-bold">
                <button
                  type="button"
                  onClick={() => switchMode('forgot-email')}
                  className="text-blue-600 hover:underline"
                >
                  Forgot Email?
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('forgot-password')}
                  className="text-blue-600 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                लॉगिन करें (Login)
              </button>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name / School Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="अपना नाम या संस्था का नाम"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email ID *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile No *</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="10-digit mobile"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password (min 6 chars) *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="कम से कम 6 अक्षर का पासवर्ड"
                    className="w-full pl-9 pr-9 py-2 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-xs font-semibold text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Your Google Sheet URL / ID *
                </label>
                <div className="relative">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={sheetUrl}
                    onChange={(e) => setSheetUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 focus:border-emerald-500 outline-none text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Your Google Slide Certificate URL (Optional)
                </label>
                <div className="relative">
                  <Presentation className="w-4 h-4 text-amber-600 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={slideUrl}
                    onChange={(e) => setSlideUrl(e.target.value)}
                    placeholder="https://docs.google.com/presentation/d/..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 focus:border-amber-500 outline-none text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                अकाउंट बनाएं (Register &amp; Login)
              </button>
            </form>
          )}

          {mode === 'forgot-email' && (
            <form onSubmit={handleForgotEmail} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-slate-800">Recover Email ID (ईमेल खोजें)</h2>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Registered Mobile Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="रजिस्टर्ड मोबाइल नंबर दर्ज करें"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-sm font-semibold text-slate-800"
                  />
                </div>
              </div>
              {recoveredAccounts.length > 0 && (
                <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 space-y-1.5">
                  <p className="text-xs font-black text-sky-900">मिले हुए अकाउंट:</p>
                  {recoveredAccounts.map((acc, idx) => (
                    <div key={idx} className="text-xs font-bold text-slate-700 flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-sky-100">
                      <span>{acc.name}</span>
                      <span className="text-blue-700 font-mono">{acc.email}</span>
                    </div>
                  ))}
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                ईमेल खोजें
              </button>
            </form>
          )}

          {mode === 'forgot-password' && (
            <form onSubmit={handleForgotPassword} className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-slate-800">Reset Password (नया पासवर्ड)</h2>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Registered Email ID</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ईमेल आईडी"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Registered Mobile No</label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="मोबाइल नंबर"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Password (min 6 chars)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="नया पासवर्ड दर्ज करें"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-xs font-semibold"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-sm flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                पासवर्ड बदलें (Reset Password)
              </button>
            </form>
          )}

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
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Search, Download, Award, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { omrApi, formatMarks } from '../services/omrApi';

interface PublicResultPageProps {
  onGoToAdmin?: () => void;
}

export const PublicResultPage: React.FC<PublicResultPageProps> = ({ onGoToAdmin }) => {
  const [rollNo, setRollNo] = useState('');
  const [loading, setLoading] = useState(false);
  const [student, setStudent] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const ownerEmail = new URLSearchParams(window.location.search).get('u') || undefined;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rollNo.trim()) return;
    setLoading(true);
    setError(null);
    setStudent(null);
    try {
      const res = await omrApi.getPublicResult(rollNo.trim(), ownerEmail);
      setStudent(res.student);
    } catch (err: any) {
      setError(err.message || 'Roll No नहीं मिला। कृपया सही रोल नंबर दर्ज करें।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e8f1f8] via-[#f4f8fc] to-[#e2eef8] flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#0d2a4a] via-[#123e6d] to-[#174e8a] text-white py-4 px-4 shadow-lg">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white p-1 flex-shrink-0">
              <img src="/omr_logo.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="font-black text-base sm:text-lg leading-tight">
                सामान्य ज्ञान प्रतियोगिता — रिजल्ट व प्रशस्ति-पत्र
              </h1>
              <p className="text-xs text-sky-200">डॉ. बी.आर. अम्बेडकर यादव युवा संगठन वागड़-चौरासी</p>
            </div>
          </div>
          {onGoToAdmin && (
            <button
              onClick={onGoToAdmin}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1 flex-shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Admin
            </button>
          )}
        </div>
      </header>

      {/* Main Search Box */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-5">
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-5 space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-black text-slate-900">अपना परीक्षा परिणाम व प्रमाण-पत्र देखें</h2>
            <p className="text-xs text-slate-500">कृपया अपना रोल नंबर (Roll No) नीचे दर्ज करें</p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              placeholder="रोल नंबर दर्ज करें (उदा. 1001)"
              className="flex-1 px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-sm font-bold text-slate-900"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow flex items-center justify-center gap-2 transition"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              रिजल्ट देखें
            </button>
          </form>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-bold text-center">
              {error}
            </div>
          )}
        </div>

        {/* Result Card */}
        {student && (
          <div className="bg-white rounded-3xl shadow-xl border-2 border-emerald-400 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2 font-black text-sm">
                <CheckCircle2 className="w-5 h-5" />
                परीक्षा परिणाम (Result Verified)
              </div>
              <span className="bg-white/20 px-3 py-0.5 rounded-full text-xs font-black">
                Roll No: {student.roll_no}
              </span>
            </div>

            <div className="p-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase">छात्र / छात्रा का नाम</div>
                  <div className="text-base font-black text-slate-900">{student.name}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase">पिता / पति का नाम</div>
                  <div className="text-sm font-bold text-slate-700">{student.father_name || '-'}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase">गाँव / पता</div>
                  <div className="text-sm font-bold text-slate-700">{student.village || '-'}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase">स्तर (Level)</div>
                  <div className="text-xs font-extrabold text-blue-700">{student.level || '-'}</div>
                </div>
              </div>

              {/* Marks & Rank Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-slate-100 border border-slate-200 rounded-2xl p-3">
                  <div className="text-[11px] font-bold text-slate-500">कुल अंक (Total)</div>
                  <div className="text-xl font-black text-slate-800">
                    {formatMarks(student.total_marks || 300)}
                  </div>
                </div>
                <div className="bg-blue-600 text-white rounded-2xl p-3 shadow">
                  <div className="text-[11px] font-bold opacity-85">प्राप्तांक (Marks)</div>
                  <div className="text-xl font-black">
                    {formatMarks(student.marks)}
                  </div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
                  <div className="text-[11px] font-bold text-emerald-700">प्रतिशत (%)</div>
                  <div className="text-xl font-black text-emerald-700">
                    {student.percentage !== null && student.percentage !== undefined
                      ? `${formatMarks(student.percentage)}%`
                      : '-'}
                  </div>
                </div>
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3">
                  <div className="text-[11px] font-bold text-amber-700">रैंक (Rank)</div>
                  <div className="text-xl font-black text-amber-600">
                    {student.rank ? `#${student.rank}` : '-'}
                  </div>
                </div>
              </div>

              {(student.correct !== null && student.correct !== undefined) && (
                <div className="text-center text-xs font-bold text-slate-600 bg-slate-50 py-2 rounded-xl border border-slate-200">
                  सही प्रश्न (Right): <span className="text-emerald-700">{student.correct}</span> &nbsp;|&nbsp;
                  गलत प्रश्न (Wrong): <span className="text-rose-700">{student.wrong ?? 0}</span>
                </div>
              )}

              <a
                href={omrApi.getCertificateDownloadUrl(student.roll_no, ownerEmail)}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition"
              >
                <Download className="w-5 h-5" />
                प्रशस्ति-पत्र डाउनलोड करें (Download Certificate PDF)
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

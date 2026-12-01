import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Search, 
  Filter, 
  Eye, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  RefreshCw,
  ArrowDownCircle
} from 'lucide-react';
import type { ScanResult } from '../types/omr';
import { translations, type Language } from '../utils/translations';
import { downloadExportFile } from '../utils/fileDownloader';

interface ResultsTableProps {
  results: ScanResult[];
  onSelectResult: (result: ScanResult) => void;
  onOpenCorrection: (result: ScanResult) => void;
  onDeleteResult: (id: number) => void;
  onRefresh: () => void;
  onClearAll: () => void;
  lang: Language;
}

export const ResultsTable: React.FC<ResultsTableProps> = ({
  results,
  onSelectResult,
  onOpenCorrection,
  onDeleteResult,
  onRefresh,
  onClearAll,
  lang,
}) => {
  const t = translations[lang];

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SUCCESS' | 'REVIEW' | 'FAIL'>('ALL');
  const [excelState, setExcelState] = useState<'idle' | 'downloading' | 'downloaded'>('idle');
  const [csvState, setCsvState] = useState<'idle' | 'downloading' | 'downloaded'>('idle');

  const handleExportExcel = async () => {
    setExcelState('downloading');
    const ok = await downloadExportFile('/api/export/excel', 'OMR_Scan_Results.xlsx');
    if (ok) {
      setExcelState('downloaded');
      setTimeout(() => setExcelState('idle'), 3500);
    } else {
      setExcelState('idle');
    }
  };

  const handleExportCsv = async () => {
    setCsvState('downloading');
    const ok = await downloadExportFile('/api/export/csv', 'OMR_Scan_Results.csv');
    if (ok) {
      setCsvState('downloaded');
      setTimeout(() => setCsvState('idle'), 3500);
    } else {
      setCsvState('idle');
    }
  };

  const filtered = results.filter((r) => {
    const matchesSearch =
      r.student_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.student_class?.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (statusFilter === 'REVIEW') return r.status === 'REVIEW';
    if (statusFilter === 'SUCCESS') return r.passed;
    if (statusFilter === 'FAIL') return !r.passed && r.status !== 'REVIEW';
    return true;
  });

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Top Toolbar */}
      <div className="bg-white border border-sky-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-black text-slate-900">{t.results} ({results.length} शीट्स)</h2>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            विद्यार्थी के नाम या रोल नंबर पर क्लिक करके स्कैन की गई मूल OMR शीट का मूल्यांकन देखें।
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportExcel}
            disabled={excelState === 'downloading'}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition disabled:opacity-50"
            title="Save Results as Microsoft Excel Worksheet (*.xlsx)"
          >
            {excelState === 'downloading' ? (
              <>
                <ArrowDownCircle className="w-3.5 h-3.5 animate-bounce" />
                <span>Downloading...</span>
              </>
            ) : excelState === 'downloaded' ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                <span>Downloaded! (सफल)</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>{t.exportExcel}</span>
              </>
            )}
          </button>

          <button
            onClick={handleExportCsv}
            disabled={csvState === 'downloading'}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-black bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 shadow-sm transition disabled:opacity-50"
            title="Save Results as CSV (*.csv)"
          >
            {csvState === 'downloading' ? (
              <>
                <ArrowDownCircle className="w-3.5 h-3.5 animate-bounce" />
                <span>Downloading...</span>
              </>
            ) : csvState === 'downloaded' ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-700" />
                <span>Downloaded! (सफल)</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>{t.exportCsv}</span>
              </>
            )}
          </button>

          <button
            onClick={onRefresh}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 transition"
            title="Refresh List"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {results.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm('क्या आप सभी परिणाम रिकॉर्ड्स हटाना चाहते हैं?')) {
                  onClearAll();
                }
              }}
              className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 transition"
              title="Clear All Results"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-sky-200 rounded-2xl p-3 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by ID, Name or Class..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold focus:bg-white focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1.5 self-start sm:self-auto overflow-x-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400 mr-1 hidden sm:block" />
          {[
            { id: 'ALL', label: 'All Results' },
            { id: 'REVIEW', label: `Needs Review (${results.filter(r => r.status === 'REVIEW').length})` },
            { id: 'SUCCESS', label: 'Passed' },
            { id: 'FAIL', label: 'Failed' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id as any)}
              className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                statusFilter === f.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Results Table */}
      <div className="bg-white border border-sky-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-sky-50/80 text-xs uppercase text-slate-600 font-extrabold border-b border-sky-100">
              <tr>
                <th className="py-3 px-3.5">#</th>
                <th className="py-3 px-3.5">{t.studentId}</th>
                <th className="py-3 px-3.5">{t.name}</th>
                <th className="py-3 px-3.5">{t.class}</th>
                <th className="py-3 px-3.5 text-center">{t.correct}</th>
                <th className="py-3 px-3.5 text-center">{t.wrong}</th>
                <th className="py-3 px-3.5 text-center">{t.blank}</th>
                <th className="py-3 px-3.5 text-center">{t.multiple}</th>
                <th className="py-3 px-3.5 text-center">{t.score}</th>
                <th className="py-3 px-3.5 text-center">{t.percentage}</th>
                <th className="py-3 px-3.5 text-center">{t.status}</th>
                <th className="py-3 px-3.5 text-right">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100 text-xs">
              {filtered.length > 0 ? (
                filtered.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-sky-50/50 transition">
                    <td className="py-3 px-3.5 text-slate-400 font-mono">{idx + 1}</td>
                    <td className="py-3 px-3.5 font-mono font-bold text-blue-700">{r.student_id}</td>
                    <td className="py-3 px-3.5 font-bold text-slate-900">{r.student_name}</td>
                    <td className="py-3 px-3.5 text-slate-600 font-medium">{r.student_class}</td>
                    <td className="py-3 px-3.5 text-center font-black text-emerald-600">{r.correct}</td>
                    <td className="py-3 px-3.5 text-center font-black text-rose-600">{r.wrong}</td>
                    <td className="py-3 px-3.5 text-center text-slate-500 font-semibold">{r.blank}</td>
                    <td className="py-3 px-3.5 text-center text-slate-500 font-semibold">{r.multiple}</td>
                    <td className="py-3 px-3.5 text-center font-black text-slate-900">{r.score}</td>
                    <td className="py-3 px-3.5 text-center font-black text-slate-700">{r.percentage}%</td>
                    <td className="py-3 px-3.5 text-center">
                      {r.status === 'REVIEW' ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold border border-amber-300">
                          <AlertTriangle className="w-3 h-3" />
                          <span>{t.needsReviewBadge}</span>
                        </span>
                      ) : r.passed ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-300">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{t.pass}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold border border-rose-300">
                          <XCircle className="w-3 h-3" />
                          <span>{t.fail}</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3.5 text-right whitespace-nowrap space-x-1.5">
                      <button
                        onClick={() => onSelectResult(r)}
                        className="p-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-800 transition"
                        title={t.viewSheet}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => onOpenCorrection(r)}
                        className="p-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800 transition"
                        title={t.review}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => onDeleteResult(r.id)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-700 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={12} className="py-12 text-center text-slate-400">
                    <FileSpreadsheet className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <p className="font-bold text-slate-600">कोई OMR परिणाम उपलब्ध नहीं है</p>
                    <p className="text-xs text-slate-400 mt-0.5">शीट स्कैन करने के बाद परिणाम यहाँ दिखाई देंगे।</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

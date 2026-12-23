import React, { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Trophy,
  Download,
  RefreshCw,
  FileSpreadsheet,
  Award,
  CheckCircle2,
  AlertCircle,
  Upload,
  Loader2,
  FileText,
  Link2,
  Copy,
  Presentation,
  Pencil,
  Trash2,
  X,
  Users
} from 'lucide-react';
import { omrApi, formatMarks } from '../services/omrApi';

const APPS_SCRIPT_CODE = `function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets();
  var sheetByGid = {};
  var rollMap = {};
  sheets.forEach(function(sheet) {
    sheetByGid[String(sheet.getSheetId())] = sheet;
    var values = sheet.getDataRange().getValues();
    for (var i = 0; i < values.length; i++) {
      var r = String(values[i][1] || "").trim();
      if (r && !rollMap[r]) rollMap[r] = { sheet: sheet, row: i + 1 };
    }
  });
  var updated = 0;
  (data.rows || []).forEach(function(item) {
    var target = null;
    if (item.sheet_gid && item.row_index && sheetByGid[String(item.sheet_gid)]) {
      target = { sheet: sheetByGid[String(item.sheet_gid)], row: Number(item.row_index) };
    } else {
      target = rollMap[String(item.roll_no).trim()] || rollMap[String(item.original_roll_no || "").trim()];
    }
    if (target && target.row > 0) {
      // ONLY updates Result columns N to T (14 to 20); existing data A to M is untouched!
      target.sheet.getRange(target.row, 14, 1, 7).setValues([[
        item.total_marks || 300,
        item.marks !== undefined ? item.marks : "",
        item.correct !== undefined ? item.correct : "",
        item.wrong !== undefined ? item.wrong : "",
        item.percentage !== undefined ? item.percentage : "",
        item.rank !== undefined ? item.rank : "",
        item.scan_status || "SCANNED"
      ]]);
      updated++;
    }
  });
  return ContentService.createTextOutput(JSON.stringify({ ok: true, updated: updated }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

interface RankingAndSearchPortalProps {
  userRole?: 'admin' | 'user';
  userEmail?: string;
}

export const RankingAndSearchPortal: React.FC<RankingAndSearchPortalProps> = ({
  userRole = 'user',
  userEmail = '',
}) => {
  const isAdmin = userRole === 'admin';
  const [sheetStatus, setSheetStatus] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // Ranking & Toppers
  const [generatingRank, setGeneratingRank] = useState(false);
  const [toppersByLevel, setToppersByLevel] = useState<Record<string, any[]>>({});
  const [topperPdfUrl, setTopperPdfUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Search by Roll No
  const [searchRoll, setSearchRoll] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchedStudent, setSearchedStudent] = useState<any>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Sheet Write Setup (Apps Script URL + Admin-only Manual Sheet & Credentials)
  const [showCredBox, setShowCredBox] = useState(false);
  const [appsScriptInput, setAppsScriptInput] = useState('');
  const [savingScript, setSavingScript] = useState(false);
  const [uploadingCreds, setUploadingCreds] = useState(false);
  const [manualSheetUrl, setManualSheetUrl] = useState('');
  const [savingManualSheet, setSavingManualSheet] = useState(false);

  // Dynamic Slide Template Link (Admin only)
  const [slideUrl, setSlideUrl] = useState('');
  const [savingSlide, setSavingSlide] = useState(false);

  // Admin: Registered Users
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Edit Topper / Student Modal
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Level-wise filter & search for Registered Students
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [studentQuery, setStudentQuery] = useState<string>('');

  const publicResultUrl =
    isAdmin || !userEmail
      ? `${window.location.origin}/?page=result`
      : `${window.location.origin}/?page=result&u=${encodeURIComponent(userEmail)}`;

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [st, stuRes, slideInfo] = await Promise.all([
        omrApi.getSheetStatus(),
        omrApi.getSheetStudents(true).catch(() => omrApi.getSheetStudents(false)),
        omrApi.getCertificateTemplateInfo().catch(() => null),
      ]);
      setSheetStatus(st);
      if (st?.apps_script_url) setAppsScriptInput(st.apps_script_url);
      if (slideInfo?.slide_url) setSlideUrl(slideInfo.slide_url);
      setStudents(stuRes.students || []);
      if (isAdmin) {
        omrApi.getAdminUsers().then((r) => setAdminUsers(r.users || [])).catch(() => {});
      }

      const grouped: Record<string, any[]> = {};
      for (const s of stuRes.students || []) {
        if (s.rank && [1, 2, 3].includes(Number(s.rank))) {
          const lvl = s.level || 'DEFAULT';
          if (!grouped[lvl]) grouped[lvl] = [];
          grouped[lvl].push(s);
        }
      }
      for (const lvl of Object.keys(grouped)) {
        grouped[lvl].sort((a, b) => Number(a.rank) - Number(b.rank));
      }
      setToppersByLevel(grouped);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSyncSheet = async () => {
    setSyncing(true);
    setStatusMessage(null);
    try {
      const res: any = await omrApi.syncSheet();
      const dupNote = res.duplicates_count > 0
        ? ` (${res.duplicates_count} डुप्लिकेट रोल नं. ऑटो-अपडेट किए गए)`
        : '';
      setStatusMessage(`✅ Google Sheet से सभी ${res.synced} छात्रों का डेटा सिंक हो गया${dupNote}।`);
      await loadAll();
    } catch (err: any) {
      setStatusMessage(`❌ सिंक त्रुटि: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleGenerateRanking = async () => {
    setGeneratingRank(true);
    setStatusMessage(null);
    try {
      const res = await omrApi.generateRanking();
      setToppersByLevel(res.toppers_by_level || {});
      setTopperPdfUrl(res.topper_pdf_url);
      const syncMsg = res.google_sheet_sync?.pushed
        ? 'Google Sheet में भी रैंक अपडेट हो गई।'
        : 'लोकल डेटाबेस में रैंक बन गई (Google Sheet में ऑटो-सेव हेतु ऊपर Apps Script URL या credentials.json सेट करें)।';
      setStatusMessage(`🏆 ${res.total_ranked} छात्रों की रैंकिंग (${res.levels_count} Level) तैयार हो गई! ${syncMsg}`);
      await loadAll();
    } catch (err: any) {
      setStatusMessage(`❌ रैंकिंग त्रुटि: ${err.message}`);
    } finally {
      setGeneratingRank(false);
    }
  };

  const handleSearchRoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchRoll.trim()) return;
    setSearching(true);
    setSearchError(null);
    setSearchedStudent(null);
    try {
      const res = await omrApi.searchStudentByRoll(searchRoll.trim());
      setSearchedStudent(res.student);
    } catch (err: any) {
      setSearchError(err.message || 'Roll No नहीं मिला।');
    } finally {
      setSearching(false);
    }
  };

  const handleSaveAppsScript = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingScript(true);
    try {
      await omrApi.setAppsScriptUrl(appsScriptInput);
      setStatusMessage('✅ Google Apps Script URL सेव हो गया! अब हर स्कैन व रैंकिंग सीधे Google Sheet में अपडेट होगी।');
      setShowCredBox(false);
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingScript(false);
    }
  };

  const handleCredUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCreds(true);
    try {
      const res = await omrApi.uploadGoogleCredentials(file);
      setStatusMessage(`✅ Service Account (${res.service_account_email}) सेव हो गया! कृपया अपनी Google Sheet इस ईमेल पर Editor के रूप में Share करें।`);
      setShowCredBox(false);
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploadingCreds(false);
    }
  };

  const handleSaveSlideTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideUrl.trim()) return;
    setSavingSlide(true);
    try {
      const res = await omrApi.setCertificateTemplate(slideUrl.trim());
      setSlideUrl(res.slide_url);
      setStatusMessage('✅ नया Google Slide Certificate टेम्पलेट सफलतापूर्वक अपडेट हो गया!');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingSlide(false);
    }
  };

  const handleSaveEditStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setSavingEdit(true);
    try {
      const res = await omrApi.updateSheetStudent(editingStudent.roll_no, {
        name: editingStudent.name,
        father_name: editingStudent.father_name,
        village: editingStudent.village,
        level: editingStudent.level,
        marks: editingStudent.marks !== '' && editingStudent.marks !== null ? Number(editingStudent.marks) : undefined,
        rank: editingStudent.rank !== '' && editingStudent.rank !== null ? Number(editingStudent.rank) : undefined,
      });
      setTopperPdfUrl(res.topper_pdf_url || null);
      setStatusMessage(`✅ Roll No ${editingStudent.roll_no} का डेटा व Topper List अपडेट हो गई!`);
      setEditingStudent(null);
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteTopperResult = async (rollNo: string, name: string) => {
    if (!window.confirm(`क्या आप Roll No ${rollNo} (${name}) के अंक व रैंक Topper List से हटाना चाहते हैं? (छात्र का पंजीकरण डेटा सुरक्षित रहेगा)`)) {
      return;
    }
    try {
      const res = await omrApi.deleteSheetStudentResult(rollNo);
      setTopperPdfUrl(res.topper_pdf_url || null);
      setStatusMessage(`🗑️ Roll No ${rollNo} को Topper/Result सूची से हटा दिया गया।`);
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Top Google Sheet & Action Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-emerald-600 text-white rounded-xl flex-shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                Google Sheet रिजल्ट, रैंकिंग व सर्टिफिकेट पोर्टल
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                {sheetStatus?.write_enabled ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Live Google Sheet Write Active ({sheetStatus.write_method})
                  </span>
                ) : (
                  <button
                    onClick={() => setShowCredBox(!showCredBox)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800 hover:bg-amber-200 transition"
                  >
                    <AlertCircle className="w-3.5 h-3.5" /> Google Sheet में डेटा भेजने के लिए Setup करें (Click)
                  </button>
                )}
                <span className="text-xs text-slate-500 font-semibold">
                  कुल छात्र: {students.length}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleSyncSheet}
              disabled={syncing}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              Sync Sheet
            </button>

            <button
              onClick={handleGenerateRanking}
              disabled={generatingRank}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-xs shadow flex items-center gap-1.5 transition"
            >
              {generatingRank ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trophy className="w-4 h-4" />}
              Generate Result & Ranking
            </button>

            {(topperPdfUrl || Object.keys(toppersByLevel).length > 0) && (
              <a
                href={topperPdfUrl || '/uploads/topper_list_all_levels.pdf'}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow flex items-center gap-1.5 transition"
              >
                <FileText className="w-4 h-4" />
                Topper List PDF
              </a>
            )}
          </div>
        </div>

        {statusMessage && (
          <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold">
            {statusMessage}
          </div>
        )}

        {showCredBox && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-xs text-amber-950 space-y-3">
            <div className="font-black text-sm">Google Sheet में डेटा भेजने के 2 आसान तरीके (पुराना डेटा A:M सुरक्षित रहेगा):</div>
            <div className="bg-white rounded-xl p-3 border border-amber-200 space-y-2">
              <div className="font-bold text-slate-900">तरीका 1 (सबसे आसान — Google Apps Script Web App):</div>
              <ol className="list-decimal pl-5 space-y-1 text-slate-700">
                <li>अपनी Google Sheet खोलें ➔ <b>Extensions &gt; Apps Script</b> पर जाएं।</li>
                <li>नीचे दिया कोड पेस्ट करके <b>Deploy &gt; New Deployment &gt; Web app</b> (Who has access: <b>Anyone</b>) पर Deploy करें।</li>
                <li>मिला हुआ Web App URL नीचे पेस्ट करें:</li>
              </ol>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { navigator.clipboard.writeText(APPS_SCRIPT_CODE); alert('Apps Script कोड कॉपी हो गया!'); }}
                  className="px-3 py-1.5 bg-slate-800 text-white rounded-lg font-bold text-xs flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" /> Apps Script Code कॉपी करें
                </button>
              </div>
              <form onSubmit={handleSaveAppsScript} className="flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="url"
                  value={appsScriptInput}
                  onChange={(e) => setAppsScriptInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                />
                <button
                  type="submit"
                  disabled={savingScript}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-bold text-xs"
                >
                  {savingScript ? 'Saving...' : 'Save URL'}
                </button>
              </form>
            </div>

            {isAdmin && (
              <div className="bg-white rounded-xl p-3 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-900">तरीका 2 (Admin Only — Service Account `credentials.json`):</div>
                  <div className="text-slate-600">Google Cloud Service Account की JSON कुंजी अपलोड करें।</div>
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-xl font-bold cursor-pointer hover:bg-amber-700">
                  {uploadingCreds ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  Upload credentials.json
                  <input type="file" accept=".json" className="hidden" onChange={handleCredUpload} />
                </label>
              </div>
            )}

            {isAdmin && (
              <div className="bg-white rounded-xl p-3 border border-amber-200 space-y-2">
                <div className="font-bold text-slate-900">Admin Manual Google Sheet Save / Change:</div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!manualSheetUrl.trim()) return;
                    setSavingManualSheet(true);
                    try {
                      const res = await omrApi.setManualSheet(manualSheetUrl.trim());
                      setStatusMessage(`✅ Admin Google Sheet अपडेट हो गई (ID: ${res.sheet_id})`);
                      setManualSheetUrl('');
                      loadAll();
                    } catch (err: any) {
                      alert(err.message || 'Sheet update failed');
                    } finally {
                      setSavingManualSheet(false);
                    }
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="text"
                    value={manualSheetUrl}
                    onChange={(e) => setManualSheetUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                  />
                  <button
                    type="submit"
                    disabled={savingManualSheet}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold text-xs"
                  >
                    {savingManualSheet ? 'Saving...' : 'Save Sheet'}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Public Link & Dynamic Google Slide Template Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Public Shareable Result & Certificate Link */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 space-y-2.5">
          <div className="font-black text-slate-900 text-sm flex items-center gap-2">
            <Link2 className="w-4 h-4 text-blue-600" />
            पब्लिक रिजल्ट व सर्टिफिकेट लिंक (किसी भी वेबसाइट पर जोड़ें)
          </div>
          <p className="text-xs text-slate-500">
            इस लिंक को अपनी वेबसाइट या WhatsApp ग्रुप में शेयर करें — छात्र बिना लॉगिन किए सीधे अपना रिजल्ट व प्रमाण-पत्र डाउनलोड कर सकेंगे।
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={publicResultUrl}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700"
            />
            <button
              type="button"
              onClick={() => { navigator.clipboard.writeText(publicResultUrl); alert('लिंक कॉपी हो गया!'); }}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
          </div>
        </div>

        {/* Dynamic Google Slide Template Link (Admin Manual Override vs User Info) */}
        {isAdmin ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 space-y-2.5">
            <div className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Presentation className="w-4 h-4 text-amber-600" />
              Admin: Google Slide सर्टिफिकेट टेम्पलेट लिंक बदलें
            </div>
            <p className="text-xs text-slate-500">
              केवल एडमिन के लिए मैनुअल Google Slide टेम्पलेट सेव/अपडेट सिस्टम।
            </p>
            <form onSubmit={handleSaveSlideTemplate} className="flex gap-2">
              <input
                type="text"
                value={slideUrl}
                onChange={(e) => setSlideUrl(e.target.value)}
                placeholder="https://docs.google.com/presentation/d/.../edit"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
              <button
                type="submit"
                disabled={savingSlide}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1"
              >
                {savingSlide ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Update'}
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 space-y-2">
            <div className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Presentation className="w-4 h-4 text-amber-600" />
              आपका रजिस्टर्ड Google Sheet व Slide
            </div>
            <p className="text-xs text-slate-500">
              आपके अकाउंट ({userEmail}) के साथ रजिस्टर्ड Google Sheet और Google Slide टेम्पलेट सक्रिय है।
            </p>
            <div className="text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-700 truncate">
              Sheet ID: {sheetStatus?.sheet_id || '-'}
            </div>
          </div>
        )}
      </div>

      {/* Search by Roll No & Download Certificate */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 space-y-4">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-600" />
            Search by Roll No (रिजल्ट व प्रशस्ति-पत्र डाउनलोड)
          </h3>
        </div>

        <form onSubmit={handleSearchRoll} className="flex gap-2">
          <input
            type="text"
            value={searchRoll}
            onChange={(e) => setSearchRoll(e.target.value)}
            placeholder="Roll No दर्ज करें (उदा. 1001, 1002)"
            className="flex-1 px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none text-sm font-bold"
          />
          <button
            type="submit"
            disabled={searching}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm flex items-center gap-2 shadow"
          >
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Search
          </button>
        </form>

        {searchError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-xl text-xs font-bold">
            {searchError}
          </div>
        )}

        {searchedStudent && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-300 rounded-2xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
                  Roll No: {searchedStudent.roll_no}
                </span>
                <h4 className="text-lg font-black text-slate-900 mt-1">{searchedStudent.name}</h4>
                <p className="text-xs font-bold text-slate-600">
                  पिता/पति: {searchedStudent.father_name} • गाँव: {searchedStudent.village} • {searchedStudent.level}
                </p>
              </div>
              <a
                href={omrApi.getCertificateDownloadUrl(searchedStudent.roll_no, userEmail || undefined)}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition"
              >
                <Download className="w-4 h-4" />
                Download Certificate (PDF)
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="bg-white rounded-xl p-2.5 border border-slate-200">
                <div className="text-[11px] font-bold text-slate-400">कुल अंक (Total)</div>
                <div className="text-lg font-black text-slate-800">
                  {formatMarks(searchedStudent.total_marks || 300)}
                </div>
              </div>
              <div className="bg-white rounded-xl p-2.5 border border-blue-200">
                <div className="text-[11px] font-bold text-slate-400">प्राप्तांक (Obtained)</div>
                <div className="text-lg font-black text-blue-700">
                  {formatMarks(searchedStudent.marks)}
                </div>
              </div>
              <div className="bg-white rounded-xl p-2.5 border border-blue-200">
                <div className="text-[11px] font-bold text-slate-400">Percentage</div>
                <div className="text-lg font-black text-emerald-700">
                  {searchedStudent.percentage !== null && searchedStudent.percentage !== undefined
                    ? `${formatMarks(searchedStudent.percentage)}%`
                    : '-'}
                </div>
              </div>
              <div className="bg-white rounded-xl p-2.5 border border-amber-300">
                <div className="text-[11px] font-bold text-amber-600">Level Rank</div>
                <div className="text-lg font-black text-amber-600">
                  {searchedStudent.rank ? `#${searchedStudent.rank}` : '-'}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Level-wise Toppers (Rank 1 to 3 including ties) */}
      {Object.keys(toppersByLevel).length > 0 && (
        <div className="space-y-4">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Level-Wise Topper List (Rank 1 से Rank 3 — समान अंक पर समान रैंक)
          </h3>

          <div className="grid grid-cols-1 gap-4">
            {Object.entries(toppersByLevel).map(([level, list]) => (
              <div key={level} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-gradient-to-r from-slate-800 to-blue-900 text-white px-4 py-2.5 font-black text-xs sm:text-sm flex justify-between items-center">
                  <span>{level}</span>
                  <span className="text-xs bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full">
                    {list.length} Toppers (Rank 1–3)
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {list.map((t) => (
                    <div
                      key={t.roll_no}
                      className="p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-16 text-center py-1 rounded-lg font-black text-xs ${
                            t.rank === 1
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : t.rank === 2
                              ? 'bg-slate-200 text-slate-800'
                              : 'bg-orange-100 text-orange-800'
                          }`}
                        >
                          Rank {t.rank}
                        </span>
                        <div>
                          <div className="font-black text-slate-900 text-sm">
                            {t.name} <span className="text-xs text-slate-500 font-bold">(Roll: {t.roll_no})</span>
                          </div>
                          <div className="text-xs text-slate-500">
                            पिता: {t.father_name} • गाँव: {t.village}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-2">
                        <div className="text-right mr-1">
                          <div className="font-black text-emerald-700 text-sm">
                            {formatMarks(t.marks)} / {formatMarks(t.total_marks || 300)}
                          </div>
                          <div className="text-[11px] text-slate-500">{formatMarks(t.percentage)}%</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingStudent({ ...t })}
                          className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200"
                          title="Edit Topper"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTopperResult(t.roll_no, t.name)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                          title="Remove from Topper List"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={omrApi.getCertificateDownloadUrl(t.roll_no, userEmail || undefined)}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" /> PDF
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Google Sheet Students — Level-wise (लेवल के अनुसार) */}
      {(() => {
        const levelCounts: Record<string, number> = {};
        for (const s of students) {
          const lv = (s.level || 'General').trim() || 'General';
          levelCounts[lv] = (levelCounts[lv] || 0) + 1;
        }
        const levelNames = Object.keys(levelCounts).sort();
        const q = studentQuery.trim().toLowerCase();
        const filteredStudents = students.filter((s) => {
          const lv = (s.level || 'General').trim() || 'General';
          if (selectedLevel !== 'ALL' && lv !== selectedLevel) return false;
          if (!q) return true;
          return (
            String(s.roll_no || '').toLowerCase().includes(q) ||
            String(s.original_roll_no || '').toLowerCase().includes(q) ||
            String(s.name || '').toLowerCase().includes(q) ||
            String(s.father_name || '').toLowerCase().includes(q) ||
            String(s.village || '').toLowerCase().includes(q)
          );
        });

        return (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-black text-slate-800 text-sm flex items-center gap-2">
                  <span>सभी पंजीकृत छात्र — लेवल के अनुसार ({filteredStudents.length} / {students.length})</span>
                  {loading && <Loader2 className="w-4 h-4 animate-spin text-blue-600" />}
                </span>
                <input
                  type="text"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="Roll No / नाम / गाँव खोजें..."
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white outline-none focus:border-blue-500 w-full sm:w-56"
                />
              </div>

              {/* Level Filter Pills */}
              {levelNames.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedLevel('ALL')}
                    className={`px-3 py-1 rounded-full text-xs font-black transition ${
                      selectedLevel === 'ALL'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-blue-50'
                    }`}
                  >
                    सभी Levels ({students.length})
                  </button>
                  {levelNames.map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setSelectedLevel(lv)}
                      className={`px-3 py-1 rounded-full text-xs font-black transition ${
                        selectedLevel === lv
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-blue-50'
                      }`}
                    >
                      {lv} ({levelCounts[lv]})
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-100 text-slate-600 font-bold">
                  <tr>
                    <th className="p-3">Roll No</th>
                    <th className="p-3">Name</th>
                    <th className="p-3 hidden sm:table-cell">Father Name</th>
                    <th className="p-3">Level</th>
                    <th className="p-3">Marks / Total</th>
                    <th className="p-3">Rank</th>
                    <th className="p-3 text-right">Certificate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((s) => (
                    <tr key={s.roll_no} className="hover:bg-slate-50">
                      <td className="p-3 font-black text-blue-700">
                        <div>{s.roll_no}</div>
                        {s.original_roll_no && String(s.original_roll_no) !== String(s.roll_no) && (
                          <div className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded px-1 py-0.5 mt-0.5 inline-block">
                            पुराना: {s.original_roll_no}
                          </div>
                        )}
                      </td>
                      <td className="p-3 font-bold text-slate-900">
                        {s.name}
                        <div className="sm:hidden text-[11px] text-slate-500 font-normal">{s.father_name}</div>
                      </td>
                      <td className="p-3 hidden sm:table-cell text-slate-600">{s.father_name}</td>
                      <td className="p-3 text-xs font-semibold text-slate-700">{s.level || 'General'}</td>
                      <td className="p-3 font-black text-emerald-700">
                        {s.marks !== null && s.marks !== undefined
                          ? `${formatMarks(s.marks)} / ${formatMarks(s.total_marks || 300)}`
                          : `- / ${formatMarks(s.total_marks || 300)}`}
                      </td>
                      <td className="p-3 font-black text-amber-600">{s.rank ? `#${s.rank}` : '-'}</td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingStudent({ ...s })}
                            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700"
                            title="Edit Student"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {s.marks !== null && s.marks !== undefined && (
                            <button
                              type="button"
                              onClick={() => handleDeleteTopperResult(s.roll_no, s.name)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700"
                              title="Clear Result"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <a
                            href={omrApi.getCertificateDownloadUrl(s.roll_no, userEmail || undefined)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs"
                          >
                            <Download className="w-3.5 h-3.5" /> PDF
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!loading && filteredStudents.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-slate-400 font-semibold">
                        कोई छात्र नहीं मिला। "Sync Sheet" दबाएं या Level बदलें।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* Admin Only: Registered Users Directory */}
      {isAdmin && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              Admin: Registered User Accounts ({adminUsers.length})
            </h3>
            <button
              type="button"
              onClick={async () => {
                setLoadingUsers(true);
                try {
                  const res = await omrApi.getAdminUsers();
                  setAdminUsers(res.users || []);
                } catch {
                  // ignore
                } finally {
                  setLoadingUsers(false);
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-black flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingUsers ? 'animate-spin' : ''}`} />
              Load / Refresh Users
            </button>
          </div>
          {adminUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 font-black border-b border-slate-200">
                    <th className="p-2.5">Name</th>
                    <th className="p-2.5">Email</th>
                    <th className="p-2.5">Mobile</th>
                    <th className="p-2.5">Role</th>
                    <th className="p-2.5">Google Sheet ID</th>
                    <th className="p-2.5">Slide ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {adminUsers.map((u, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-slate-900">{u.name}</td>
                      <td className="p-2.5 font-mono text-blue-700">{u.email}</td>
                      <td className="p-2.5 font-semibold text-slate-700">{u.mobile || '-'}</td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${u.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-2.5 font-mono text-[11px] text-slate-500 max-w-[160px] truncate">{u.sheet_id || '-'}</td>
                      <td className="p-2.5 font-mono text-[11px] text-slate-500 max-w-[160px] truncate">{u.slide_id || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              सभी रजिस्टर्ड अकाउंट्स देखने के लिए ऊपर <b>Load / Refresh Users</b> बटन पर क्लिक करें।
            </p>
          )}
        </div>
      )}

      {/* Edit Topper / Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <h4 className="font-black text-sm">
                Edit Student / Topper (Roll No: {editingStudent.roll_no})
              </h4>
              <button onClick={() => setEditingStudent(null)} className="text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEditStudent} className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Student Name</label>
                <input
                  type="text"
                  value={editingStudent.name || ''}
                  onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Father Name</label>
                  <input
                    type="text"
                    value={editingStudent.father_name || ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, father_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Village</label>
                  <input
                    type="text"
                    value={editingStudent.village || ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, village: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Obtained Marks</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingStudent.marks ?? ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, marks: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-emerald-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Rank</label>
                  <input
                    type="number"
                    min="1"
                    value={editingStudent.rank ?? ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, rank: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-amber-700"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

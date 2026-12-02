import React, { useState } from 'react';
import { 
  BookOpen, 
  CheckCircle2, 
  HelpCircle, 
  FileText, 
  KeyRound, 
  ScanLine, 
  Sliders, 
  Download, 
  PhoneCall, 
  MapPin, 
  User, 
  Camera, 
  Edit3,
  Award,
  FileSpreadsheet,
  Copy,
  Check
} from 'lucide-react';
import type { Language } from '../utils/translations';

const APPS_SCRIPT_CODE = `function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets();
  var rollMap = {};
  sheets.forEach(function(sheet) {
    var values = sheet.getDataRange().getValues();
    for (var i = 0; i < values.length; i++) {
      var r = String(values[i][1] || "").trim();
      if (r && !rollMap[r]) rollMap[r] = { sheet: sheet, row: i + 1 };
    }
  });
  var updated = 0;
  (data.rows || []).forEach(function(item) {
    var target = rollMap[String(item.roll_no).trim()];
    if (target) {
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

interface UserManualProps {
  lang: Language;
}

export const UserManual: React.FC<UserManualProps> = ({ lang }) => {
  const [activeSection, setActiveSection] = useState<'start' | 'google_sheet' | 'class_quiz' | 'answer_key' | 'scanner' | 'review' | 'export' | 'mobile' | 'contact'>('google_sheet');
  const [copiedScript, setCopiedScript] = useState(false);

  const handleCopyScript = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {lang === 'hi' ? 'उपयोगकर्ता मार्गदर्शिका (User Manual)' : 'Official User Manual & Operator Guide'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl">
            {lang === 'hi'
              ? 'ओएमआर शीट स्कैनर का उपयोग करना सीखें। कक्षा, विषय, उत्तर कुंजी सेट करने और बल्क पीडीएफ स्कैन करने के आसान चरण।'
              : 'Complete illustrated guide for ClassGrade 100-Question OMR evaluation, automated Student ID detection, and bulk multi-page scanning.'}
          </p>
        </div>

        {/* Creator badge */}
        <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-3.5 text-xs text-slate-300 space-y-1 self-start md:self-auto">
          <div className="flex items-center space-x-1.5 text-amber-400 font-bold text-[11px] uppercase">
            <Award className="w-3.5 h-3.5" />
            <span>Developer Support / सहायता</span>
          </div>
          <p className="font-semibold text-white">NAGJI YADAV SAKODARA</p>
          <p className="text-emerald-400 font-mono font-bold">Helpline: 9982151938</p>
        </div>
      </div>

      {/* Main Layout: Left Sidebar Navigation, Right Content */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Navigation Sidebar */}
        <div className="md:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-3 shadow-sm h-fit space-y-1">
          {[
            { id: 'google_sheet', label: '★ Google Sheet व Certificate गाइड', icon: FileSpreadsheet },
            { id: 'start', label: lang === 'hi' ? '1. त्वरित शुरुआत (Quick Start)' : '1. Quick Start Guide', icon: FileText },
            { id: 'class_quiz', label: lang === 'hi' ? '2. कक्षा, विषय एवं तिथि सेट करना' : '2. Class, Quiz & Date Setup', icon: Sliders },
            { id: 'answer_key', label: lang === 'hi' ? '3. उत्तर कुंजी तैयार करना (Answer Key)' : '3. Setting Answer Key', icon: KeyRound },
            { id: 'scanner', label: lang === 'hi' ? '4. बल्क पीडीएफ स्कैनिंग (Bulk Scan)' : '4. Multi-Page Bulk PDF Scan', icon: ScanLine },
            { id: 'review', label: lang === 'hi' ? '5. मैन्युअल सुधार एवं समीक्षा (Review)' : '5. Manual Review & Corrections', icon: Edit3 },
            { id: 'mobile', label: lang === 'hi' ? '6. मोबाइल फोटो एवं अलाइनमेंट' : '6. Mobile Photos & Alignment', icon: Camera },
            { id: 'export', label: lang === 'hi' ? '7. एक्सेल व पीडीएफ रिपोर्ट डाउनलोड' : '7. Excel & PDF Reports Export', icon: Download },
            { id: 'contact', label: lang === 'hi' ? '8. तकनीकी सहायता व संपर्क' : '8. Developer & Support Contact', icon: PhoneCall },
          ].map((item) => {
            const Icon = item.icon;
            const isCurrent = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id as any)}
                className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold transition ${
                  isCurrent
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Pane */}
        <div className="md:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-sm text-slate-300">
          {activeSection === 'start' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white border-b border-slate-800 pb-3">
                {lang === 'hi' ? 'त्वरित शुरुआत (Quick Start Guide)' : 'Quick Start Guide'}
              </h2>
              <p>
                {lang === 'hi'
                  ? 'यह सॉफ्टवेयर क्लासग्रेड 100-प्रश्न फॉर्म वी2 ओएमआर शीट को कंप्यूटर विज़न तकनीक (OpenCV) से जांचने के लिए तैयार किया गया है।'
                  : 'This software utilizes advanced computer vision (OpenCV) to grade standard ClassGrade 100-question Form V2 answer sheets.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center mx-auto text-sm">1</div>
                  <h4 className="font-bold text-white text-xs">सेट करें</h4>
                  <p className="text-[11px] text-slate-400">कक्षा, परीक्षा का नाम व उत्तर कुंजी (Answer Key) सेट करें।</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center mx-auto text-sm">2</div>
                  <h4 className="font-bold text-white text-xs">अपलोड करें</h4>
                  <p className="text-[11px] text-slate-400">छात्रों की 1 या 500 पेजों की पीडीएफ OMR Scanner में अपलोड करें।</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center mx-auto text-sm">3</div>
                  <h4 className="font-bold text-white text-xs">रिजल्ट पाएं</h4>
                  <p className="text-[11px] text-slate-400">सभी छात्रों के अंक तुरंत देखें और एक्सेल व पीडीएफ डाउनलोड करें।</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'class_quiz' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white border-b border-slate-800 pb-3">
                {lang === 'hi' ? 'कक्षा, परीक्षा का नाम एवं तिथि सेट करना' : 'Class, Quiz Name & Exam Date Setup'}
              </h2>
              <p>
                {lang === 'hi'
                  ? 'डैशबोर्ड या स्कैनर पर सबसे ऊपर "Active Exam Profile" का बॉक्स दिया गया है:'
                  : 'On the top of the Dashboard and Scanner pages, you will find the "Active Exam Profile" section:'}
              </p>

              <ul className="space-y-2.5 list-disc list-inside text-xs sm:text-sm">
                <li>
                  <b className="text-white">Class (कक्षा प्रविष्टि):</b> टेक्स्टबॉक्स में सीधे अपनी कक्षा लिखें (उदा. Class 10th A, B.Sc, NEET, General आदि)।
                </li>
                <li>
                  <b className="text-white">Quiz / Exam Name (परीक्षा का नाम):</b> परीक्षा का नाम लिखें (उदा. "अर्द्धवार्षिक परीक्षा 2026" या "Science Test 1")।
                </li>
                <li>
                  <b className="text-white">Exam Date (परीक्षा तिथि):</b> परीक्षा की तारीख चुनें।
                </li>
              </ul>

              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300">
                💡 <b>फायदा:</b> आप जो भी कक्षा और परीक्षा का नाम लिखेंगे, वह सभी स्कैन किए गए छात्रों के रिकॉर्ड, एक्सेल शीट, और छात्र रिपोर्ट कार्ड (PDF) पर अपने-आप छप जाएगा।
              </div>
            </div>
          )}

          {activeSection === 'answer_key' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white border-b border-slate-800 pb-3">
                {lang === 'hi' ? 'उत्तर कुंजी (Answer Key) तैयार करना' : 'Setting Up Master Answer Key'}
              </h2>
              <p>
                उत्तर कुंजी तैयार करने के लिए दो आसान तरीके उपलब्ध हैं:
              </p>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-indigo-950/60 border border-indigo-500/30">
                  <b className="text-indigo-300">विधि 1 - मास्टर ओएमआर शीट स्कैन करें (Method A):</b>
                  <p className="text-xs text-slate-300 mt-1">यदि आपने एक खाली OMR शीट पर सही उत्तर (A, B, C, D, E) के गोले भर लिए हैं, तो <b>"Upload & Scan Answer Key Sheet"</b> बटन दबाकर उस शीट की PDF या फोटो अपलोड करें। सिस्टम अपने आप सभी 100 उत्तर पहचान लेगा।</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <b className="text-amber-400">विधि 2 - स्क्रीन पर मैनुअल बबल्स चयन (Method B):</b>
                  <ol className="space-y-1.5 list-decimal list-inside text-xs mt-1 text-slate-300">
                    <li>स्क्रीन पर 1 से 100 प्रश्नों की तालिका में प्रत्येक प्रश्न के सामने <b>[A] [B] [C] [D] [E]</b> पर क्लिक करें।</li>
                    <li>क्लिक किया गया विकल्प सुनहरे पीले रंग में बदल जाएगा।</li>
                    <li>ऊपर <b>"Save Answer Key"</b> बटन दबाकर सुरक्षित कर लें।</li>
                  </ol>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <p className="font-bold text-white">CSV फ़ाइल से उत्तर कुंजी आयात करना (Import Key):</p>
                <p className="text-slate-400">यदि आपके पास कंप्यूटर में एक्सेल या नोटपैड में उत्तर कुंजी बनी हुई है, तो उसे CSV फॉर्मेट में अपलोड कर सकते हैं:</p>
                <pre className="bg-slate-900 p-2.5 rounded-lg font-mono text-[11px] text-amber-300">
                  Question,Answer<br />
                  1,A<br />
                  2,C<br />
                  3,B<br />
                  ...
                </pre>
              </div>
            </div>
          )}

          {activeSection === 'scanner' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white border-b border-slate-800 pb-3">
                {lang === 'hi' ? 'बल्क पीडीएफ स्कैनिंग (Multi-Page Bulk PDF Scan)' : 'Multi-Page Bulk PDF Scanning'}
              </h2>
              <p>
                {lang === 'hi'
                  ? 'यदि आपके पास 10, 50, 100 या 500 पेजों की एक ही पीडीएफ फ़ाइल है, तो यह सॉफ्टवेयर प्रत्येक पृष्ठ को एक अलग छात्र की शीट मानकर स्कैन करता है:'
                  : 'If you have a PDF containing multiple pages (e.g. 100 or 500 sheets), the software processes each page as one student OMR sheet:'}
              </p>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <b className="text-white">चरण 1 - अपलोड:</b> अपनी पीडीएफ को OMR Scanner बॉक्स में ड्रैग करें या सेलेक्ट करें।
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <b className="text-white">चरण 2 - पहला पृष्ठ सत्यापन (Verify Page 1):</b> "Verify First Page" दबाएं। सिस्टम पहले पेज के 4 कोनों के मार्कर और छात्र आईडी की जाँच करेगा।
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <b className="text-white">चरण 3 - सभी पेज स्कैन करें (Process All Pages):</b> सत्यापन सफल होते ही "Process All Pages" दबाएं। लाइव प्रोग्रेस बार में दिखेगा कि कितने पेज स्कैन हो चुके हैं।
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
                ✅ <b>Student ID Automatic Detection:</b> प्रत्येक पेज पर छात्र द्वारा भरा गया 9-अंकों का Student ID ओएमआर गोलों से अपने-आप पढ़ लिया जाता है।
              </div>
            </div>
          )}

          {activeSection === 'review' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white border-b border-slate-800 pb-3">
                {lang === 'hi' ? 'मैन्युअल सुधार एवं समीक्षा (Manual Review)' : 'Manual Review & Corrections'}
              </h2>
              <p>
                यदि किसी छात्र ने गोला अधूरा भरा हो, बहुत हल्की पेंसिल चलाई हो या इरेज़र से मिटाकर दोबारा भरा हो:
              </p>

              <ul className="space-y-2 list-disc list-inside text-xs sm:text-sm">
                <li>सॉफ्टवेयर उस प्रश्न को <b>"Needs Review"</b> (पीले रंग) में चिन्हित कर देता है।</li>
                <li>छात्र के सामने <b>"Review / Edit"</b> बटन दबाएं।</li>
                <li>छात्र की मूल शीट की फोटो स्क्रीन पर दिखती है। शिक्षक सही विकल्प (A, B, C, D, E) पर क्लिक कर सकते हैं।</li>
                <li><b>"Save Corrections"</b> दबाते ही छात्र का कुल प्राप्तांक (Score) और प्रतिशत तुरंत दोबारा अपडेट हो जाता है।</li>
              </ul>
            </div>
          )}

          {activeSection === 'mobile' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white border-b border-slate-800 pb-3">
                {lang === 'hi' ? 'मोबाइल फोटो एवं 4-कोने अलाइनमेंट' : 'Mobile Photos & Manual 4-Corner Alignment'}
              </h2>
              <p>
                यदि ओएमआर शीट स्कैनर से स्कैन करने के बजाय मोबाइल कैमरे से फोटो खींची गई है और वह थोड़ी टेढ़ी है:
              </p>
              <ul className="space-y-2 list-disc list-inside text-xs sm:text-sm">
                <li>सॉफ्टवेयर का ऑटोमैटिक एल्गोरिदम अधिकांश टेढ़ी फोटो को अपने-आप सीधा कर लेता है।</li>
                <li>यदि बहुत अधिक कोण या परछाई के कारण ऑटो-अलाइनमेंट विफल हो जाए, तो <b>"Manual Align"</b> पर क्लिक करें।</li>
                <li>शीट के चारों कोनों पर छपे 4 काले चौकोर मार्करों पर क्रम से क्लिक करें:
                  <br />(1) ऊपर-बायां, (2) ऊपर-दायां, (3) नीचे-बायां, (4) नीचे-दायां।
                </li>
                <li>सॉफ्टवेयर फोटो को तुरंत सीधा करके सभी 100 प्रश्न जांच लेगा!</li>
              </ul>
            </div>
          )}

          {activeSection === 'export' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white border-b border-slate-800 pb-3">
                {lang === 'hi' ? 'एक्सेल, सीएसवी एवं पीडीएफ रिपोर्ट' : 'Excel, CSV & Printable PDF Reports'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <b className="text-emerald-400">Export Excel (.xlsx):</b>
                  <p className="text-slate-300 mt-1">
                    एक क्लिक में पूरी क्लास का रिजल्ट 2 शीटों वाली एक्सेल वर्कबुक में डाउनलोड होता है:
                    <br />• शीट 1: छात्र विवरण, Q1 से Q100 के सभी उत्तर, सही, गलत, खाली, कुल अंक।
                    <br />• शीट 2: प्रश्न-वार विश्लेषण (किस विकल्प को कितने छात्रों ने चुना, प्रश्न कितना कठिन था)।
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <b className="text-blue-400">Print / PDF Report:</b>
                  <p className="text-slate-300 mt-1">
                    प्रत्येक छात्र के नाम और रोल नंबर के साथ सुंदर व्यक्तिगत रिपोर्ट कार्ड पीडीएफ में डाउनलोड या सीधे प्रिंट किया जा सकता है।
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'google_sheet' && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <h2 className="text-xl font-bold text-white border-b border-slate-800 pb-3">
                Google Sheet ऑटो-सिंक, रैंकिंग व सर्टिफिकेट गाइड (User Manual)
              </h2>

              <div className="p-4 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 space-y-2">
                <h3 className="font-bold text-emerald-300 text-sm">1. Google Sheet में डेटा कैसे सुरक्षित रहता है?</h3>
                <p>आपकी Google Sheet के पहले से मौजूद कॉलम <b>A से M</b> (Timestamp, Roll No, Level, Name, Father Name, Village, Mobile आदि) को सिस्टम <b>कभी भी बदलता या डिलीट नहीं करता</b>। स्कैन किए गए अंक और रैंक केवल आगे के कॉलम <b>N से T</b> (Total Marks, Marks, Correct, Wrong, Percentage, Rank, Status) में लिखे जाते हैं।</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <h3 className="font-bold text-amber-300 text-sm">2. Google Sheet में अंक भेजने के लिए क्या सेटअप करें? (सिर्फ 1 बार)</h3>
                <ol className="list-decimal pl-5 space-y-1.5">
                  <li>नीचे दिया गया <b>Apps Script Code</b> कॉपी करें।</li>
                  <li>अपनी Google Sheet में <b>Extensions &gt; Apps Script</b> खोलें, पुराना कोड हटाकर यह कोड पेस्ट करें और Save करें।</li>
                  <li><b>Deploy &gt; New deployment &gt; Web app</b> चुनें (Execute as: <b>Me</b>, Who has access: <b>Anyone</b>) और Deploy करके मिला हुआ <b>Web App URL</b> कॉपी करें।</li>
                  <li><b>Rank &amp; Cert</b> टैब में जाकर वह URL पेस्ट करके Save कर दें।</li>
                </ol>

                <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 bg-slate-800/80 border-b border-slate-700">
                    <span className="text-[11px] font-bold text-emerald-300">Google Apps Script Code (Code.gs)</span>
                    <button
                      type="button"
                      onClick={handleCopyScript}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black flex items-center gap-1.5 transition"
                    >
                      {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedScript ? 'Copied!' : 'Copy Apps Script Code'}
                    </button>
                  </div>
                  <pre className="p-3 text-[11px] font-mono text-sky-200 overflow-x-auto max-h-60 leading-relaxed select-all">
                    {APPS_SCRIPT_CODE}
                  </pre>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <h3 className="font-bold text-sky-300 text-sm">3. मोबाइल कैमरा व Bulk PDF से स्कैनिंग:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li><b>Live Camera:</b> मोबाइल के रियर कैमरे को OMR शीट के ऊपर ले जाएं। 4 काले कोने दिखते ही ऑटो-फोकस होकर अपने-आप स्कैन होगा और ZipGrade की तरह तुरंत स्क्रीन पर नाम, अंक व <b>Saved</b> का मैसेज दिखेगा।</li>
                  <li><b>Bulk / Manual PDF:</b> <b>OMR Scanner</b> टैब से एक या सैकड़ों पन्नों की PDF अपलोड करें — हर पेज का Printed Roll No डिटेक्ट होकर Google Sheet में अंक सेव होंगे।</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <h3 className="font-bold text-purple-300 text-sm">4. Dense Ranking, Topper List (Rank 1–3) व Certificate लिंक:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>जब Sheet में अंक आ जाएं, तब <b>Generate Result &amp; Ranking</b> दबाएं। बिना अंकों के खाली Topper List नहीं बनेगी।</li>
                  <li>समान अंक होने पर समान रैंक मिलेगी (उदा. Rank 1 पर 2 छात्र, Rank 2 पर 3 छात्र) और सभी Rank 1–3 टॉपर्स की PDF बनेगी। आप किसी भी Topper को ✏️ Edit या 🗑️ Remove भी कर सकते हैं।</li>
                  <li><b>Google Slide बदलना:</b> नया टेम्पलेट बनाने पर बस <b>Rank &amp; Cert</b> में नया Slide URL पेस्ट कर दें (टेम्पलेट में <code>&#123;Name&#125;</code>, <code>&#123;Father Name&#125;</code>, <code>&#123;Village&#125;</code>, <code>&#123;Rank&#125;</code>, <code>&#123;Marks&#125;</code>, <code>&#123;Perc&#125;</code>, <code>&#123;RollNo&#125;</code> होने चाहिए)।</li>
                </ul>
              </div>
            </div>
          )}

          {activeSection === 'contact' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white border-b border-slate-800 pb-3">
                {lang === 'hi' ? 'निर्माता एवं तकनीकी सहायता (Contact Support)' : 'Developer & Technical Support'}
              </h2>

              <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-950 to-slate-900 border border-amber-500/40 space-y-4 shadow-xl">
                <div className="flex items-center space-x-2 text-amber-400 font-extrabold text-sm uppercase">
                  <Award className="w-5 h-5" />
                  <span>OMR Sheet Scanner - Official Developer</span>
                </div>

                <div className="space-y-2 text-xs sm:text-sm text-slate-200">
                  <p className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-blue-400" />
                    <span className="text-slate-400">Designed by:</span>
                    <b className="text-white text-base">NAGJI YADAV SAKODARA</b>
                  </p>

                  <p className="flex items-start space-x-2">
                    <MapPin className="w-4 h-4 text-rose-400 mt-1" />
                    <span className="text-slate-400">Address:</span>
                    <span className="text-slate-300">
                      V SAKODARA, P CHIKHALI, D DUNGARPUR, RAJASTHAN, PIN 314030
                    </span>
                  </p>

                  <p className="flex items-center space-x-2 pt-2">
                    <PhoneCall className="w-4 h-4 text-emerald-400" />
                    <span className="text-slate-400">Helpline / Help No:</span>
                    <a href="tel:9982151938" className="text-emerald-400 font-mono font-bold text-lg hover:underline">
                      9982151938
                    </a>
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-400">
                किसी भी प्रकार की तकनीकी सहायता, नए टेम्पलेट कैलिब्रेशन, या कस्टमाइजेशन के लिए दिए गए हेल्पलाइन नंबर पर संपर्क करें।
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

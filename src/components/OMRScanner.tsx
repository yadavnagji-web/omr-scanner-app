import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Play, 
  Eye, 
  RotateCcw, 
  Crosshair, 
  Loader2, 
  Check, 
  Layers, 
  ArrowLeft, 
  ArrowRight,
  KeyRound
} from 'lucide-react';
import { omrApi } from '../services/omrApi';
import type { Batch, ScanResult } from '../types/omr';
import { translations, type Language } from '../utils/translations';

interface OMRScannerProps {
  onScanComplete: () => void;
  onOpenManualAlign: (batchId: string, pageNumber: number, imageUrl: string) => void;
  onSelectResult: (result: ScanResult) => void;
  lang: Language;
  selectedClass: string;
  setSelectedClass: (val: string) => void;
  quizName: string;
  setQuizName: (val: string) => void;
  examDate: string;
  onNavigateTab?: (tab: string) => void;
  activeExamId?: number;
}

export const OMRScanner: React.FC<OMRScannerProps> = ({
  onScanComplete,
  onOpenManualAlign,
  onSelectResult,
  lang,
  selectedClass,
  quizName,
  examDate,
  onNavigateTab,
  activeExamId = 1,
}) => {
  const t = translations[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [currentBatch, setCurrentBatch] = useState<Batch | null>(null);
  
  // Answer key check
  const [hasAnswerKey, setHasAnswerKey] = useState<boolean>(true);
  const [keyCount, setKeyCount] = useState<number>(0);
  const [checkingKey, setCheckingKey] = useState<boolean>(true);

  // First page validation state
  const [verifyingFirstPage, setVerifyingFirstPage] = useState(false);
  const [firstPageResult, setFirstPageResult] = useState<any>(null);
  const [firstPageVerified, setFirstPageVerified] = useState(false);
  
  // Bulk processing state
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [pollingInterval, setPollingInterval] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    checkAnswerKeyStatus();
    return () => {
      if (pollingInterval) clearInterval(pollingInterval);
    };
  }, [pollingInterval, activeExamId]);

  const checkAnswerKeyStatus = async () => {
    try {
      const data = await omrApi.getAnswerKey(activeExamId);
      const count = Object.keys(data.answer_key || {}).length;
      setKeyCount(count);
      setHasAnswerKey(count > 0);
    } catch {
      setHasAnswerKey(false);
    } finally {
      setCheckingKey(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!hasAnswerKey) {
      setErrorMsg("कृपया पहले Answer Key दर्ज करें! बिना Answer Key के OMR शीट स्कैन नहीं की जा सकती।");
      return;
    }

    setErrorMsg(null);
    setUploading(true);
    setFirstPageVerified(false);
    setFirstPageResult(null);

    try {
      const uploadRes = await omrApi.uploadFile(file);
      setCurrentBatch({
        id: uploadRes.batch_id,
        filename: uploadRes.filename,
        total_pages: uploadRes.total_pages,
        processed_pages: 0,
        successful: 0,
        needs_review: 0,
        failed: 0,
        status: 'PENDING'
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (hasAnswerKey) setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!hasAnswerKey) {
      setErrorMsg("कृपया पहले Answer Key दर्ज करें! बिना Answer Key के OMR शीट स्कैन नहीं की जा सकती।");
      return;
    }
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  // Step 1: Verify first page before proceeding to bulk
  const handleVerifyFirstPage = async () => {
    if (!currentBatch) return;
    if (!hasAnswerKey) {
      setErrorMsg("कृपया पहले Answer Key दर्ज करें!");
      return;
    }
    setVerifyingFirstPage(true);
    setErrorMsg(null);

    try {
      const res = await omrApi.processPage(
        currentBatch.id,
        1,
        undefined,
        selectedClass,
        quizName,
        activeExamId
      );
      setFirstPageResult(res);
      if (res.success) {
        setFirstPageVerified(true);
        setCurrentBatch((prev) => prev ? {
          ...prev,
          processed_pages: 1,
          successful: res.status === 'SUCCESS' ? 1 : 0,
          needs_review: res.status === 'REVIEW' ? 1 : 0
        } : null);
      } else {
        setFirstPageVerified(false);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'First page verification failed');
    } finally {
      setVerifyingFirstPage(false);
    }
  };

  // Step 2: Start Bulk Processing for all remaining pages
  const handleStartBulkScan = async () => {
    if (!currentBatch) return;
    if (!hasAnswerKey) {
      setErrorMsg("कृपया पहले Answer Key दर्ज करें!");
      return;
    }
    setIsBulkProcessing(true);
    setErrorMsg(null);

    try {
      await omrApi.startBulkProcess(currentBatch.id, selectedClass, quizName, activeExamId);
      
      const interval = setInterval(async () => {
        try {
          const progress = await omrApi.getBatchProgress(currentBatch.id);
          setCurrentBatch(progress);
          
          if (progress.status === 'COMPLETED' || progress.status === 'FAILED') {
            clearInterval(interval);
            setIsBulkProcessing(false);
            onScanComplete();
          }
        } catch {
          // ignore transient poll error
        }
      }, 1000);
      setPollingInterval(interval);
    } catch (err: any) {
      setIsBulkProcessing(false);
      setErrorMsg(err.message || 'Failed to start bulk scan');
    }
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* 1. Active Exam Profile Summary Header */}
      <div className="bg-white border border-sky-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black text-sky-700 tracking-wider">
              Step 4: OMR Scanner • {t.examProfile}
            </span>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <span className="font-extrabold text-slate-900 text-sm">{selectedClass}</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-700 text-xs font-semibold">{quizName || 'General Exam'}</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-500 text-xs font-mono">{examDate}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <div className="text-xs text-slate-600 bg-sky-50 px-3 py-1.5 rounded-full border border-sky-200 flex items-center space-x-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-bold">1 Sheet per page (Multi-page PDF)</span>
          </div>
        </div>
      </div>

      {/* 2. WARNING BANNER IF NO ANSWER KEY IS CONFIGURED */}
      {!checkingKey && !hasAnswerKey && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-6 shadow-md text-amber-950 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 rounded-2xl bg-amber-200 text-amber-900 flex-shrink-0">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-base font-black text-amber-900">
                ⚠️ आवश्यक सूचना: Answer Key (उत्तर कुंजी) दर्ज नहीं है!
              </h3>
              <p className="text-xs text-amber-800 mt-1 font-medium leading-relaxed">
                बिना उत्तर कुंजी के OMR शीट की जाँच नहीं की जा सकती। कृपया OMR शीट स्कैन करने से पहले Step 2 में जाकर Answer Key दर्ज करें या भरी हुई मास्टर शीट अपलोड करें।
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab && onNavigateTab('answer-key')}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-md whitespace-nowrap transition"
          >
            <KeyRound className="w-4 h-4" />
            <span>उत्तर कुंजी सेट करें (Step 2) ➔</span>
          </button>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold shadow-sm">
          {errorMsg}
        </div>
      )}

      {/* 3. UPLOAD DROP ZONE */}
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => {
          if (!hasAnswerKey) {
            setErrorMsg("कृपया पहले Answer Key दर्ज करें! बिना Answer Key के OMR शीट स्कैन नहीं की जा सकती।");
            return;
          }
          fileInputRef.current?.click();
        }}
        className={`border-2 border-dashed rounded-3xl p-8 sm:p-10 text-center transition-all ${
          !hasAnswerKey
            ? 'border-slate-300 bg-slate-100/70 cursor-not-allowed opacity-75'
            : isDragging
            ? 'border-blue-500 bg-sky-50 scale-[1.01] cursor-pointer'
            : 'border-sky-300 bg-white hover:border-blue-500 hover:bg-sky-50/50 cursor-pointer shadow-sm'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          disabled={!hasAnswerKey}
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
        />

        <div className="max-w-md mx-auto space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-sky-100 text-blue-600 flex items-center justify-center mx-auto shadow-sm">
            {uploading ? (
              <Loader2 className="w-7 h-7 animate-spin" />
            ) : (
              <Upload className="w-7 h-7" />
            )}
          </div>

          <div>
            <h3 className="font-extrabold text-slate-800 text-base">
              {uploading ? 'Uploading document...' : t.uploadPrompt}
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {t.uploadNote}
            </p>
          </div>

          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-[11px] font-bold">
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span>ClassGrade 100-Question Form V2 Ready</span>
          </div>
        </div>
      </div>

      {/* 4. ACTIVE BATCH PROGRESS CARD */}
      {currentBatch && (
        <div className="bg-white border border-sky-200 rounded-3xl p-6 shadow-md space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sky-100 gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-sky-100 text-blue-600">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-sm">{currentBatch.filename}</h4>
                <p className="text-xs text-slate-500 font-medium">
                  Total Pages Detected: <span className="font-bold text-slate-800">{currentBatch.total_pages}</span> (1 student per page)
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                currentBatch.status === 'COMPLETED'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : currentBatch.status === 'PROCESSING'
                  ? 'bg-blue-100 text-blue-800 border border-blue-300 animate-pulse'
                  : 'bg-amber-100 text-amber-800 border border-amber-300'
              }`}>
                {currentBatch.status}
              </span>
            </div>
          </div>

          {/* Verification / Process Action Row */}
          {!firstPageVerified && currentBatch.status === 'PENDING' && (
            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <h5 className="font-black text-slate-900 text-xs sm:text-sm">
                  Step 1: First Page Calibration & Alignment Check
                </h5>
                <p className="text-xs text-slate-600 font-medium">
                  Scan and verify Page 1 first to confirm student ID bubble detection and 4-point homography alignment.
                </p>
              </div>

              <button
                onClick={handleVerifyFirstPage}
                disabled={verifyingFirstPage || !hasAnswerKey}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md transition disabled:opacity-50 whitespace-nowrap inline-flex items-center justify-center space-x-2"
              >
                {verifyingFirstPage ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Page 1...</span>
                  </>
                ) : (
                  <>
                    <Crosshair className="w-4 h-4" />
                    <span>Verify First Page ➔</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Page 1 Verification Succeeded -> Offer Bulk Scan */}
          {firstPageVerified && currentBatch.status !== 'COMPLETED' && !isBulkProcessing && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <h5 className="font-black text-emerald-950 text-xs sm:text-sm">
                    Page 1 Verified Successfully! Ready for all {currentBatch.total_pages} Pages.
                  </h5>
                </div>
                <p className="text-xs text-emerald-800 font-medium">
                  Student ID read, calibration markers aligned. Click below to evaluate all remaining sheets in the PDF.
                </p>
              </div>

              <button
                onClick={handleStartBulkScan}
                disabled={isBulkProcessing || !hasAnswerKey}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition whitespace-nowrap inline-flex items-center justify-center space-x-2"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Process All {currentBatch.total_pages} Pages ➔</span>
              </button>
            </div>
          )}

          {/* Live Progress Bar during Bulk Scanning */}
          {isBulkProcessing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Processing Pages... ({currentBatch.processed_pages} / {currentBatch.total_pages})</span>
                <span className="text-blue-600 font-mono">
                  {Math.round((currentBatch.processed_pages / currentBatch.total_pages) * 100)}%
                </span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
                  style={{ width: `${(currentBatch.processed_pages / currentBatch.total_pages) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. Navigation Bar */}
      <div className="bg-white border border-sky-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
        <button
          onClick={() => onNavigateTab && onNavigateTab('settings')}
          className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back: Step 3 - Settings (मूल्यांकन सेटिंग्स)</span>
        </button>

        <button
          onClick={() => onNavigateTab && onNavigateTab('results')}
          className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/25 transition"
        >
          <span>View All Results (परिणाम तालिका)</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

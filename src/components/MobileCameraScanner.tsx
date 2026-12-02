import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Camera,
  Zap,
  ZapOff,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Scan,
  Sparkles,
  FileCheck2,
  Loader2,
  KeyRound,
  ArrowLeft
} from 'lucide-react';
import { omrApi, formatMarks } from '../services/omrApi';

interface MobileCameraScannerProps {
  quizName: string;
  activeExamId?: number;
  onScanSaved: () => void;
  onNavigateTab?: (tab: string) => void;
  onBack?: () => void;
}

export const MobileCameraScanner: React.FC<MobileCameraScannerProps> = ({
  quizName,
  activeExamId = 1,
  onScanSaved,
  onNavigateTab,
  onBack,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const loopTimerRef = useRef<any>(null);
  const isCheckingRef = useRef<boolean>(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [autoCapture, setAutoCapture] = useState(true);
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);

  const [hasAnswerKey, setHasAnswerKey] = useState(true);
  const [statusText, setStatusText] = useState('कैमरा शुरू हो रहा है...');
  const [markersReady, setMarkersReady] = useState(false);
  const [sharpness, setSharpness] = useState<number>(0);

  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const playSuccessBeep = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1320, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // Audio optional
    }
  };

  const stopCamera = useCallback(() => {
    if (loopTimerRef.current) {
      clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'मोबाइल कैमरा केवल HTTPS लिंक (या localhost) पर काम करता है। कृपया HTTPS URL से खोलें या Manual/Bulk Upload का उपयोग करें।'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const track = stream.getVideoTracks()[0];
      const caps: any = track.getCapabilities ? track.getCapabilities() : {};
      if (caps.torch) setTorchSupported(true);

      // Enable continuous autofocus if supported
      if (caps.focusMode && Array.isArray(caps.focusMode) && caps.focusMode.includes('continuous')) {
        try {
          await track.applyConstraints({ advanced: [{ focusMode: 'continuous' } as any] });
        } catch {
          // ignore
        }
      }

      setCameraActive(true);
      setStatusText('4 काले कोने फ्रेम में लाएं...');
    } catch (err: any) {
      setCameraError(err?.message || 'कैमरा एक्सेस की अनुमति नहीं मिली। कृपया ब्राउज़र में Camera Permission Allow करें।');
    }
  }, []);

  useEffect(() => {
    omrApi
      .getAnswerKey(activeExamId)
      .then((d) => setHasAnswerKey(Object.keys(d.answer_key || {}).length > 0))
      .catch(() => setHasAnswerKey(false));
    startCamera();
    return () => stopCamera();
  }, [activeExamId, startCamera, stopCamera]);

  const toggleTorch = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    try {
      const next = !torchOn;
      await track.applyConstraints({ advanced: [{ torch: next } as any] });
      setTorchOn(next);
    } catch {
      // ignore
    }
  };

  const captureBlob = (scaleWidth?: number): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.videoWidth === 0) return resolve(null);

      const targetW = scaleWidth && video.videoWidth > scaleWidth ? scaleWidth : video.videoWidth;
      const targetH = Math.round((video.videoHeight / video.videoWidth) * targetW);
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(null);
      ctx.drawImage(video, 0, 0, targetW, targetH);
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.92);
    });
  };

  const performScan = useCallback(async () => {
    if (isScanning || scanResult) return;
    setIsScanning(true);
    setScanError(null);
    setStatusText('OMR शीट स्कैन व Google Sheet से लिंक हो रही है...');

    try {
      const blob = await captureBlob();
      if (!blob) throw new Error('कैमरा फ्रेम प्राप्त नहीं हुआ');

      const res = await omrApi.scanCameraFrame(blob, quizName, activeExamId);
      if (!res.success) {
        setScanError(res.error || 'OMR कोने स्पष्ट नहीं दिखे, कृपया पुनः प्रयास करें।');
        setStatusText('पुनः फोकस करें...');
      } else {
        playSuccessBeep();
        setScanResult(res);
        onScanSaved();
      }
    } catch (err: any) {
      setScanError(err.message || 'स्कैन विफल रहा');
    } finally {
      setIsScanning(false);
    }
  }, [isScanning, scanResult, quizName, activeExamId, onScanSaved]);

  // Auto-focus & auto-capture polling loop
  useEffect(() => {
    if (!cameraActive || !autoCapture || scanResult || isScanning || !hasAnswerKey) {
      if (loopTimerRef.current) {
        clearInterval(loopTimerRef.current);
        loopTimerRef.current = null;
      }
      return;
    }

    loopTimerRef.current = setInterval(async () => {
      if (isCheckingRef.current || isScanning || scanResult) return;
      isCheckingRef.current = true;
      try {
        const previewBlob = await captureBlob(720);
        if (!previewBlob) return;
        const chk = await omrApi.checkCameraFrame(previewBlob);
        setMarkersReady(chk.markers_found);
        setSharpness(chk.sharpness);
        setStatusText(chk.reason);

        if (chk.ready_to_capture) {
          await performScan();
        }
      } catch {
        // ignore transient network glitches during live preview
      } finally {
        isCheckingRef.current = false;
      }
    }, 550);

    return () => {
      if (loopTimerRef.current) {
        clearInterval(loopTimerRef.current);
        loopTimerRef.current = null;
      }
    };
  }, [cameraActive, autoCapture, scanResult, isScanning, hasAnswerKey, performScan]);

  const handleScanNext = () => {
    setScanResult(null);
    setScanError(null);
    setMarkersReady(false);
    setStatusText('अगली OMR शीट के 4 काले कोने फ्रेम में लाएं...');
  };

  const handleBack = () => {
    stopCamera();
    if (onBack) {
      onBack();
    } else if (onNavigateTab) {
      onNavigateTab('dashboard');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col overflow-hidden">
      {/* Top Floating Camera Bar */}
      <div className="bg-black/80 backdrop-blur-md text-white px-3 py-2.5 flex items-center justify-between border-b border-white/10 shrink-0 z-20">
        <button
          onClick={handleBack}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-black transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="text-center">
          <div className="text-xs font-black tracking-wide text-white flex items-center justify-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-sky-400" />
            <span>Live OMR Camera</span>
          </div>
          <div className="text-[10px] text-slate-300 truncate max-w-[140px]">{quizName}</div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setAutoCapture(!autoCapture)}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border transition flex items-center gap-1 ${
              autoCapture
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                : 'bg-white/10 border-white/20 text-slate-300'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            {autoCapture ? 'Auto' : 'Manual'}
          </button>

          {torchSupported && (
            <button
              onClick={toggleTorch}
              className={`p-1.5 rounded-xl border ${
                torchOn ? 'bg-amber-400 text-slate-950 border-amber-500' : 'bg-white/10 text-white border-white/20'
              }`}
              title="Flashlight"
            >
              {torchOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {!hasAnswerKey && !scanResult && (
        <div className="bg-amber-500 text-slate-950 px-3 py-2 flex items-center justify-between gap-2 text-xs font-black shrink-0 z-20">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>पहले Answer Key सेट करें, तभी लाइव स्कैनिंग चलेगी।</span>
          </div>
          {onNavigateTab && (
            <button
              onClick={() => {
                stopCamera();
                onNavigateTab('answer-key');
              }}
              className="px-2.5 py-1 bg-slate-950 text-white rounded-lg text-[11px] font-black shrink-0"
            >
              Answer Key भरें
            </button>
          )}
        </div>
      )}

      {/* Camera Viewfinder OR ZipGrade Result Overlay */}
      {scanResult ? (
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-slate-950">
          <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl border-2 border-emerald-400 overflow-hidden animate-fadeIn">
          {/* Top Save Banner */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-100" />
              <div>
                <div className="font-black text-sm sm:text-base">
                  {scanResult.saved_google_sheet
                    ? '✅ अंक Google Sheet में सेव हो गए!'
                    : '✅ स्कैन सफल (लोकल सेव — Sheet Write Key पेंडिंग)'}
                </div>
                <div className="text-[11px] text-emerald-100">
                  Roll No Detect Method: {scanResult.id_method}
                </div>
              </div>
            </div>
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-black">
              Roll: {scanResult.roll_no || 'N/A'}
            </span>
          </div>

          {/* Student Details Card (Linked from Google Sheet) */}
          <div className="p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase">Student Name</div>
                <div className="font-black text-slate-900 text-sm">{scanResult.student_name}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase">Father Name</div>
                <div className="font-bold text-slate-700 text-sm">
                  {scanResult.student?.father_name || '-'}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase">Level</div>
                <div className="font-bold text-blue-700 text-xs">{scanResult.level}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase">Village</div>
                <div className="font-bold text-slate-700 text-sm">
                  {scanResult.student?.village || '-'}
                </div>
              </div>
            </div>

            {/* Marks Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="bg-blue-600 text-white rounded-2xl p-3">
                <div className="text-[10px] font-bold uppercase opacity-80">Obtained / Total</div>
                <div className="text-lg sm:text-xl font-black">
                  {formatMarks(scanResult.score_data?.score)} / {formatMarks(scanResult.score_data?.total_marks || 300)}
                </div>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
                <div className="text-[10px] font-bold text-emerald-600 uppercase">Correct</div>
                <div className="text-xl font-black text-emerald-700">
                  {scanResult.score_data?.correct}
                </div>
              </div>
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3">
                <div className="text-[10px] font-bold text-rose-600 uppercase">Wrong</div>
                <div className="text-xl font-black text-rose-700">
                  {scanResult.score_data?.wrong}
                </div>
              </div>
              <div className="bg-slate-100 border border-slate-200 rounded-2xl p-3">
                <div className="text-[10px] font-bold text-slate-500 uppercase">Percent</div>
                <div className="text-xl font-black text-slate-800">
                  {formatMarks(scanResult.score_data?.percentage)}%
                </div>
              </div>
            </div>

            {/* ZipGrade Checked Sheet Overlay Preview */}
            {scanResult.overlay_image_url && (
              <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-900">
                <div className="px-3 py-1.5 bg-slate-800 text-slate-200 text-xs font-bold flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-emerald-400" />
                  Checked OMR Sheet Overlay (Green = Correct, Red = Wrong)
                </div>
                <img
                  src={scanResult.overlay_image_url}
                  alt="Checked OMR"
                  className="w-full max-h-[380px] object-contain mx-auto"
                />
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={handleScanNext}
                className="flex-1 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm sm:text-base shadow-lg flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <Scan className="w-5 h-5" />
                अगली OMR शीट स्कैन करें
              </button>
              <button
                onClick={handleBack}
                className="px-5 py-3.5 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-black text-sm flex items-center justify-center gap-2 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            </div>
          </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 relative bg-black overflow-hidden">
          {cameraError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white space-y-4">
              <AlertTriangle className="w-12 h-12 text-amber-400" />
              <p className="text-sm font-bold max-w-md">{cameraError}</p>
              <button
                onClick={startCamera}
                className="px-5 py-2.5 bg-blue-600 rounded-xl text-xs font-black flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" /> कैमरा पुनः प्रयास करें
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* 4 Corner Alignment Guides */}
              <div className="absolute inset-5 sm:inset-8 pointer-events-none">
                <div className={`absolute top-0 left-0 w-9 h-9 border-t-4 border-l-4 rounded-tl-lg transition-colors ${markersReady ? 'border-emerald-400' : 'border-amber-400'}`} />
                <div className={`absolute top-0 right-0 w-9 h-9 border-t-4 border-r-4 rounded-tr-lg transition-colors ${markersReady ? 'border-emerald-400' : 'border-amber-400'}`} />
                <div className={`absolute bottom-0 left-0 w-9 h-9 border-b-4 border-l-4 rounded-bl-lg transition-colors ${markersReady ? 'border-emerald-400' : 'border-amber-400'}`} />
                <div className={`absolute bottom-0 right-0 w-9 h-9 border-b-4 border-r-4 rounded-br-lg transition-colors ${markersReady ? 'border-emerald-400' : 'border-amber-400'}`} />
              </div>

              {/* Top Status Pill */}
              <div className="absolute top-3 left-3 right-3 flex justify-center pointer-events-none">
                <div
                  className={`px-4 py-1.5 rounded-full text-xs font-black backdrop-blur-md shadow-lg flex items-center gap-2 ${
                    isScanning
                      ? 'bg-blue-600/90 text-white'
                      : markersReady
                      ? 'bg-emerald-600/90 text-white'
                      : 'bg-slate-900/80 text-amber-300 border border-amber-400/40'
                  }`}
                >
                  {isScanning && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{statusText}</span>
                  {sharpness > 0 && <span className="opacity-70 text-[10px]">({sharpness})</span>}
                </div>
              </div>

              {/* Error Toast */}
              {scanError && (
                <div className="absolute bottom-20 left-4 right-4 bg-rose-600/95 text-white text-xs font-bold px-4 py-2.5 rounded-xl text-center shadow-lg">
                  {scanError}
                </div>
              )}

              {/* Bottom Manual Capture Button */}
              <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                <button
                  onClick={performScan}
                  disabled={isScanning || !hasAnswerKey}
                  className="px-6 py-3 rounded-full bg-white text-slate-950 font-black text-sm shadow-2xl border-4 border-blue-500 flex items-center gap-2 active:scale-95 transition disabled:opacity-50"
                >
                  {isScanning ? (
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                  ) : (
                    <Camera className="w-5 h-5 text-blue-600" />
                  )}
                  {isScanning ? 'स्कैन हो रहा है...' : 'मैनुअल कैप्चर (Capture Now)'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

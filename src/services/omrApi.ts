import type { Batch, ScanResult, TemplateInfo, AnalyticsData, SettingsData } from '../types/omr';

const isCapacitorNative =
  typeof window !== 'undefined' &&
  (window.location.protocol === 'capacitor:' ||
    (window.location.hostname === 'localhost' && !window.location.port));

const API_BASE = (
  (import.meta as any).env?.VITE_API_BASE ||
  (isCapacitorNative ? 'https://omr-scanner-backend-71jk.onrender.com/api' : '/api')
).replace(/\/$/, '');

export function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('omr_admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function formatMarks(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '-';
  const num = Math.round(Number(val) * 100) / 100;
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

export const omrApi = {
  async getTemplate(): Promise<TemplateInfo> {
    const res = await fetch(`${API_BASE}/template`);
    if (!res.ok) throw new Error('Failed to load template');
    return res.json();
  },

  async uploadFile(file: File): Promise<{ batch_id: string; filename: string; total_pages: number; file_url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Upload failed');
    }
    return res.json();
  },

  async processPage(
    batchId: string,
    pageNumber: number = 1,
    manualCorners?: number[][],
    studentClass?: string,
    quizName?: string,
    examId: number = 1
  ): Promise<any> {
    const res = await fetch(`${API_BASE}/process-page`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({
        batch_id: batchId,
        page_number: pageNumber,
        manual_corners: manualCorners,
        student_class: studentClass,
        quiz_name: quizName,
        exam_id: examId,
      }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Page processing failed');
    }
    return res.json();
  },

  async startBulkProcess(batchId: string, studentClass?: string, quizName?: string, examId: number = 1): Promise<any> {
    const res = await fetch(`${API_BASE}/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({
        batch_id: batchId,
        student_class: studentClass,
        quiz_name: quizName,
        exam_id: examId,
      }),
    });
    if (!res.ok) throw new Error('Failed to start bulk scan');
    return res.json();
  },

  async getBatchProgress(batchId: string): Promise<Batch> {
    const res = await fetch(`${API_BASE}/batches/${batchId}/progress`, { headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to fetch batch progress');
    return res.json();
  },

  async getResults(params?: { batch_id?: string; status?: string; search?: string; exam_id?: number }): Promise<ScanResult[]> {
    const query = new URLSearchParams();
    if (params?.batch_id) query.append('batch_id', params.batch_id);
    if (params?.status) query.append('status', params.status);
    if (params?.search) query.append('search', params.search);
    if (params?.exam_id !== undefined) query.append('exam_id', String(params.exam_id));

    const res = await fetch(`${API_BASE}/results?${query.toString()}`, { headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to load results');
    return res.json();
  },

  async getResultById(id: number): Promise<ScanResult> {
    const res = await fetch(`${API_BASE}/results/${id}`, { headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to load student result');
    return res.json();
  },

  async updateResult(
    id: number,
    corrections: Record<string, string>,
    studentDetails?: { student_id?: string; student_name?: string; student_class?: string }
  ): Promise<any> {
    const res = await fetch(`${API_BASE}/results/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({
        corrections,
        ...studentDetails,
      }),
    });
    if (!res.ok) throw new Error('Failed to update result');
    return res.json();
  },

  async deleteResult(id: number): Promise<any> {
    const res = await fetch(`${API_BASE}/results/${id}`, { method: 'DELETE', headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to delete result');
    return res.json();
  },

  async clearAllResults(): Promise<any> {
    const res = await fetch(`${API_BASE}/results`, { method: 'DELETE', headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to clear results');
    return res.json();
  },

  async getClasses(): Promise<{ classes: any[] }> {
    const res = await fetch(`${API_BASE}/classes`, { headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to load classes');
    return res.json();
  },

  async createClass(payload: {
    title: string;
    total_questions?: number;
    marks_per_right?: number;
    negative_marks?: number;
    pass_percentage?: number;
  }): Promise<{ success: boolean; class: any }> {
    const res = await fetch(`${API_BASE}/classes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to create class');
    }
    return res.json();
  },

  async deleteClass(classId: number): Promise<any> {
    const res = await fetch(`${API_BASE}/classes/${classId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to delete class');
    }
    return res.json();
  },

  async getAnswerKey(examId: number = 1): Promise<{ exam_id: number; answer_key: Record<string, string>; total_set: number }> {
    const res = await fetch(`${API_BASE}/answer-key?exam_id=${examId}`, { headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to load answer key');
    return res.json();
  },

  async saveAnswerKey(answers: Record<string, string>, examId: number = 1): Promise<any> {
    const res = await fetch(`${API_BASE}/answer-key?exam_id=${examId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ answers, exam_id: examId }),
    });
    if (!res.ok) throw new Error('Failed to save answer key');
    return res.json();
  },

  async clearAnswerKey(examId: number = 1): Promise<any> {
    const res = await fetch(`${API_BASE}/answer-key/clear?exam_id=${examId}`, { method: 'POST', headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to clear key');
    return res.json();
  },

  async importAnswerKeyCsv(file: File, examId: number = 1): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/answer-key/import-csv?exam_id=${examId}`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Import failed');
    }
    return res.json();
  },

  async uploadAnswerKeySheet(file: File, examId: number = 1): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/answer-key/upload-sheet?exam_id=${examId}`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to scan answer key sheet');
    }
    return res.json();
  },

  async getSettings(): Promise<SettingsData> {
    const res = await fetch(`${API_BASE}/settings`, { headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to fetch settings');
    return res.json();
  },

  async saveSettings(settings: SettingsData): Promise<any> {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({
        marks_correct: settings.marks_correct,
        negative_marks: settings.negative_marks,
        blank_marks: settings.blank_marks,
        pass_percentage: settings.pass_percentage,
        empty_threshold: settings.thresholds.emptyThreshold,
        filled_threshold: settings.thresholds.filledThreshold,
        ambiguous_threshold: settings.thresholds.ambiguousThreshold,
        confidence_threshold: settings.thresholds.confidenceThreshold,
      }),
    });
    if (!res.ok) throw new Error('Failed to save settings');
    return res.json();
  },

  async getAnalytics(examId?: number): Promise<AnalyticsData> {
    const query = examId !== undefined ? `?exam_id=${examId}` : '';
    const res = await fetch(`${API_BASE}/analytics${query}`, { headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to load analytics');
    return res.json();
  },

  async generateTestData(mode: 'single_sheet' | 'bulk_pdf', count: number = 10, testType: string = 'normal'): Promise<any> {
    const res = await fetch(`${API_BASE}/test/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ mode, student_count: count, test_type: testType }),
    });
    if (!res.ok) throw new Error('Failed to generate test data');
    return res.json();
  },

  async getSheetStatus(): Promise<{
    sheet_id: string;
    write_enabled: boolean;
    write_method?: string;
    apps_script_url?: string;
    service_account_email: string | null;
    mode: string;
  }> {
    const res = await fetch(`${API_BASE}/sheet/status`, { headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to load sheet status');
    return res.json();
  },

  async syncSheet(): Promise<{ success: boolean; synced: number; source: string }> {
    const res = await fetch(`${API_BASE}/sheet/sync`, { method: 'POST', headers: { ...getAuthHeaders() } });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Sheet sync failed');
    }
    return res.json();
  },

  async getSheetStudents(refresh: boolean = false): Promise<{ students: any[]; total: number }> {
    const url = refresh ? `${API_BASE}/sheet/students?refresh=true` : `${API_BASE}/sheet/students`;
    const res = await fetch(url, { headers: { ...getAuthHeaders() } });
    if (!res.ok) throw new Error('Failed to fetch students');
    return res.json();
  },

  async searchStudentByRoll(rollNo: string): Promise<{ success: boolean; student: any }> {
    const res = await fetch(`${API_BASE}/sheet/student/${encodeURIComponent(rollNo.trim())}`, {
      headers: { ...getAuthHeaders() },
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Student not found');
    }
    return res.json();
  },

  async uploadGoogleCredentials(file: File): Promise<{ success: boolean; service_account_email: string }> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/sheet/upload-credentials`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Invalid credentials file');
    }
    return res.json();
  },

  async checkCameraFrame(blob: Blob): Promise<{
    ready_to_capture: boolean;
    markers_found: boolean;
    sharpness: number;
    reason: string;
    corners: number[][] | null;
  }> {
    const formData = new FormData();
    formData.append('file', blob, 'frame.jpg');
    const res = await fetch(`${API_BASE}/camera/check-frame`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Frame check failed');
    return res.json();
  },

  async scanCameraFrame(
    blob: Blob,
    quizName: string = 'GK EXAM 2026',
    examId: number = 1,
    corners?: number[][]
  ): Promise<any> {
    const formData = new FormData();
    formData.append('file', blob, 'capture.jpg');
    formData.append('quiz_name', quizName);
    formData.append('exam_id', String(examId));
    if (corners && corners.length === 4) {
      formData.append('corners', JSON.stringify(corners));
    }
    const res = await fetch(`${API_BASE}/camera/scan-frame`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Scan failed');
    }
    return res.json();
  },

  async generateRanking(): Promise<{
    success: boolean;
    total_ranked: number;
    levels_count: number;
    toppers_by_level: Record<string, any[]>;
    google_sheet_sync: any;
    topper_pdf_url: string;
  }> {
    const res = await fetch(`${API_BASE}/results/generate-ranking`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Ranking failed');
    }
    return res.json();
  },

  async updateSheetStudent(
    rollNo: string,
    payload: {
      name?: string;
      father_name?: string;
      village?: string;
      level?: string;
      marks?: number;
      total_marks?: number;
      rank?: number;
    }
  ): Promise<any> {
    const res = await fetch(`${API_BASE}/sheet/student/${encodeURIComponent(rollNo)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to update student');
    }
    return res.json();
  },

  async deleteSheetStudentResult(rollNo: string): Promise<any> {
    const res = await fetch(`${API_BASE}/sheet/student/${encodeURIComponent(rollNo)}/result`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to delete student result');
    }
    return res.json();
  },

  getCertificateDownloadUrl(rollNo: string, ownerEmail?: string): string {
    const base = `${API_BASE}/certificate/${encodeURIComponent(rollNo.trim())}`;
    return ownerEmail ? `${base}?u=${encodeURIComponent(ownerEmail)}` : base;
  },

  async refreshCertificateTemplate(): Promise<any> {
    const res = await fetch(`${API_BASE}/certificate/refresh-template`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
    });
    if (!res.ok) throw new Error('Failed to refresh certificate template');
    return res.json();
  },

  async getCertificateTemplateInfo(): Promise<{ slide_id: string; slide_url: string }> {
    const res = await fetch(`${API_BASE}/certificate/template-info`, {
      headers: { ...getAuthHeaders() },
    });
    if (!res.ok) throw new Error('Failed to load slide template info');
    return res.json();
  },

  async setCertificateTemplate(slideUrl: string): Promise<{ success: boolean; slide_id: string; slide_url: string }> {
    const res = await fetch(`${API_BASE}/certificate/set-template`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ slide_url: slideUrl }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to update slide template');
    }
    return res.json();
  },

  async setManualSheet(sheetUrl: string): Promise<{ success: boolean; sheet_id: string }> {
    const res = await fetch(`${API_BASE}/sheet/set-manual-sheet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ sheet_url: sheetUrl }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to update Google Sheet');
    }
    return res.json();
  },

  async setAppsScriptUrl(url: string): Promise<{ success: boolean; apps_script_url: string }> {
    const res = await fetch(`${API_BASE}/sheet/set-apps-script`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ url }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to save Apps Script URL');
    }
    return res.json();
  },

  async login(email: string, password: string): Promise<{
    success: boolean;
    token: string;
    email: string;
    name: string;
    role: 'admin' | 'user';
    sheet_id: string;
    slide_id: string;
  }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Login failed');
    }
    return res.json();
  },

  async register(payload: {
    name: string;
    email: string;
    mobile: string;
    password: string;
    sheet_url: string;
    slide_url?: string;
  }): Promise<{
    success: boolean;
    token: string;
    email: string;
    name: string;
    role: 'admin' | 'user';
    sheet_id: string;
    slide_id: string;
  }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Registration failed');
    }
    return res.json();
  },

  async forgotEmail(mobile: string): Promise<{ success: boolean; accounts: { name: string; email: string }[] }> {
    const res = await fetch(`${API_BASE}/auth/forgot-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'No account found');
    }
    return res.json();
  },

  async forgotPassword(email: string, mobile: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, mobile, new_password: newPassword }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Password reset failed');
    }
    return res.json();
  },

  async verifyToken(): Promise<{
    authenticated: boolean;
    email: string;
    name: string;
    role: 'admin' | 'user';
    sheet_id: string;
    slide_id: string;
  }> {
    const res = await fetch(`${API_BASE}/auth/verify`, {
      headers: { ...getAuthHeaders() },
    });
    if (!res.ok) throw new Error('Not authenticated');
    return res.json();
  },

  async getAdminUsers(): Promise<{ success: boolean; users: any[]; total: number }> {
    const res = await fetch(`${API_BASE}/admin/users`, {
      headers: { ...getAuthHeaders() },
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to load users');
    }
    return res.json();
  },

  async getPublicResult(rollNo: string, ownerEmail?: string): Promise<{ success: boolean; student: any }> {
    const base = `${API_BASE}/public/result/${encodeURIComponent(rollNo.trim())}`;
    const url = ownerEmail ? `${base}?u=${encodeURIComponent(ownerEmail)}` : base;
    const res = await fetch(url);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Result not found');
    }
    return res.json();
  },
};

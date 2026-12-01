export interface Batch {
  id: string;
  filename: string;
  file_path?: string;
  total_pages: number;
  processed_pages: number;
  successful: number;
  needs_review: number;
  failed: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  created_at?: string;
}

export interface QuestionEvaluation {
  question: number;
  student_answer: string;
  correct_answer: string;
  status: 'CORRECT' | 'WRONG' | 'BLANK' | 'MULTIPLE' | 'UNGRADED';
  marks: number;
}

export interface ScanResult {
  id: number;
  batch_id: string;
  page_number: number;
  student_id: string;
  student_name: string;
  student_class: string;
  quiz_name: string;
  raw_image_path?: string;
  aligned_image_path?: string;
  total_questions: number;
  attempted: number;
  correct: number;
  wrong: number;
  blank: number;
  multiple: number;
  score: number;
  percentage: number;
  passed: boolean;
  status: 'SUCCESS' | 'REVIEW' | 'FAILED' | 'ALIGNMENT_FAILED';
  error_message?: string;
  detected_answers: Record<string, string>;
  confidences: Record<string, number>;
  manual_corrections: Record<string, string>;
  evaluations?: Record<string, QuestionEvaluation>;
  created_at?: string;
}

export interface TemplateInfo {
  templateName: string;
  title: string;
  questionCount: number;
  options: string[];
  studentIdDigits: number;
  aspectRatio: number;
  thresholds: {
    emptyThreshold: number;
    filledThreshold: number;
    ambiguousThreshold: number;
    confidenceThreshold: number;
  };
  questionCoordinates: Record<string, Record<string, [number, number]>>;
  studentId: Record<string, Record<string, [number, number]>>;
  keyField: Record<string, [number, number]>;
}

export interface AnalyticsData {
  total_students: number;
  average_score: number;
  highest_score: number;
  lowest_score: number;
  pass_percentage: number;
  needs_review_count: number;
  score_distribution: { range: string; count: number }[];
  question_stats: Record<string, {
    question: number;
    correct_key: string;
    counts: Record<string, number>;
    correct_count: number;
    correct_percentage: number;
    difficulty: 'Easy' | 'Medium' | 'Hard';
  }>;
}

export interface SettingsData {
  marks_correct: number;
  negative_marks: number;
  blank_marks: number;
  pass_percentage: number;
  total_questions: number;
  thresholds: {
    emptyThreshold: number;
    filledThreshold: number;
    ambiguousThreshold: number;
    confidenceThreshold: number;
  };
}

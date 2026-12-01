import React, { useState } from 'react';
import { 
  BarChart3, 
  HelpCircle, 
  CheckCircle2, 
  TrendingUp, 
  AlertCircle 
} from 'lucide-react';
import type { AnalyticsData } from '../types/omr';
import { translations, type Language } from '../utils/translations';

interface QuestionAnalysisProps {
  analytics: AnalyticsData | null;
  lang: Language;
}

export const QuestionAnalysis: React.FC<QuestionAnalysisProps> = ({ analytics, lang }) => {
  const t = translations[lang];
  const [selectedQuestion, setSelectedQuestion] = useState<number>(1);

  const stats = analytics?.question_stats || {};
  const totalStudents = analytics?.total_students || 0;

  const currentQStat = stats[String(selectedQuestion)];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">{t.questionAnalysis}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Detailed item response analysis across all 100 questions. 
            Identify student misconceptions, hard questions, and distractor option frequencies.
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase">Evaluated Students</span>
            <span className="text-base font-bold text-white">{totalStudents}</span>
          </div>
          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase">Avg Score</span>
            <span className="text-base font-bold text-purple-300">{analytics?.average_score || 0}</span>
          </div>
          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase">Pass Rate</span>
            <span className="text-base font-bold text-emerald-400">{analytics?.pass_percentage || 0}%</span>
          </div>
        </div>
      </div>

      {/* Selected Question Detail Card */}
      {currentQStat && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
            <div className="flex items-center space-x-3">
              <span className="w-10 h-10 rounded-xl bg-blue-600 text-white font-mono font-bold text-base flex items-center justify-center">
                Q{selectedQuestion}
              </span>
              <div>
                <h3 className="font-bold text-white text-base">
                  Question #{selectedQuestion} Deep-Dive
                </h3>
                <p className="text-xs text-slate-400">
                  Correct Answer Key: <b className="text-emerald-400 font-mono text-sm">{currentQStat.correct_key || 'Not Set'}</b> | 
                  Difficulty: <b className={`${
                    currentQStat.difficulty === 'Easy' ? 'text-emerald-400' : currentQStat.difficulty === 'Medium' ? 'text-amber-400' : 'text-rose-400'
                  }`}>{currentQStat.difficulty}</b>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-400">Success Rate:</span>
              <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 font-bold text-sm">
                {currentQStat.correct_percentage}% ({currentQStat.correct_count} / {totalStudents})
              </span>
            </div>
          </div>

          {/* Option Frequencies Bar Chart */}
          <div className="mt-5 space-y-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Option Selection Distribution (Distractor Analysis)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              {['A', 'B', 'C', 'D', 'E', 'BLANK'].map((opt) => {
                const count = currentQStat.counts[opt] || 0;
                const pct = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
                const isCorrect = opt === currentQStat.correct_key;

                return (
                  <div
                    key={opt}
                    className={`p-3.5 rounded-xl border flex flex-col justify-between transition ${
                      isCorrect
                        ? 'bg-emerald-950/40 border-emerald-500/50 shadow-md shadow-emerald-950/50'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-mono font-bold text-sm ${isCorrect ? 'text-emerald-400' : 'text-white'}`}>
                        {opt === 'BLANK' ? 'Blank' : `Option ${opt}`}
                      </span>
                      {isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      )}
                    </div>

                    <div className="mt-4">
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>{count} students</span>
                        <span className="font-bold text-slate-300">{pct}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isCorrect ? 'bg-emerald-500' : 'bg-blue-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 100 Questions Summary Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-white text-sm">All 100 Questions Performance Table</h3>
          <span className="text-xs text-slate-400">Click any row to view option frequency chart above</span>
        </div>

        <div className="overflow-x-auto max-h-[50vh]">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/90 uppercase font-semibold text-slate-400 sticky top-0">
              <tr>
                <th className="py-2.5 px-3">Q#</th>
                <th className="py-2.5 px-3 text-center">Correct Key</th>
                <th className="py-2.5 px-3 text-center">Option A</th>
                <th className="py-2.5 px-3 text-center">Option B</th>
                <th className="py-2.5 px-3 text-center">Option C</th>
                <th className="py-2.5 px-3 text-center">Option D</th>
                <th className="py-2.5 px-3 text-center">Option E</th>
                <th className="py-2.5 px-3 text-center">Blank</th>
                <th className="py-2.5 px-3 text-center">Correct %</th>
                <th className="py-2.5 px-3 text-center">Difficulty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {Array.from({ length: 100 }, (_, i) => i + 1).map((qNum) => {
                const qStat = stats[String(qNum)];
                const isSelected = selectedQuestion === qNum;

                return (
                  <tr
                    key={qNum}
                    onClick={() => setSelectedQuestion(qNum)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? 'bg-blue-600/20 font-semibold'
                        : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-2 px-3 font-mono text-white font-bold">Q{qNum}</td>
                    <td className="py-2 px-3 text-center font-mono font-bold text-amber-300">
                      {qStat?.correct_key || '-'}
                    </td>
                    <td className="py-2 px-3 text-center text-slate-300">{qStat?.counts['A'] || 0}</td>
                    <td className="py-2 px-3 text-center text-slate-300">{qStat?.counts['B'] || 0}</td>
                    <td className="py-2 px-3 text-center text-slate-300">{qStat?.counts['C'] || 0}</td>
                    <td className="py-2 px-3 text-center text-slate-300">{qStat?.counts['D'] || 0}</td>
                    <td className="py-2 px-3 text-center text-slate-300">{qStat?.counts['E'] || 0}</td>
                    <td className="py-2 px-3 text-center text-slate-400">{qStat?.counts['BLANK'] || 0}</td>
                    <td className="py-2 px-3 text-center font-bold text-white">
                      {qStat?.correct_percentage ?? 0}%
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        qStat?.difficulty === 'Easy'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : qStat?.difficulty === 'Medium'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-rose-500/20 text-rose-400'
                      }`}>
                        {qStat?.difficulty || 'Medium'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

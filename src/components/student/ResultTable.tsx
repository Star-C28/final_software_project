import React from 'react';
import { Printer, Award, RotateCcw } from 'lucide-react';
import { ResultItem } from '../../types';
import { Badge } from '../common/Badge';
import { formatSemesterOrdinal } from '../../utils/rollParser';

interface ResultTableProps {
  semesterLabel: string;
  semesterNumber: number;
  results: ResultItem[];
  semesterGpa: number;
  progressiveCgpa?: number;
  ygpa?: number;
  isSecondTerm?: boolean;
  studentName?: string;
  studentRoll?: string;
  onRetakeNavigate?: () => void;
}

export function ResultTable({
  semesterLabel,
  semesterNumber,
  results,
  semesterGpa,
  progressiveCgpa,
  ygpa,
  isSecondTerm,
  studentName,
  studentRoll,
  onRetakeNavigate,
}: ResultTableProps) {
  const totalCredits = results.reduce((sum, r) => sum + (Number(r.credit) || 0), 0);
  const earnedCredits = results
    .filter(r => r.status === 'Passed' && r.gradePoint > 0)
    .reduce((sum, r) => sum + (Number(r.credit) || 0), 0);

  const getGradeVariant = (grade: string, status: string) => {
    if (status === 'Failed' || grade === 'F') return 'danger' as const;
    if (['A+', 'A', 'A-'].includes(grade)) return 'success' as const;
    if (['B+', 'B', 'B-'].includes(grade)) return 'info' as const;
    return 'warning' as const;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-extrabold text-slate-900">{semesterLabel}</h3>
            <Badge variant="info">{results.length} Courses</Badge>
            <Badge variant="neutral">{totalCredits.toFixed(1)} Credits</Badge>
          </div>
          {studentName && studentRoll && (
            <p className="text-xs text-slate-500 mt-0.5">
              {studentName} · <span className="font-mono font-semibold text-emerald-700">{studentRoll}</span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer self-start sm:self-auto print:hidden"
        >
          <Printer className="w-3.5 h-3.5" />
          Print
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Course</th>
              <th className="py-3 px-4 text-center">Credit</th>
              <th className="py-3 px-4 text-center">Grade</th>
              <th className="py-3 px-4 text-center">Point</th>
              <th className="py-3 px-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {results.map(item => {
              const isRetakeEligible = item.status === 'Failed' || ['C+', 'C', 'D', 'F'].includes(item.grade);
              return (
                <tr key={item._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                    {item.courseCode}
                  </td>
                  <td className="py-3 px-4 text-slate-800 font-medium">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>{item.courseName}</span>
                      {item.isRetake && <Badge variant="purple">Retake</Badge>}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center font-semibold text-slate-700 tabular-nums">
                    {Number(item.credit).toFixed(1)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Badge variant={getGradeVariant(item.grade, item.status)}>{item.grade}</Badge>
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-slate-900 tabular-nums">
                    {Number(item.gradePoint).toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {item.status === 'Passed' ? (
                      <div className="inline-flex items-center gap-2">
                        <Badge variant="success">Passed</Badge>
                        {isRetakeEligible && onRetakeNavigate && (
                          <button
                            type="button"
                            onClick={onRetakeNavigate}
                            className="text-[11px] font-semibold text-amber-700 hover:underline cursor-pointer print:hidden"
                          >
                            Improve
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        <Badge variant="danger">Failed</Badge>
                        {onRetakeNavigate && (
                          <button
                            type="button"
                            onClick={onRetakeNavigate}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 hover:underline cursor-pointer print:hidden"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Retake
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Minimal Summary Footer */}
      <div className="px-5 py-3.5 bg-emerald-50/60 border-t border-emerald-100 flex flex-wrap items-center gap-5 text-xs">
        <div>
          <span className="text-slate-500">Credits:</span>{' '}
          <strong className="text-slate-900 tabular-nums">
            {earnedCredits.toFixed(1)} / {totalCredits.toFixed(1)}
          </strong>
        </div>
        <div>
          <span className="text-slate-500">SGPA:</span>{' '}
          <strong className="text-emerald-800 text-sm font-extrabold tabular-nums">
            {semesterGpa.toFixed(2)}
          </strong>
        </div>
        {progressiveCgpa !== undefined && (
          <div>
            <span className="text-slate-500">CGPA ({formatSemesterOrdinal(semesterNumber)}):</span>{' '}
            <strong className="text-indigo-800 text-sm font-extrabold tabular-nums">
              {progressiveCgpa.toFixed(2)}
            </strong>
          </div>
        )}
        {ygpa !== undefined && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100/80 border border-amber-200 text-amber-900">
            <Award className="w-3.5 h-3.5 text-amber-700" />
            <span>YGPA:</span>
            <strong className="font-extrabold tabular-nums">{ygpa.toFixed(2)}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

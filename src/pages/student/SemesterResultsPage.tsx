import React, { useEffect, useState } from 'react';
import { Award, TrendingUp, BookOpen, Calculator } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { ResultItem, Semester, StudentAnalytics } from '../../types';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { ResultTable } from '../../components/student/ResultTable';
import { EmptyState, LoadingSkeleton } from '../../components/common/EmptyState';
import { formatSemesterOrdinal } from '../../utils/rollParser';

interface SemesterResultsPageProps {
  onNavigate: (page: string) => void;
}

export function SemesterResultsPage({ onNavigate }: SemesterResultsPageProps) {
  const { student } = useAuth();
  const [results, setResults] = useState<ResultItem[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [analytics, setAnalytics] = useState<StudentAnalytics | null>(null);
  const [selectedSem, setSelectedSem] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!student?.studentId) return;
    setIsLoading(true);
    Promise.all([
      api.getStudentResults(student.studentId),
      api.getSemesters(),
      api.getStudentPerformance(student.studentId),
    ])
      .then(([resData, semData, perfData]) => {
        setResults(resData.data || []);
        setSemesters(semData.data || []);
        setAnalytics(perfData.data);
        const trend = perfData.data.trend || [];
        if (trend.length > 0) {
          setSelectedSem(trend[trend.length - 1].semesterNumber);
        }
      })
      .catch(err => console.error('Failed to load semester results:', err))
      .finally(() => setIsLoading(false));
  }, [student?.studentId]);

  if (isLoading || !student) {
    return <LoadingSkeleton rows={6} />;
  }

  const trend = analytics?.trend || [];
  const yearlyTrend = analytics?.yearlyTrend || [];
  const summary = analytics?.summary;

  const availableSemNumbers = trend.map(t => t.semesterNumber);
  const currentSemMeta = semesters.find(s => s.semesterNumber === selectedSem);
  const currentTrend = trend.find(t => t.semesterNumber === selectedSem);
  const currentYear = Math.ceil(selectedSem / 2);
  const currentYearPerf = yearlyTrend.find(y => y.yearNumber === currentYear);

  const filteredResults = results.filter(r => Number(r.semesterId) === selectedSem);

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Semester Results' }]} onNavigate={onNavigate} />

      <h1 className="text-2xl font-extrabold text-slate-900">Semester Grade Sheets</h1>

      {availableSemNumbers.length === 0 ? (
        <EmptyState
          title="No Results Published"
          description="Published semester grade sheets will appear here."
        />
      ) : (
        <>
          {/* Semester Tabs */}
          <div className="flex flex-wrap gap-2">
            {availableSemNumbers.map(semNum => {
              const semTrend = trend.find(t => t.semesterNumber === semNum);
              const isSelected = semNum === selectedSem;
              return (
                <button
                  key={semNum}
                  type="button"
                  onClick={() => setSelectedSem(semNum)}
                  className={`px-4 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold">{formatSemesterOrdinal(semNum)}</span>
                    {semTrend?.isSecondTerm && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          isSelected ? 'bg-amber-400/25 text-amber-200' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        2nd Term
                      </span>
                    )}
                  </div>
                  {semTrend && (
                    <p
                      className={`text-[11px] mt-0.5 tabular-nums ${
                        isSelected ? 'text-emerald-100' : 'text-slate-500'
                      }`}
                    >
                      SGPA {semTrend.semesterGpa.toFixed(2)} · CGPA {semTrend.overallCgpa.toFixed(2)}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Minimal Metric Cards */}
          {currentTrend && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                  {formatSemesterOrdinal(selectedSem)} SGPA
                </p>
                <p className="text-3xl font-extrabold text-emerald-800 mt-1.5 tabular-nums">
                  {currentTrend.semesterGpa.toFixed(2)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {filteredResults.length} Courses · {currentTrend.totalCredits.toFixed(1)} Credits
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-indigo-700" />
                  CGPA ({formatSemesterOrdinal(selectedSem)})
                </p>
                <p className="text-3xl font-extrabold text-indigo-800 mt-1.5 tabular-nums">
                  {currentTrend.overallCgpa.toFixed(2)}
                </p>
              </div>

              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5" />
                  {currentYearPerf?.yearLabel || `Year ${currentYear}`} YGPA
                </p>
                <p className="text-3xl font-extrabold text-amber-900 mt-1.5 tabular-nums">
                  {currentYearPerf ? currentYearPerf.ygpa.toFixed(2) : '—'}
                </p>
                {currentYearPerf && currentYearPerf.firstTermGpa !== undefined && (
                  <p className="text-xs text-amber-800 mt-1">
                    {currentYearPerf.secondTermGpa !== undefined
                      ? `1st (${currentYearPerf.firstTermGpa.toFixed(2)}) & 2nd (${currentYearPerf.secondTermGpa.toFixed(2)})`
                      : `1st Term (${currentYearPerf.firstTermGpa.toFixed(2)})`}
                  </p>
                )}
              </div>
            </div>
          )}

          <ResultTable
            semesterLabel={currentSemMeta?.label || formatSemesterOrdinal(selectedSem)}
            semesterNumber={selectedSem}
            results={filteredResults}
            semesterGpa={currentTrend?.semesterGpa || 0}
            progressiveCgpa={currentTrend?.overallCgpa}
            ygpa={currentTrend?.ygpa}
            isSecondTerm={currentTrend?.isSecondTerm}
            studentName={student.name}
            studentRoll={student.studentId}
            onRetakeNavigate={() => onNavigate('retake')}
          />

          {summary && (
            <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white rounded-2xl p-5 shadow-md flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5 text-amber-300" />
                </div>
                <p className="text-sm font-bold text-emerald-50">Current Overall Average</p>
              </div>
              <p className="text-2xl font-extrabold text-amber-300 tabular-nums">
                {summary.overallCGPA.toFixed(2)} CGPA
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

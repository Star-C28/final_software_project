import React, { useEffect, useState } from 'react';
import { Award, BookOpen, RotateCcw, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { ResultItem, RetakeItem, StudentAnalytics } from '../../types';
import { StudentProfileHeader } from '../../components/student/StudentProfileHeader';
import { StatCard } from '../../components/common/StatCard';
import { ResultTable } from '../../components/student/ResultTable';
import { PerformanceChart } from '../../components/student/PerformanceChart';
import { LoadingSkeleton } from '../../components/common/EmptyState';
import { Badge } from '../../components/common/Badge';

interface StudentDashboardPageProps {
  onNavigate: (page: string) => void;
}

export function StudentDashboardPage({ onNavigate }: StudentDashboardPageProps) {
  const { student } = useAuth();
  const [analytics, setAnalytics] = useState<StudentAnalytics | null>(null);
  const [latestResults, setLatestResults] = useState<ResultItem[]>([]);
  const [retakes, setRetakes] = useState<RetakeItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!student?.studentId) return;
    setIsLoading(true);
    Promise.all([
      api.getStudentPerformance(student.studentId),
      api.getStudentResults(student.studentId),
      api.getStudentRetakes(student.studentId),
    ])
      .then(([perfRes, resRes, retRes]) => {
        setAnalytics(perfRes.data);
        const allRes = resRes.data || [];
        const trend = perfRes.data.trend || [];
        const latestSem = trend.length > 0 ? trend[trend.length - 1].semesterNumber : 1;
        setLatestResults(allRes.filter(r => Number(r.semesterId) === latestSem));
        setRetakes(retRes.data || []);
      })
      .catch(err => console.error('Failed to load dashboard data:', err))
      .finally(() => setIsLoading(false));
  }, [student?.studentId]);

  if (isLoading || !student) {
    return <LoadingSkeleton rows={5} />;
  }

  const summary = analytics?.summary;
  const trend = analytics?.trend || [];
  const latestSemInfo = trend.length > 0 ? trend[trend.length - 1] : undefined;
  const pendingRetakes = retakes.filter(r => r.status !== 'Cleared');

  return (
    <div className="space-y-6">
      <StudentProfileHeader
        student={student}
        overallCgpa={summary?.overallCGPA}
        currentYgpa={summary?.currentYGPA}
      />

      {/* Minimal Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Overall CGPA"
          value={summary ? summary.overallCGPA.toFixed(2) : '0.00'}
          icon={<Award className="w-5 h-5" />}
          iconColor="text-emerald-700"
          bgColor="bg-emerald-50"
          onClick={() => onNavigate('results')}
        />
        <StatCard
          title="Current YGPA"
          value={summary ? summary.currentYGPA.toFixed(2) : '0.00'}
          icon={<TrendingUp className="w-5 h-5" />}
          iconColor="text-amber-700"
          bgColor="bg-amber-50"
          onClick={() => onNavigate('analytics')}
        />
        <StatCard
          title="Earned Credits"
          value={`${summary?.earnedCredits ?? 0} / ${summary?.totalCredits ?? 172}`}
          icon={<BookOpen className="w-5 h-5" />}
          iconColor="text-indigo-700"
          bgColor="bg-indigo-50"
          onClick={() => onNavigate('results')}
        />
        <StatCard
          title="Retake Eligible"
          value={pendingRetakes.length}
          icon={<RotateCcw className="w-5 h-5" />}
          iconColor={pendingRetakes.length > 0 ? 'text-rose-700' : 'text-emerald-700'}
          bgColor={pendingRetakes.length > 0 ? 'bg-rose-50' : 'bg-emerald-50'}
          onClick={() => onNavigate('retake')}
        />
      </div>

      {pendingRetakes.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
            <p className="text-sm font-bold text-amber-950">
              {pendingRetakes.length} Course{pendingRetakes.length > 1 ? 's' : ''} Eligible for Retake / Improvement
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('retake')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            Retake Center
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {latestSemInfo && latestResults.length > 0 && (
        <ResultTable
          semesterLabel={latestSemInfo.semesterLabel}
          semesterNumber={latestSemInfo.semesterNumber}
          results={latestResults}
          semesterGpa={latestSemInfo.semesterGpa}
          progressiveCgpa={latestSemInfo.overallCgpa}
          ygpa={latestSemInfo.ygpa}
          isSecondTerm={latestSemInfo.isSecondTerm}
          studentName={student.name}
          studentRoll={student.studentId}
          onRetakeNavigate={() => onNavigate('retake')}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-slate-900">GPA &amp; YGPA Trend</h2>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              Details →
            </button>
          </div>
          <PerformanceChart trend={trend} height={270} />
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Retake Desk</h2>
            <div className="mt-4 space-y-2.5">
              {pendingRetakes.length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                  No pending retakes.
                </div>
              ) : (
                pendingRetakes.slice(0, 3).map(retake => (
                  <div
                    key={retake._id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">
                        {retake.courseCode}
                      </span>
                      <Badge variant={retake.registrationStatus === 'Registered' ? 'success' : 'warning'}>
                        {retake.registrationStatus}
                      </Badge>
                    </div>
                    <p className="text-xs font-medium text-slate-700 truncate">{retake.courseName}</p>
                    <p className="text-[11px] text-slate-500">
                      Grade: <strong>{retake.previousGrade}</strong> · {retake.examDate || 'TBD'}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('retake')}
            className="mt-4 w-full py-2.5 rounded-xl border border-emerald-700 text-emerald-800 hover:bg-emerald-50 text-xs font-bold transition-colors cursor-pointer"
          >
            Open Retake Center
          </button>
        </div>
      </div>
    </div>
  );
}

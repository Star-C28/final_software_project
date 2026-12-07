import React, { useEffect, useState } from 'react';
import { TrendingUp, Award, Calculator } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StudentAnalytics } from '../../types';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { PerformanceChart } from '../../components/student/PerformanceChart';
import { LoadingSkeleton } from '../../components/common/EmptyState';

interface PerformanceAnalyticsPageProps {
  onNavigate: (page: string) => void;
}

export function PerformanceAnalyticsPage({ onNavigate }: PerformanceAnalyticsPageProps) {
  const { student } = useAuth();
  const [analytics, setAnalytics] = useState<StudentAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!student?.studentId) return;
    setIsLoading(true);
    api
      .getStudentPerformance(student.studentId)
      .then(res => setAnalytics(res.data))
      .catch(err => console.error('Failed to load analytics:', err))
      .finally(() => setIsLoading(false));
  }, [student?.studentId]);

  if (isLoading || !student || !analytics) {
    return <LoadingSkeleton rows={4} />;
  }

  const { summary, trend, yearlyTrend } = analytics;

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Performance & YGPA' }]} onNavigate={onNavigate} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-slate-900">Performance &amp; YGPA</h1>
        <div className="bg-emerald-900 text-white px-4 py-2 rounded-xl flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
          <Award className="w-5 h-5 text-amber-300" />
          <span className="text-base font-extrabold text-amber-300 tabular-nums">
            {summary.overallCGPA.toFixed(2)} CGPA
          </span>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-emerald-700" />
          Semester GPA, CGPA &amp; YGPA
        </h2>
        <PerformanceChart trend={trend} height={320} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {yearlyTrend.map(y => (
          <div
            key={y.yearNumber}
            className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  {y.yearLabel}
                </p>
                <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                  YGPA: <span className="text-emerald-700 tabular-nums">{y.ygpa.toFixed(2)}</span>
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50">
                <p className="text-slate-500">1st Term</p>
                <p className="font-extrabold text-slate-900 mt-0.5 tabular-nums">
                  {y.firstTermGpa !== undefined ? y.firstTermGpa.toFixed(2) : '—'}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50">
                <p className="text-slate-500">2nd Term</p>
                <p className="font-extrabold text-slate-900 mt-0.5 tabular-nums">
                  {y.secondTermGpa !== undefined ? y.secondTermGpa.toFixed(2) : '—'}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50">
                <p className="text-emerald-700">Credits</p>
                <p className="font-extrabold text-emerald-900 mt-0.5 tabular-nums">
                  {y.earnedCredits.toFixed(1)} / {y.totalCredits.toFixed(1)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70">
          <h2 className="text-base font-extrabold text-slate-900">Semester Summary</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Semester</th>
                <th className="py-3 px-4 text-center">Credits</th>
                <th className="py-3 px-4 text-center">SGPA</th>
                <th className="py-3 px-4 text-center">YGPA</th>
                <th className="py-3 px-4 text-right">CGPA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {trend.map(t => (
                <tr key={t.semesterNumber} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-bold text-slate-900">{t.semesterLabel}</td>
                  <td className="py-3 px-4 text-center text-slate-700 tabular-nums">
                    {t.earnedCredits.toFixed(1)} / {t.totalCredits.toFixed(1)}
                  </td>
                  <td className="py-3 px-4 text-center font-extrabold text-emerald-700 tabular-nums">
                    {t.semesterGpa.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-amber-700 tabular-nums">
                    {t.ygpa !== undefined ? t.ygpa.toFixed(2) : '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-extrabold text-indigo-800 tabular-nums">
                    {t.overallCgpa.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

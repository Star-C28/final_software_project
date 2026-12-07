import React, { useEffect, useState } from 'react';
import { Award, BookOpen, GraduationCap, Hash, Mail, Phone, TrendingUp, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StudentAnalytics } from '../../types';
import { parseStudentRoll, formatYearSemester } from '../../utils/rollParser';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { LoadingSkeleton } from '../../components/common/EmptyState';

interface StudentProfilePageProps {
  onNavigate: (page: string) => void;
}

export function StudentProfilePage({ onNavigate }: StudentProfilePageProps) {
  const { student } = useAuth();
  const [analytics, setAnalytics] = useState<StudentAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!student?.studentId) return;
    setIsLoading(true);
    api
      .getStudentPerformance(student.studentId)
      .then(res => setAnalytics(res.data))
      .catch(err => console.error('Failed to load profile analytics:', err))
      .finally(() => setIsLoading(false));
  }, [student?.studentId]);

  if (isLoading || !student) {
    return <LoadingSkeleton rows={4} />;
  }

  const parsed = parseStudentRoll(student.studentId);
  const yearSem = formatYearSemester(student.currentSemester);
  const summary = analytics?.summary;
  const trend = analytics?.trend || [];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Student Profile' }]} onNavigate={onNavigate} />

      {/* Identity Card (No profile picture, no dept identity, no advisor) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{student.name}</h1>
            <p className="text-sm font-medium text-emerald-700 mt-0.5">
              {parsed ? parsed.department : student.department}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {student.email}
              </span>
              {student.phone && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {student.phone}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('results')}
              className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              Semester Results
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Settings
            </button>
          </div>
        </div>

        {/* Minimal Student Specs */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Hash className="w-3.5 h-3.5 text-emerald-600" /> Roll
            </p>
            <p className="text-lg font-extrabold font-mono text-slate-900 mt-1">{student.studentId}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" /> Session
            </p>
            <p className="text-lg font-extrabold text-slate-900 mt-1">
              {parsed?.session || student.session}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-emerald-600" /> Year / Semester
            </p>
            <p className="text-sm font-extrabold text-slate-900 mt-1.5">
              Year: {yearSem.year} &nbsp; Semester: {yearSem.semester}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200/80">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> Overall CGPA
            </p>
            <p className="text-2xl font-extrabold text-emerald-900 mt-1 tabular-nums">
              {summary ? summary.overallCGPA.toFixed(2) : '0.00'}
            </p>
          </div>
        </div>
      </div>

      {/* Yearly YGPA Cards */}
      {analytics && analytics.yearlyTrend.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analytics.yearlyTrend.map(yearItem => (
            <div
              key={yearItem.yearNumber}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  {yearItem.yearLabel}
                </p>
                <p className="text-lg font-extrabold text-slate-900 mt-1">
                  YGPA: <span className="text-emerald-700 tabular-nums">{yearItem.ygpa.toFixed(2)}</span>
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  1st: <strong className="text-slate-700">{yearItem.firstTermGpa?.toFixed(2) ?? '—'}</strong> ·
                  2nd: <strong className="text-slate-700">{yearItem.secondTermGpa?.toFixed(2) ?? '—'}</strong>
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Historical Semester Log (Minimal, no Academic Status column) */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4.5 h-4.5 text-emerald-700" />
            Historical Semester Log
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('results')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            Grade Sheets →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Semester</th>
                <th className="py-3 px-4 text-center">Year</th>
                <th className="py-3 px-4 text-center">Credits</th>
                <th className="py-3 px-4 text-center">SGPA</th>
                <th className="py-3 px-4 text-center">YGPA</th>
                <th className="py-3 px-4 text-right">CGPA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {trend.map(row => (
                <tr key={row.semesterNumber} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-bold text-slate-900">{row.semesterLabel}</td>
                  <td className="py-3 px-4 text-center text-slate-600">Year {row.yearNumber}</td>
                  <td className="py-3 px-4 text-center font-semibold text-slate-700 tabular-nums">
                    {row.earnedCredits.toFixed(1)} / {row.totalCredits.toFixed(1)}
                  </td>
                  <td className="py-3 px-4 text-center font-extrabold text-emerald-700 tabular-nums">
                    {row.semesterGpa.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-amber-700 tabular-nums">
                    {row.ygpa !== undefined ? row.ygpa.toFixed(2) : '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-extrabold text-indigo-800 tabular-nums">
                    {row.overallCgpa.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {summary && (
          <div className="px-5 py-3.5 bg-emerald-900 text-white flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-100">Current Overall Average</span>
            <span className="text-lg font-extrabold text-amber-300 tabular-nums">
              {summary.overallCGPA.toFixed(2)} CGPA
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import { Calendar, Hash, GraduationCap } from 'lucide-react';
import { Student } from '../../types';
import { parseStudentRoll, formatYearSemester } from '../../utils/rollParser';

interface StudentProfileHeaderProps {
  student: Student;
  overallCgpa?: number;
  currentYgpa?: number;
}

export function StudentProfileHeader({
  student,
  overallCgpa,
  currentYgpa,
}: StudentProfileHeaderProps) {
  const parsed = parseStudentRoll(student.studentId);
  const yearSem = formatYearSemester(student.currentSemester);

  return (
    <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 rounded-2xl p-6 text-white shadow-lg border border-emerald-700/60">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight truncate">
              {student.name}
            </h1>
            <span className="px-2.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold font-mono">
              Roll: {student.studentId}
            </span>
          </div>

          <p className="text-sm text-emerald-100/90 font-medium mt-1 truncate">
            {parsed ? parsed.department : student.department}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-3 text-xs text-emerald-100/90">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-300" />
              Session: <strong className="text-white">{parsed?.session || student.session}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
              Year: <strong className="text-white">{yearSem.year}</strong>
              <span className="mx-1 text-emerald-300/60">·</span>
              Semester: <strong className="text-white">{yearSem.semester}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-amber-300" />
              Roll: <strong className="text-white">{parsed?.classRoll || student.studentId.slice(-2)}</strong>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {overallCgpa !== undefined && (
            <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl px-4 py-3 text-center min-w-[105px]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Overall CGPA
              </p>
              <p className="text-2xl font-extrabold text-amber-300 tabular-nums mt-0.5">
                {overallCgpa.toFixed(2)}
              </p>
            </div>
          )}
          {currentYgpa !== undefined && (
            <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl px-4 py-3 text-center min-w-[105px]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Current YGPA
              </p>
              <p className="text-2xl font-extrabold text-white tabular-nums mt-0.5">
                {currentYgpa.toFixed(2)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

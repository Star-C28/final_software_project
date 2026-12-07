import React from 'react';
import {
  LayoutDashboard,
  FileSpreadsheet,
  TrendingUp,
  RotateCcw,
  Bell,
  Settings,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { parseStudentRoll, formatYearSemester } from '../../utils/rollParser';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const STUDENT_NAV_ITEMS = [
  { id: 'profile', label: 'Student Profile', icon: UserCheck },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'results', label: 'Semester Results', icon: FileSpreadsheet },
  { id: 'analytics', label: 'Performance & YGPA', icon: TrendingUp },
  { id: 'retake', label: 'Retake Center', icon: RotateCcw },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ currentPage, onNavigate, isOpen, onClose }: SidebarProps) {
  const { student } = useAuth();
  const { unreadCount } = useNotifications();

  const parsedRoll = student?.studentId ? parseStudentRoll(student.studentId) : null;
  const yearSem = student ? formatYearSemester(student.currentSemester) : null;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ease-out print:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="lg:hidden h-16 px-4 border-b border-slate-200 flex items-center justify-between">
          <span className="font-bold text-slate-900 text-sm">Menu</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
          {STUDENT_NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-700 text-white shadow-sm shadow-emerald-900/15'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-amber-300' : 'text-slate-400'}`} />
                  {item.label}
                </span>
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {student && (
          <div className="p-3.5 border-t border-slate-100">
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Roll</span>
                <span className="font-extrabold font-mono text-emerald-700">{student.studentId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Session</span>
                <span className="font-semibold text-slate-800">{parsedRoll?.session || student.session}</span>
              </div>
              {yearSem && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Year / Sem</span>
                  <span className="font-semibold text-slate-800">
                    {yearSem.year} · {yearSem.semester}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </>
  );
}

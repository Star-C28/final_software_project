import React, { useState } from 'react';
import { Save, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { parseStudentRoll, formatYearSemester } from '../../utils/rollParser';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';

interface ProfileSettingsPageProps {
  onNavigate: (page: string) => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function ProfileSettingsPage({ onNavigate, showToast }: ProfileSettingsPageProps) {
  const { student, refreshUser } = useAuth();
  const [phone, setPhone] = useState(student?.phone || '+880 1711-000000');
  const [isSaving, setIsSaving] = useState(false);

  if (!student) return null;

  const parsed = parseStudentRoll(student.studentId);
  const yearSem = formatYearSemester(student.currentSemester);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.updateStudent(student.studentId, { phone: phone.trim() });
      await refreshUser();
      showToast('success', 'Contact updated.');
    } catch (err: any) {
      showToast('error', err.message || 'Update failed.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Breadcrumbs items={[{ label: 'Settings' }]} onNavigate={onNavigate} />

      <h1 className="text-2xl font-extrabold text-slate-900">Settings</h1>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 flex items-center gap-1">
              <Lock className="w-3 h-3" /> Roll
            </label>
            <input
              type="text"
              readOnly
              value={student.studentId}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm font-mono font-bold text-slate-700"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Name</label>
            <input
              type="text"
              readOnly
              value={student.name}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm font-semibold text-slate-700"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Session</label>
            <input
              type="text"
              readOnly
              value={parsed?.session || student.session}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-700"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Standing</label>
            <input
              type="text"
              readOnly
              value={yearSem.label}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-700"
            />
          </div>
        </div>

        <div>
          <label htmlFor="phone-input" className="block text-xs font-bold text-slate-700 mb-1.5">
            Phone Number
          </label>
          <input
            id="phone-input"
            type="text"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="+880 1XXX-XXXXXX"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}

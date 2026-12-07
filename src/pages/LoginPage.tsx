import React, { useState, useMemo } from 'react';
import { KeyRound, Lock, ArrowRight, AlertCircle, Hash, Calendar, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UniversityLogo } from '../components/common/UniversityLogo';
import { parseStudentRoll } from '../utils/rollParser';

interface DemoAccount {
  roll: string;
  name: string;
  session: string;
}

const DEMO_STUDENTS: DemoAccount[] = [
  { roll: '220101', name: 'Arif Rahman', session: '2021-22' },
  { roll: '230102', name: 'Tanvir Ahmed', session: '2022-23' },
  { roll: '240105', name: 'Sabrina Islam', session: '2023-24' },
  { roll: '250103', name: 'Nafisa Chowdhury', session: '2024-25' },
];

export function LoginPage() {
  const { login, demoLogin } = useAuth();
  const [rollInput, setRollInput] = useState('220101');
  const [password, setPassword] = useState('student123');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const decodedRoll = useMemo(() => parseStudentRoll(rollInput), [rollInput]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!rollInput.trim() || !password) {
      setError('Enter Student Roll and password.');
      return;
    }
    setIsSubmitting(true);
    try {
      await login(rollInput.trim(), password);
    } catch (err: any) {
      setError(err.message || 'Invalid Student Roll or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemo = async (roll: string) => {
    setError('');
    setRollInput(roll);
    setPassword('student123');
    setIsSubmitting(true);
    try {
      await demoLogin(roll);
    } catch (err: any) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-emerald-50/40 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200/80 p-7 sm:p-8">
        <div className="flex flex-col items-center text-center mb-7">
          <UniversityLogo size="lg" className="mb-4" />
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            PUST ResultTrack
          </h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Pabna University of Science and Technology
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="student-roll" className="block text-xs font-bold text-slate-700 mb-1.5">
              Student Roll
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="student-roll"
                type="text"
                value={rollInput}
                onChange={e => setRollInput(e.target.value)}
                placeholder="e.g. 220101"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all"
              />
            </div>

            {decodedRoll && (
              <div className="mt-2.5 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200/80 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-[10px] font-bold uppercase text-emerald-700 flex items-center justify-center gap-1">
                    <Calendar className="w-3 h-3" /> Session
                  </p>
                  <p className="text-xs font-extrabold text-slate-900 mt-0.5">{decodedRoll.session}</p>
                </div>
                <div className="border-x border-emerald-200/80 px-1">
                  <p className="text-[10px] font-bold uppercase text-emerald-700 flex items-center justify-center gap-1">
                    <Building2 className="w-3 h-3" /> Dept
                  </p>
                  <p className="text-xs font-extrabold text-slate-900 mt-0.5">
                    {decodedRoll.departmentShort}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-emerald-700 flex items-center justify-center gap-1">
                    <Hash className="w-3 h-3" /> Roll
                  </p>
                  <p className="text-xs font-extrabold text-slate-900 mt-0.5">{decodedRoll.classRoll}</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="student-password" className="block text-xs font-bold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="student-password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-emerald-900/15 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-200">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 text-center">
            Demo Rolls
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_STUDENTS.map(acc => (
              <button
                key={acc.roll}
                type="button"
                disabled={isSubmitting}
                onClick={() => handleQuickDemo(acc.roll)}
                className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 text-left transition-all cursor-pointer disabled:opacity-50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-extrabold text-emerald-800">
                    {acc.roll}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500">{acc.session}</span>
                </div>
                <p className="text-xs font-semibold text-slate-800 truncate mt-0.5">{acc.name}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

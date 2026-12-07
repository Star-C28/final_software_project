import React, { useEffect, useState } from 'react';
import {
  RotateCcw,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  FileText,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { api } from '../../services/api';
import { ExamScheduleItem, RetakeItem, RetakePolicy } from '../../types';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EmptyState, LoadingSkeleton } from '../../components/common/EmptyState';

interface RetakeCenterPageProps {
  onNavigate: (page: string) => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function RetakeCenterPage({ onNavigate, showToast }: RetakeCenterPageProps) {
  const { student } = useAuth();
  const { refreshNotifications } = useNotifications();
  const [retakes, setRetakes] = useState<RetakeItem[]>([]);
  const [policy, setPolicy] = useState<RetakePolicy | null>(null);
  const [schedules, setSchedules] = useState<ExamScheduleItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedRetake, setSelectedRetake] = useState<RetakeItem | null>(null);
  const [admitCardItem, setAdmitCardItem] = useState<RetakeItem | null>(null);
  const [challanNo, setChallanNo] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchRetakeData = async () => {
    if (!student?.studentId) return;
    setIsLoading(true);
    try {
      const [retRes, polRes, schRes] = await Promise.all([
        api.getStudentRetakes(student.studentId),
        api.getRetakePolicy(),
        api.getExamSchedules(),
      ]);
      setRetakes(retRes.data || []);
      setPolicy(polRes.data);
      setSchedules(schRes.data || []);
    } catch (err) {
      console.error('Failed to fetch retake center data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRetakeData();
  }, [student?.studentId]);

  const openRegistrationModal = (item: RetakeItem) => {
    setSelectedRetake(item);
    setChallanNo(`CH-${Math.floor(100000 + Math.random() * 900000)}`);
    setTransactionId(`TXN-PUST-${Math.floor(10000000 + Math.random() * 90000000)}`);
  };

  const handleConfirmRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student?.studentId || !selectedRetake) return;
    setIsSubmitting(true);
    try {
      const res = await api.registerForRetake(student.studentId, selectedRetake._id, {
        challanNo: challanNo.trim(),
        transactionId: transactionId.trim(),
        session: student.session,
        paymentStatus: 'Verified',
      });
      setRetakes(prev => prev.map(r => (r._id === selectedRetake._id ? res.data : r)));
      showToast('success', res.message || 'Retake form fill-up confirmed!');
      setSelectedRetake(null);
      setAdmitCardItem(res.data);
      await refreshNotifications();
    } catch (err: any) {
      showToast('error', err.message || 'Failed to submit retake form fill-up.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !student) {
    return <LoadingSkeleton rows={4} />;
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Retake Center' }]} onNavigate={onNavigate} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Retake &amp; Improvement Center</h1>
          <p className="text-sm text-slate-500 mt-1">
            PUST Section 14.B — Courses graded C+ or below are eligible for retake/improvement form fill-up.
          </p>
        </div>
        {policy && (
          <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold">
            Fee: ৳{policy.registrationFee || 500} / course · Max Attempts: {policy.maximumAttempts}
          </div>
        )}
      </div>

      {/* Retake Courses List */}
      {retakes.length === 0 ? (
        <EmptyState
          title="No Retake or Improvement Courses"
          description="You have cleared all courses above the improvement threshold."
          icon={<CheckCircle2 className="w-6 h-6 text-emerald-600" />}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {retakes.map(item => {
            const isRegistered =
              item.registrationStatus === 'Registered' ||
              item.registrationStatus === 'Exam Scheduled' ||
              Boolean(item.formFillUp?.admitCardNo);

            return (
              <div
                key={item._id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-sm font-extrabold text-slate-900">
                          {item.courseCode}
                        </span>
                        <Badge variant={item.eligibility === 'Retake Required' ? 'danger' : 'warning'}>
                          {item.eligibility}
                        </Badge>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{item.courseName}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Semester {item.semesterNumber} · {Number(item.credit).toFixed(1)} Credits · Attempt #{item.attemptCount}
                      </p>
                    </div>
                    <Badge variant={isRegistered ? 'success' : 'info'}>
                      {item.registrationStatus}
                    </Badge>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-slate-500">Previous Grade</p>
                      <p className="font-extrabold text-rose-700 mt-0.5">
                        {item.previousGrade} ({item.previousGradePoint.toFixed(2)})
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-slate-500">Exam Date</p>
                      <p className="font-bold text-slate-800 mt-0.5">{item.examDate || '18 Dec 2026'}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-slate-500">Room / Time</p>
                      <p className="font-bold text-slate-800 mt-0.5 truncate">
                        {item.examRoom || 'CSE-401'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  {isRegistered ? (
                    <>
                      <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" />
                        Admit: {item.formFillUp?.admitCardNo || 'Issued'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAdmitCardItem(item)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        View Admit Card
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-slate-500">
                        Online Form Fill-Up Open
                      </span>
                      <button
                        type="button"
                        onClick={() => openRegistrationModal(item)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Online Form Fill-Up
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upcoming Exam Schedules */}
      {schedules.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70">
            <h2 className="text-base font-extrabold text-slate-900">Upcoming Retake Examination Schedule</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {schedules.map(sch => (
              <div key={sch._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    <span className="font-mono text-emerald-700">{sch.courseCode}</span> — {sch.courseName}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{sch.instructions}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 shrink-0">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                    {sch.examDate}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-700" />
                    {sch.examTime}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                    {sch.room}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Online Form Fill-Up Modal */}
      <Modal
        isOpen={Boolean(selectedRetake)}
        onClose={() => setSelectedRetake(null)}
        title="Retake Examination Form Fill-Up"
        subtitle={selectedRetake ? `${selectedRetake.courseCode} — ${selectedRetake.courseName}` : ''}
      >
        {selectedRetake && (
          <form onSubmit={handleConfirmRegistration} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Student Roll:</span>
                <strong className="font-mono text-slate-900">{student.studentId}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Session:</span>
                <strong className="text-slate-900">{student.session}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Retake Registration Fee:</span>
                <strong className="text-emerald-700">৳{policy?.registrationFee || 500}</strong>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bank / Sonali Seba Challan No.
              </label>
              <input
                type="text"
                required
                value={challanNo}
                onChange={e => setChallanNo(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Payment Transaction ID
              </label>
              <input
                type="text"
                required
                value={transactionId}
                onChange={e => setTransactionId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSelectedRetake(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                {isSubmitting ? 'Submitting...' : 'Confirm & Generate Admit Card'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Printable Admit Card Modal */}
      <Modal
        isOpen={Boolean(admitCardItem)}
        onClose={() => setAdmitCardItem(null)}
        title="Retake Examination Admit Card"
        subtitle="Pabna University of Science and Technology"
        maxWidth="max-w-xl"
      >
        {admitCardItem && (
          <div className="space-y-4">
            <div className="border-2 border-emerald-800 rounded-2xl p-5 bg-emerald-50/30 space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-200 pb-3">
                <div>
                  <p className="text-xs font-bold uppercase text-emerald-800">PUST Examination Controller</p>
                  <h4 className="text-lg font-extrabold text-slate-900">Admit Card</h4>
                </div>
                <span className="px-3 py-1 rounded-lg bg-emerald-800 text-amber-300 font-mono text-xs font-bold">
                  {admitCardItem.formFillUp?.admitCardNo || 'PUST-ADM-2026'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-slate-500">Student Name</p>
                  <p className="font-bold text-slate-900">{student.name}</p>
                </div>
                <div>
                  <p className="text-slate-500">Student Roll</p>
                  <p className="font-mono font-bold text-slate-900">{student.studentId}</p>
                </div>
                <div>
                  <p className="text-slate-500">Department</p>
                  <p className="font-bold text-slate-900">{student.department}</p>
                </div>
                <div>
                  <p className="text-slate-500">Session</p>
                  <p className="font-bold text-slate-900">{student.session}</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-emerald-200 text-xs space-y-1.5">
                <p className="font-extrabold text-slate-900">
                  Course: {admitCardItem.courseCode} — {admitCardItem.courseName}
                </p>
                <p className="text-slate-600">
                  Exam Date: <strong>{admitCardItem.examDate || '18 Dec 2026'}</strong> · Time:{' '}
                  <strong>{admitCardItem.examTime || '10:00 AM - 01:00 PM'}</strong> · Room:{' '}
                  <strong>{admitCardItem.examRoom || 'CSE-401'}</strong>
                </p>
                <p className="text-slate-500">
                  Challan: <span className="font-mono">{admitCardItem.formFillUp?.challanNo || 'Verified'}</span>
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Admit Card
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

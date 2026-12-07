import {
  Result,
  Retake,
  RetakePolicy,
  ExamSchedule,
  IRetake,
  IRetakePolicy,
} from '../models/index';
import { NotificationService } from './notificationService';

export class RetakeService {
  static async getPolicy(): Promise<IRetakePolicy> {
    const policy = await RetakePolicy.findOne({});
    if (policy) return policy;

    return RetakePolicy.create({
      retakeGrades: ['F'],
      improvementGrades: ['C+', 'C', 'D'],
      maximumAttempts: 3,
      minPassingGradePoint: 2.0,
      allowRegistration: true,
      registrationFee: 500,
    });
  }

  static async syncStudentRetakes(studentId: string): Promise<IRetake[]> {
    const policy = await this.getPolicy();
    const retakeGrades = policy.retakeGrades || ['F'];
    const improvementGrades = policy.improvementGrades || ['C+', 'C', 'D'];
    const eligibleGrades = new Set([...retakeGrades, ...improvementGrades]);

    const results = await Result.find({ studentId });
    const existingRetakes = await Retake.find({ studentId });
    const schedules = await ExamSchedule.find();

    const bestResultByCourse = new Map<string, (typeof results)[number]>();
    for (const r of results) {
      const prev = bestResultByCourse.get(r.courseCode);
      if (!prev || r.gradePoint >= prev.gradePoint) {
        bestResultByCourse.set(r.courseCode, r);
      }
    }

    const existingCourseSet = new Set(existingRetakes.map(rt => rt.courseCode));
    const scheduleByCourse = new Map(schedules.map(s => [s.courseCode, s]));

    for (const [, res] of bestResultByCourse.entries()) {
      if (!eligibleGrades.has(res.grade) || existingCourseSet.has(res.courseCode)) {
        continue;
      }

      const isFail = retakeGrades.includes(res.grade) || res.status === 'Failed';
      const schedule = scheduleByCourse.get(res.courseCode);

      const created = await Retake.create({
        studentId,
        courseId: res.courseId,
        courseCode: res.courseCode,
        courseName: res.courseName,
        credit: res.credit,
        semesterNumber: Number(res.semesterId) || 1,
        previousGrade: res.grade,
        previousGradePoint: res.gradePoint,
        previousMarks: res.marks,
        eligibility: isFail ? 'Retake Required' : 'Improvement Eligible',
        registrationStatus: schedule ? 'Exam Scheduled' : 'Registration Open',
        examScheduleId: schedule?._id,
        examDate: schedule?.examDate,
        examTime: schedule?.examTime,
        examRoom: schedule?.room,
        attemptCount: 1,
        status: 'Pending',
      });

      existingRetakes.push(created);
      existingCourseSet.add(res.courseCode);
    }

    return existingRetakes;
  }

  static async registerForRetake(
    retakeId: string,
    studentId: string,
    formData?: {
      challanNo?: string;
      transactionId?: string;
      session?: string;
      paymentStatus?: 'Verified' | 'Pending' | 'Exempted';
    }
  ): Promise<IRetake | null> {
    const retake = await Retake.findOne({ _id: retakeId, studentId });
    if (!retake) return null;

    const randomAdmitNo = `PUST-ADM-${Math.floor(100000 + Math.random() * 900000)}`;

    const formFillUp = {
      challanNo: formData?.challanNo || `CH-${Date.now().toString().slice(-6)}`,
      transactionId: formData?.transactionId || `TXN-PUST-${Date.now().toString().slice(-8)}`,
      session: formData?.session || '2021-2022',
      submittedAt: new Date().toISOString(),
      admitCardNo: randomAdmitNo,
      paymentStatus: formData?.paymentStatus || 'Verified',
    };

    const updated = await Retake.findByIdAndUpdate(retakeId, {
      registrationStatus: 'Registered',
      status: 'In Progress',
      formFillUp,
    });

    await NotificationService.createForStudent(
      studentId,
      `Form Fill-Up Confirmed: ${retake.courseCode}`,
      `Retake form fill-up for ${retake.courseCode} – ${retake.courseName} confirmed (Admit: ${randomAdmitNo}).`,
      'retake_registration_opened',
      '/retake'
    );

    return updated;
  }
}

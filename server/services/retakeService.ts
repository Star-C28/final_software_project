import {
  Retake,
  RetakePolicy,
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
      `Your retake examination form fill-up for ${retake.courseCode} – ${retake.courseName} is successfully registered (Admit No: ${randomAdmitNo}). Exam Date: ${retake.examDate || '18 Dec 2026'}. You may now view and print your Admit Card.`,
      'retake_registration_opened',
      '/retake'
    );

    return updated;
  }
}

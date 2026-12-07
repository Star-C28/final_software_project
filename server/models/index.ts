import { db, BaseDoc } from '../db/database';

export interface IUser extends BaseDoc {
  name: string;
  email: string;
  password: string;
  role: 'student';
}

export interface IStudent extends BaseDoc {
  userId: string;
  studentId: string;
  name: string;
  email: string;
  department: string;
  batch: string;
  session: string;
  currentSemester: number;
  profilePicture?: string;
  phone?: string;
  advisor?: string;
}

export interface ICourse extends BaseDoc {
  courseCode: string;
  courseName: string;
  credit: number;
  department: string;
  semester: number;
  courseType?: 'Core' | 'Elective' | 'Lab' | 'General' | 'Project' | 'Viva';
}

export interface ISemester extends BaseDoc {
  semesterNumber: number;
  academicYear: string;
  label: string;
  isCurrent?: boolean;
}

export interface IResult extends BaseDoc {
  studentId: string;
  semesterId: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  credit: number;
  ct1?: number;
  ct2?: number;
  ct3?: number;
  ctBest2?: number;
  attendance?: number;
  caTotal?: number;
  theoryMarks?: number;
  marks: number;
  grade: string;
  gradePoint: number;
  status: 'Passed' | 'Failed';
  isRetake?: boolean;
  attemptNumber?: number;
  publishedDate?: string;
}

export interface IAcademicSummary extends BaseDoc {
  studentId: string;
  semesterGPA: Record<string, number>;
  yearlyGPA?: Record<string, number>;
  overallCGPA: number;
  currentYGPA: number;
  earnedCredits: number;
  totalCredits: number;
  completedCoursesCount: number;
  retakeEligibleCount: number;
  failedCoursesCount: number;
}

export interface IRetake extends BaseDoc {
  studentId: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  credit: number;
  semesterNumber: number;
  previousGrade: string;
  previousGradePoint: number;
  previousMarks: number;
  eligibility: 'Retake Required' | 'Improvement Eligible';
  registrationStatus:
    | 'Eligible'
    | 'Registration Not Open'
    | 'Registration Open'
    | 'Registered'
    | 'Exam Scheduled'
    | 'Exam Completed'
    | 'Result Published';
  examScheduleId?: string;
  examDate?: string;
  examTime?: string;
  examRoom?: string;
  retakeGrade?: string;
  retakeGradePoint?: number;
  retakeMarks?: number;
  attemptCount: number;
  status: 'Pending' | 'In Progress' | 'Cleared';
  formFillUp?: {
    challanNo?: string;
    transactionId?: string;
    submittedAt?: string;
    session?: string;
    admitCardNo?: string;
    paymentStatus?: 'Verified' | 'Pending' | 'Exempted';
  };
}

export interface IRetakePolicy extends BaseDoc {
  retakeGrades: string[];
  improvementGrades: string[];
  maximumAttempts: number;
  minPassingGradePoint: number;
  allowRegistration: boolean;
  registrationFee?: number;
}

export interface IExamSchedule extends BaseDoc {
  courseId: string;
  courseCode: string;
  courseName: string;
  examDate: string;
  examTime: string;
  room: string;
  registrationOpen: string;
  registrationDeadline: string;
  instructions?: string;
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
}

export type NotificationType =
  | 'result_published'
  | 'retake_eligible'
  | 'retake_registration_opened'
  | 'registration_deadline_approaching'
  | 'retake_examination_scheduled'
  | 'retake_examination_reminder'
  | 'retake_result_published'
  | 'general_academic_announcement';

export interface INotification extends BaseDoc {
  studentId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export const User = db.getCollection<IUser>('users');
export const Student = db.getCollection<IStudent>('students');
export const Course = db.getCollection<ICourse>('courses');
export const Semester = db.getCollection<ISemester>('semesters');
export const Result = db.getCollection<IResult>('results');
export const AcademicSummary = db.getCollection<IAcademicSummary>('academic_summaries');
export const Retake = db.getCollection<IRetake>('retakes');
export const RetakePolicy = db.getCollection<IRetakePolicy>('retake_policies');
export const ExamSchedule = db.getCollection<IExamSchedule>('exam_schedules');
export const Notification = db.getCollection<INotification>('notifications');

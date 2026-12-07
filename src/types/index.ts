export type UserRole = 'student';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Student {
  id?: string;
  _id?: string;
  userId?: string;
  studentId: string;
  name: string;
  email: string;
  department: string;
  batch: string;
  session: string;
  currentSemester: number;
  phone?: string;
}

export interface Course {
  _id: string;
  courseCode: string;
  courseName: string;
  credit: number;
  department: string;
  semester: number;
  courseType?: 'Core' | 'Elective' | 'Lab' | 'General' | 'Project' | 'Viva';
}

export interface Semester {
  _id: string;
  semesterNumber: number;
  academicYear: string;
  label: string;
  isCurrent?: boolean;
}

export interface ResultItem {
  _id: string;
  studentId: string;
  semesterId: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  credit: number;
  grade: string;
  gradePoint: number;
  status: 'Passed' | 'Failed';
  isRetake?: boolean;
  attemptNumber?: number;
  publishedDate?: string;
}

export interface AcademicSummary {
  _id?: string;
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

export interface PerformanceSemesterData {
  semesterNumber: number;
  semesterLabel: string;
  semesterGpa: number;
  overallCgpa: number;
  earnedCredits: number;
  totalCredits: number;
  yearNumber: number;
  isSecondTerm: boolean;
  ygpa?: number;
}

export interface YearlyPerformanceData {
  yearNumber: number;
  yearLabel: string;
  semestersLabel: string;
  ygpa: number;
  firstTermGpa?: number;
  secondTermGpa?: number;
  earnedCredits: number;
  totalCredits: number;
  semesters: number[];
}

export interface StudentAnalytics {
  summary: AcademicSummary;
  trend: PerformanceSemesterData[];
  yearlyTrend: YearlyPerformanceData[];
  insightText: string;
  trendDirection: 'improved' | 'declined' | 'maintained' | 'initial';
  deltaGpa: number;
}

export interface RetakeItem {
  _id: string;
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

export interface RetakePolicy {
  _id: string;
  retakeGrades: string[];
  improvementGrades: string[];
  maximumAttempts: number;
  minPassingGradePoint: number;
  allowRegistration: boolean;
  registrationFee?: number;
}

export interface ExamScheduleItem {
  _id: string;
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

export interface NotificationItem {
  _id: string;
  studentId: string;
  title: string;
  message: string;
  type:
    | 'result_published'
    | 'retake_eligible'
    | 'retake_registration_opened'
    | 'registration_deadline_approaching'
    | 'retake_examination_scheduled'
    | 'retake_examination_reminder'
    | 'retake_result_published'
    | 'general_academic_announcement';
  isRead: boolean;
  createdAt: string;
  link?: string;
}

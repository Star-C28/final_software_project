import mongoose, { Schema } from 'mongoose';

const schemaOptions = {
  timestamps: true,
  strict: false,
  _id: false,
};

const baseFields = {
  _id: { type: String, required: true },
};

const UserSchema = new Schema(
  {
    ...baseFields,
    name: { type: String, required: true },
    email: { type: String, required: true, index: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student'], default: 'student' },
  },
  schemaOptions
);

const StudentSchema = new Schema(
  {
    ...baseFields,
    userId: { type: String, required: true },
    studentId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    department: { type: String, default: 'Computer Science & Engineering' },
    batch: { type: String },
    session: { type: String },
    currentSemester: { type: Number, default: 1 },
    phone: { type: String },
    advisor: { type: String },
  },
  schemaOptions
);

const CourseSchema = new Schema(
  {
    ...baseFields,
    courseCode: { type: String, required: true, index: true },
    courseName: { type: String, required: true },
    credit: { type: Number, required: true },
    department: { type: String },
    semester: { type: Number },
    courseType: { type: String, default: 'Core' },
  },
  schemaOptions
);

const SemesterSchema = new Schema(
  {
    ...baseFields,
    semesterNumber: { type: Number, required: true },
    academicYear: { type: String, required: true },
    label: { type: String, required: true },
    isCurrent: { type: Boolean, default: false },
  },
  schemaOptions
);

const ResultSchema = new Schema(
  {
    ...baseFields,
    studentId: { type: String, required: true, index: true },
    semesterId: { type: String, required: true, index: true },
    courseId: { type: String, required: true },
    courseCode: { type: String, required: true },
    courseName: { type: String, required: true },
    credit: { type: Number, required: true },
    ct1: { type: Number },
    ct2: { type: Number },
    ct3: { type: Number },
    ctBest2: { type: Number },
    attendance: { type: Number },
    caTotal: { type: Number },
    theoryMarks: { type: Number },
    marks: { type: Number, required: true },
    grade: { type: String, required: true },
    gradePoint: { type: Number, required: true },
    status: { type: String, enum: ['Passed', 'Failed'], required: true },
    isRetake: { type: Boolean, default: false },
    attemptNumber: { type: Number, default: 1 },
    publishedDate: { type: String },
  },
  schemaOptions
);

const AcademicSummarySchema = new Schema(
  {
    ...baseFields,
    studentId: { type: String, required: true, index: true },
    semesterGPA: { type: Schema.Types.Mixed, default: {} },
    yearlyGPA: { type: Schema.Types.Mixed, default: {} },
    overallCGPA: { type: Number, default: 0.0 },
    currentYGPA: { type: Number, default: 0.0 },
    earnedCredits: { type: Number, default: 0 },
    totalCredits: { type: Number, default: 160 },
    completedCoursesCount: { type: Number, default: 0 },
    retakeEligibleCount: { type: Number, default: 0 },
    failedCoursesCount: { type: Number, default: 0 },
  },
  schemaOptions
);

const RetakeSchema = new Schema(
  {
    ...baseFields,
    studentId: { type: String, required: true, index: true },
    courseId: { type: String, required: true },
    courseCode: { type: String, required: true },
    courseName: { type: String, required: true },
    credit: { type: Number, required: true },
    semesterNumber: { type: Number, required: true },
    previousGrade: { type: String, required: true },
    previousGradePoint: { type: Number, required: true },
    previousMarks: { type: Number, required: true },
    eligibility: { type: String, required: true },
    registrationStatus: { type: String, required: true },
    examScheduleId: { type: String },
    examDate: { type: String },
    examTime: { type: String },
    examRoom: { type: String },
    retakeGrade: { type: String },
    retakeGradePoint: { type: Number },
    retakeMarks: { type: Number },
    attemptCount: { type: Number, default: 1 },
    status: { type: String, enum: ['Pending', 'In Progress', 'Cleared'], default: 'Pending' },
    formFillUp: { type: Schema.Types.Mixed },
  },
  schemaOptions
);

const RetakePolicySchema = new Schema(
  {
    ...baseFields,
    retakeGrades: [{ type: String }],
    improvementGrades: [{ type: String }],
    maximumAttempts: { type: Number, default: 3 },
    minPassingGradePoint: { type: Number, default: 2.0 },
    allowRegistration: { type: Boolean, default: true },
    registrationFee: { type: Number, default: 500 },
  },
  schemaOptions
);

const ExamScheduleSchema = new Schema(
  {
    ...baseFields,
    courseId: { type: String, required: true },
    courseCode: { type: String, required: true },
    courseName: { type: String, required: true },
    examDate: { type: String, required: true },
    examTime: { type: String, required: true },
    room: { type: String, required: true },
    registrationOpen: { type: String, required: true },
    registrationDeadline: { type: String, required: true },
    instructions: { type: String },
    status: { type: String, default: 'Upcoming' },
  },
  schemaOptions
);

const NotificationSchema = new Schema(
  {
    ...baseFields,
    studentId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    createdAt: { type: String },
    link: { type: String },
  },
  schemaOptions
);

function getModel(name: string, schema: Schema): any {
  return mongoose.models[name] || mongoose.model(name, schema);
}

export const MongooseUsers = getModel('User', UserSchema);
export const MongooseStudents = getModel('Student', StudentSchema);
export const MongooseCourses = getModel('Course', CourseSchema);
export const MongooseSemesters = getModel('Semester', SemesterSchema);
export const MongooseResults = getModel('Result', ResultSchema);
export const MongooseAcademicSummaries = getModel('AcademicSummary', AcademicSummarySchema);
export const MongooseRetakes = getModel('Retake', RetakeSchema);
export const MongooseRetakePolicies = getModel('RetakePolicy', RetakePolicySchema);
export const MongooseExamSchedules = getModel('ExamSchedule', ExamScheduleSchema);
export const MongooseNotifications = getModel('Notification', NotificationSchema);

export const mongooseModelMap: Record<string, any> = {
  users: MongooseUsers,
  students: MongooseStudents,
  courses: MongooseCourses,
  semesters: MongooseSemesters,
  results: MongooseResults,
  academic_summaries: MongooseAcademicSummaries,
  retakes: MongooseRetakes,
  retake_policies: MongooseRetakePolicies,
  exam_schedules: MongooseExamSchedules,
  notifications: MongooseNotifications,
};

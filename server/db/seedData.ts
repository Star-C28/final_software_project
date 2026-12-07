import bcrypt from 'bcryptjs';
import {
  User,
  Student,
  Course,
  Semester,
  Result,
  Retake,
  RetakePolicy,
  ExamSchedule,
  Notification,
} from '../models/index';
import { CgpaService } from '../services/cgpaService';
import { GradeService } from '../services/gradeService';
import { RetakeService } from '../services/retakeService';
import { parseStudentRoll } from '../utils/rollParser';

interface CurriculumCourseSpec {
  courseId: string;
  courseCode: string;
  courseName: string;
  credit: number;
  semester: number;
  courseType: 'Core' | 'Elective' | 'Lab' | 'General' | 'Project' | 'Viva';
}

const CURRICULUM_COURSES: CurriculumCourseSpec[] = [
  // 1st Semester — 10 courses, 21.0 Credits
  { courseId: 'c101', courseCode: 'CSE 111', courseName: 'Structured Programming Language', credit: 3.0, semester: 1, courseType: 'Core' },
  { courseId: 'c102', courseCode: 'CSE 112', courseName: 'Structured Programming Language Lab', credit: 1.5, semester: 1, courseType: 'Lab' },
  { courseId: 'c103', courseCode: 'EEE 113', courseName: 'Electrical Circuits and Devices', credit: 3.0, semester: 1, courseType: 'Core' },
  { courseId: 'c104', courseCode: 'EEE 114', courseName: 'Electrical Circuits and Devices Lab', credit: 1.5, semester: 1, courseType: 'Lab' },
  { courseId: 'c105', courseCode: 'MAT 101', courseName: 'Differential and Integral Calculus', credit: 3.0, semester: 1, courseType: 'General' },
  { courseId: 'c106', courseCode: 'PHY 101', courseName: 'Engineering Physics-I', credit: 3.0, semester: 1, courseType: 'General' },
  { courseId: 'c107', courseCode: 'PHY 102', courseName: 'Engineering Physics-I Lab', credit: 1.5, semester: 1, courseType: 'Lab' },
  { courseId: 'c108', courseCode: 'ENG 101', courseName: 'English Reading and Technical Writing', credit: 3.0, semester: 1, courseType: 'General' },
  { courseId: 'c109', courseCode: 'CSE 119', courseName: 'Programming Mini Project-I', credit: 1.0, semester: 1, courseType: 'Project' },
  { courseId: 'c110', courseCode: 'CSE 120', courseName: 'Board Viva Voce-I', credit: 0.5, semester: 1, courseType: 'Viva' },

  // 2nd Semester — 11 courses, 22.0 Credits
  { courseId: 'c201', courseCode: 'CSE 121', courseName: 'Discrete Mathematics', credit: 3.0, semester: 2, courseType: 'Core' },
  { courseId: 'c202', courseCode: 'CSE 122', courseName: 'Discrete Mathematics Lab', credit: 1.5, semester: 2, courseType: 'Lab' },
  { courseId: 'c203', courseCode: 'CSE 123', courseName: 'Object Oriented Programming', credit: 3.0, semester: 2, courseType: 'Core' },
  { courseId: 'c204', courseCode: 'CSE 124', courseName: 'Object Oriented Programming Lab', credit: 1.5, semester: 2, courseType: 'Lab' },
  { courseId: 'c205', courseCode: 'MAT 103', courseName: 'Coordinate Geometry and Vector Analysis', credit: 3.0, semester: 2, courseType: 'General' },
  { courseId: 'c206', courseCode: 'CHE 101', courseName: 'Engineering Chemistry', credit: 2.0, semester: 2, courseType: 'General' },
  { courseId: 'c207', courseCode: 'CHE 102', courseName: 'Engineering Chemistry Lab', credit: 1.5, semester: 2, courseType: 'Lab' },
  { courseId: 'c208', courseCode: 'EEE 123', courseName: 'Electronic Devices and Pulse Techniques', credit: 3.0, semester: 2, courseType: 'Core' },
  { courseId: 'c209', courseCode: 'EEE 124', courseName: 'Electronic Devices Lab', credit: 1.5, semester: 2, courseType: 'Lab' },
  { courseId: 'c210', courseCode: 'CSE 129', courseName: 'OOP Application Project-II', credit: 1.0, semester: 2, courseType: 'Project' },
  { courseId: 'c211', courseCode: 'CSE 130', courseName: 'Board Viva Voce-II', credit: 1.0, semester: 2, courseType: 'Viva' },

  // 3rd Semester — 10 courses, 22.0 Credits
  { courseId: 'c301', courseCode: 'CSE 211', courseName: 'Data Structures and Algorithms', credit: 3.0, semester: 3, courseType: 'Core' },
  { courseId: 'c302', courseCode: 'CSE 212', courseName: 'Data Structures and Algorithms Lab', credit: 1.5, semester: 3, courseType: 'Lab' },
  { courseId: 'c303', courseCode: 'CSE 213', courseName: 'Digital Logic Design', credit: 3.0, semester: 3, courseType: 'Core' },
  { courseId: 'c304', courseCode: 'CSE 214', courseName: 'Digital Logic Design Lab', credit: 1.5, semester: 3, courseType: 'Lab' },
  { courseId: 'c305', courseCode: 'MAT 201', courseName: 'Linear Algebra and Complex Variables', credit: 3.0, semester: 3, courseType: 'General' },
  { courseId: 'c306', courseCode: 'CSE 215', courseName: 'Computer Architecture and Organization', credit: 3.0, semester: 3, courseType: 'Core' },
  { courseId: 'c307', courseCode: 'CSE 217', courseName: 'Theory of Computation', credit: 3.0, semester: 3, courseType: 'Core' },
  { courseId: 'c308', courseCode: 'CSE 218', courseName: 'Assembly and Microprocessor Lab', credit: 1.5, semester: 3, courseType: 'Lab' },
  { courseId: 'c309', courseCode: 'CSE 219', courseName: 'Software Development Project-I', credit: 1.5, semester: 3, courseType: 'Project' },
  { courseId: 'c310', courseCode: 'CSE 220', courseName: 'Board Viva Voce-III', credit: 1.0, semester: 3, courseType: 'Viva' },

  // 4th Semester — 11 courses, 21.0 Credits
  { courseId: 'c401', courseCode: 'CSE 221', courseName: 'Database Management Systems', credit: 3.0, semester: 4, courseType: 'Core' },
  { courseId: 'c402', courseCode: 'CSE 222', courseName: 'Database Management Systems Lab', credit: 1.5, semester: 4, courseType: 'Lab' },
  { courseId: 'c403', courseCode: 'CSE 223', courseName: 'Design and Analysis of Algorithms', credit: 3.0, semester: 4, courseType: 'Core' },
  { courseId: 'c404', courseCode: 'CSE 224', courseName: 'Design and Analysis of Algorithms Lab', credit: 1.5, semester: 4, courseType: 'Lab' },
  { courseId: 'c405', courseCode: 'CSE 225', courseName: 'Software Engineering and System Design', credit: 3.0, semester: 4, courseType: 'Core' },
  { courseId: 'c406', courseCode: 'CSE 226', courseName: 'Software Engineering Sessional', credit: 1.5, semester: 4, courseType: 'Lab' },
  { courseId: 'c407', courseCode: 'CSE 227', courseName: 'Computer Communication and Networks', credit: 3.0, semester: 4, courseType: 'Core' },
  { courseId: 'c408', courseCode: 'HUM 201', courseName: 'Engineering Economics and Accounting', credit: 2.0, semester: 4, courseType: 'General' },
  { courseId: 'c409', courseCode: 'MAT 204', courseName: 'Numerical Methods and Computation Lab', credit: 1.0, semester: 4, courseType: 'Lab' },
  { courseId: 'c410', courseCode: 'CSE 229', courseName: 'System Design Project-II', credit: 1.0, semester: 4, courseType: 'Project' },
  { courseId: 'c411', courseCode: 'CSE 230', courseName: 'Board Viva Voce-IV', credit: 0.5, semester: 4, courseType: 'Viva' },

  // 5th Semester — 10 courses, 22.0 Credits
  { courseId: 'c501', courseCode: 'CSE 311', courseName: 'Operating Systems', credit: 3.0, semester: 5, courseType: 'Core' },
  { courseId: 'c502', courseCode: 'CSE 312', courseName: 'Operating Systems Lab', credit: 1.5, semester: 5, courseType: 'Lab' },
  { courseId: 'c503', courseCode: 'CSE 313', courseName: 'Microprocessors and Microcontrollers', credit: 3.0, semester: 5, courseType: 'Core' },
  { courseId: 'c504', courseCode: 'CSE 314', courseName: 'Microprocessors and Microcontrollers Lab', credit: 1.5, semester: 5, courseType: 'Lab' },
  { courseId: 'c505', courseCode: 'CSE 315', courseName: 'Mathematical Analysis for Computer Science', credit: 3.0, semester: 5, courseType: 'General' },
  { courseId: 'c506', courseCode: 'CSE 317', courseName: 'Computer Graphics', credit: 3.0, semester: 5, courseType: 'Core' },
  { courseId: 'c507', courseCode: 'CSE 318', courseName: 'Computer Graphics Lab', credit: 1.5, semester: 5, courseType: 'Lab' },
  { courseId: 'c508', courseCode: 'CSE 321', courseName: 'Artificial Intelligence', credit: 3.0, semester: 5, courseType: 'Core' },
  { courseId: 'c509', courseCode: 'CSE 319', courseName: 'Software Engineering Project-III', credit: 1.5, semester: 5, courseType: 'Project' },
  { courseId: 'c510', courseCode: 'CSE 320', courseName: 'Board Viva Voce-V', credit: 1.0, semester: 5, courseType: 'Viva' },

  // 6th Semester — 11 courses, 21.0 Credits
  { courseId: 'c601', courseCode: 'CSE 323', courseName: 'Compiler Design', credit: 3.0, semester: 6, courseType: 'Core' },
  { courseId: 'c602', courseCode: 'CSE 324', courseName: 'Compiler Design Lab', credit: 1.5, semester: 6, courseType: 'Lab' },
  { courseId: 'c603', courseCode: 'CSE 325', courseName: 'Computer Security and Cryptography', credit: 3.0, semester: 6, courseType: 'Core' },
  { courseId: 'c604', courseCode: 'CSE 326', courseName: 'Computer Security Lab', credit: 1.0, semester: 6, courseType: 'Lab' },
  { courseId: 'c605', courseCode: 'CSE 327', courseName: 'Machine Learning', credit: 3.0, semester: 6, courseType: 'Core' },
  { courseId: 'c606', courseCode: 'CSE 328', courseName: 'Machine Learning Lab', credit: 1.5, semester: 6, courseType: 'Lab' },
  { courseId: 'c607', courseCode: 'CSE 329', courseName: 'Web Technologies and Cloud Computing', credit: 2.0, semester: 6, courseType: 'Core' },
  { courseId: 'c608', courseCode: 'CSE 330', courseName: 'Web Technologies Lab', credit: 1.5, semester: 6, courseType: 'Lab' },
  { courseId: 'c609', courseCode: 'HUM 301', courseName: 'Engineering Management and Ethics', credit: 2.0, semester: 6, courseType: 'General' },
  { courseId: 'c610', courseCode: 'CSE 331', courseName: 'Integrated Design Project-IV', credit: 1.5, semester: 6, courseType: 'Project' },
  { courseId: 'c611', courseCode: 'CSE 332', courseName: 'Board Viva Voce-VI', credit: 1.0, semester: 6, courseType: 'Viva' },

  // 7th Semester (4th Year 1st Semester) — 10 courses, 22.0 Credits (Includes Thesis)
  { courseId: 'c701', courseCode: 'CSE 411', courseName: 'Distributed Systems', credit: 3.0, semester: 7, courseType: 'Core' },
  { courseId: 'c702', courseCode: 'CSE 412', courseName: 'Distributed Systems Lab', credit: 1.5, semester: 7, courseType: 'Lab' },
  { courseId: 'c703', courseCode: 'CSE 413', courseName: 'Digital Image Processing', credit: 3.0, semester: 7, courseType: 'Core' },
  { courseId: 'c704', courseCode: 'CSE 414', courseName: 'Digital Image Processing Lab', credit: 1.5, semester: 7, courseType: 'Lab' },
  { courseId: 'c705', courseCode: 'CSE 415', courseName: 'Parallel and High Performance Computing', credit: 3.0, semester: 7, courseType: 'Core' },
  { courseId: 'c706', courseCode: 'CSE 417', courseName: 'Deep Learning and Neural Networks', credit: 3.0, semester: 7, courseType: 'Elective' },
  { courseId: 'c707', courseCode: 'CSE 418', courseName: 'Deep Learning Lab', credit: 1.0, semester: 7, courseType: 'Lab' },
  { courseId: 'c708', courseCode: 'CSE 419', courseName: 'Internet of Things and Embedded Systems', credit: 2.0, semester: 7, courseType: 'Elective' },
  { courseId: 'c709', courseCode: 'CSE 400A', courseName: 'Thesis-I (Research and Proposal)', credit: 3.0, semester: 7, courseType: 'Project' },
  { courseId: 'c710', courseCode: 'CSE 420', courseName: 'Board Viva Voce-VII', credit: 1.0, semester: 7, courseType: 'Viva' },

  // 8th Semester (4th Year 2nd Semester) — 10 courses, 21.0 Credits (Includes Thesis)
  { courseId: 'c801', courseCode: 'CSE 421', courseName: 'Natural Language Processing', credit: 3.0, semester: 8, courseType: 'Elective' },
  { courseId: 'c802', courseCode: 'CSE 422', courseName: 'Natural Language Processing Lab', credit: 1.5, semester: 8, courseType: 'Lab' },
  { courseId: 'c803', courseCode: 'CSE 423', courseName: 'Cloud Native Architecture', credit: 3.0, semester: 8, courseType: 'Core' },
  { courseId: 'c804', courseCode: 'CSE 425', courseName: 'Big Data Analytics', credit: 3.0, semester: 8, courseType: 'Elective' },
  { courseId: 'c805', courseCode: 'CSE 426', courseName: 'Big Data Analytics Lab', credit: 1.5, semester: 8, courseType: 'Lab' },
  { courseId: 'c806', courseCode: 'CSE 427', courseName: 'Blockchain and FinTech Systems', credit: 2.0, semester: 8, courseType: 'Elective' },
  { courseId: 'c807', courseCode: 'CSE 429', courseName: 'Industrial Training and Seminar', credit: 1.0, semester: 8, courseType: 'General' },
  { courseId: 'c808', courseCode: 'CSE 400B', courseName: 'Thesis-II (Final Defense and Dissertation)', credit: 4.0, semester: 8, courseType: 'Project' },
  { courseId: 'c809', courseCode: 'CSE 430', courseName: 'Comprehensive Technical Viva', credit: 1.0, semester: 8, courseType: 'Viva' },
  { courseId: 'c810', courseCode: 'CSE 432', courseName: 'Professional Ethics Colloquium', credit: 1.0, semester: 8, courseType: 'General' },
];

type ScoreOverride = {
  ct1: number;
  ct2: number;
  ct3: number;
  attendance: number;
  theoryMarks: number;
};

export async function seedDatabase(force = false) {
  const existingUsers = await User.countDocuments();
  const totalCourses = await Course.countDocuments();
  const has2024Student = await Student.findOne({ studentId: '250103' });
  const has2025Student = await Student.findOne({ studentId: '260101' });
  const totalStudents = await Student.countDocuments();
  const arifSem7Results = await Result.find({ studentId: '220101', semesterId: '7' });
  const retake260101 = await Retake.findOne({ studentId: '260101' });

  const needsReseed =
    totalCourses < 80 ||
    !has2024Student ||
    !has2025Student ||
    totalStudents < 16 ||
    !retake260101 ||
    arifSem7Results.length < 10;

  if (existingUsers > 0 && !force && !needsReseed) {
    return;
  }

  console.log('Seeding PUST ResultTrack 8-semester student dataset...');

  if (force || needsReseed) {
    await User.deleteMany();
    await Student.deleteMany();
    await Course.deleteMany();
    await Semester.deleteMany();
    await Result.deleteMany();
    await Retake.deleteMany();
    await RetakePolicy.deleteMany();
    await ExamSchedule.deleteMany();
    await Notification.deleteMany();
  }

  const hashedPasswordStudent = await bcrypt.hash('student123', 10);

  // Seeded PUST Students by Academic Session
  // 2021-2022 -> 4th Year 2nd Semester (Sem 8), results up to 7th semester (4th Year 1st Sem, includes Thesis)
  // 2022-2023 -> 3rd Year 2nd Semester (Sem 6), results up to 5th semester (3rd Year 1st Sem)
  // 2023-2024 -> 3rd Year 1st Semester (Sem 5), results up to 4th semester (2nd Year 2nd Sem)
  // 2024-2025 -> 2nd Year 2nd Semester (Sem 4), results up to 3rd semester (2nd Year 1st Sem)
  const studentUsers = [
    {
      name: 'Arif Rahman',
      email: 'arif.rahman@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '220101',
      currentSemester: 8,
    },
    {
      name: 'Nusrat Jahan',
      email: 'nusrat.jahan@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '220107',
      currentSemester: 8,
    },
    {
      name: 'Tanvir Ahmed',
      email: 'tanvir.ahmed@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '230102',
      currentSemester: 6,
    },
    {
      name: 'Sabrina Islam',
      email: 'sabrina.islam@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '240105',
      currentSemester: 5,
    },
    {
      name: 'Nafisa Chowdhury',
      email: 'nafisa.chowdhury@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '250103',
      currentSemester: 4,
    },
    {
      name: 'Farhan Kabir',
      email: 'farhan.kabir@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '220242',
      currentSemester: 8,
    },
    // 10 additional CSE students (2021-22, 2022-23, 2023-24, 2025-26)
    {
      name: 'Mahbub Hasan',
      email: 'mahbub.hasan@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '220103',
      currentSemester: 8,
    },
    {
      name: 'Tasnim Akter',
      email: 'tasnim.akter@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '220109',
      currentSemester: 8,
    },
    {
      name: 'Rakibul Islam',
      email: 'rakibul.islam@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '220114',
      currentSemester: 8,
    },
    {
      name: 'Sadia Afrin',
      email: 'sadia.afrin@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '230105',
      currentSemester: 6,
    },
    {
      name: 'Mehedi Hasan',
      email: 'mehedi.hasan@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '230111',
      currentSemester: 6,
    },
    {
      name: 'Samira Khatun',
      email: 'samira.khatun@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '230118',
      currentSemester: 6,
    },
    {
      name: 'Imran Hossain',
      email: 'imran.hossain@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '240102',
      currentSemester: 5,
    },
    {
      name: 'Nusrat Sultana',
      email: 'nusrat.sultana@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '240110',
      currentSemester: 5,
    },
    {
      name: 'Zihad Rahman',
      email: 'zihad.rahman@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '260101',
      currentSemester: 2,
    },
    {
      name: 'Lamia Tabassum',
      email: 'lamia.tabassum@student.pust.ac.bd',
      password: hashedPasswordStudent,
      studentId: '260104',
      currentSemester: 2,
    },
  ];

  for (const s of studentUsers) {
    const parsedRoll = parseStudentRoll(s.studentId);
    const userDoc = await User.create({
      name: s.name,
      email: s.email,
      password: s.password,
      role: 'student',
    });

    await Student.create({
      userId: userDoc._id,
      studentId: s.studentId,
      name: s.name,
      email: s.email,
      department: parsedRoll?.department || 'Computer Science & Engineering',
      batch: parsedRoll?.batch || '14th Batch (2021-2022)',
      session: parsedRoll?.session || '2021-2022',
      currentSemester: s.currentSemester,
    });
  }

  // Courses (8 Semesters, 83 courses total)
  const createdCourseMap = new Map<string, string>();
  for (const c of CURRICULUM_COURSES) {
    const created = await Course.create({
      courseCode: c.courseCode,
      courseName: c.courseName,
      credit: c.credit,
      department: 'Computer Science & Engineering',
      semester: c.semester,
      courseType: c.courseType,
    });
    createdCourseMap.set(c.courseCode, created._id);
  }

  // 8 Semesters
  const semestersData = [
    { semesterNumber: 1, academicYear: '2021-2022', label: '1st Semester (1st Year 1st Semester)', isCurrent: false },
    { semesterNumber: 2, academicYear: '2021-2022', label: '2nd Semester (1st Year 2nd Semester)', isCurrent: false },
    { semesterNumber: 3, academicYear: '2022-2023', label: '3rd Semester (2nd Year 1st Semester)', isCurrent: false },
    { semesterNumber: 4, academicYear: '2022-2023', label: '4th Semester (2nd Year 2nd Semester)', isCurrent: false },
    { semesterNumber: 5, academicYear: '2023-2024', label: '5th Semester (3rd Year 1st Semester)', isCurrent: false },
    { semesterNumber: 6, academicYear: '2023-2024', label: '6th Semester (3rd Year 2nd Semester)', isCurrent: false },
    { semesterNumber: 7, academicYear: '2024-2025', label: '7th Semester (4th Year 1st Semester)', isCurrent: false },
    { semesterNumber: 8, academicYear: '2024-2025', label: '8th Semester (4th Year 2nd Semester)', isCurrent: true },
  ];

  for (const sem of semestersData) {
    await Semester.create(sem);
  }

  // Retake Policy
  await RetakePolicy.create({
    retakeGrades: ['F'],
    improvementGrades: ['C+', 'C', 'D'],
    maximumAttempts: 3,
    minPassingGradePoint: 2.0,
    allowRegistration: true,
    registrationFee: 500,
  });

  const seedResultWithCA = async (item: {
    studentId: string;
    semesterId: string;
    courseId: string;
    courseCode: string;
    courseName: string;
    credit: number;
    ct1: number;
    ct2: number;
    ct3: number;
    attendance: number;
    theoryMarks: number;
  }) => {
    const ca = GradeService.calculateContinuousAssessment({
      ct1: item.ct1,
      ct2: item.ct2,
      ct3: item.ct3,
      attendance: item.attendance,
      theoryMarks: item.theoryMarks,
    });
    const gradeInfo = GradeService.calculateFromMarks(ca.totalMarks);

    return Result.create({
      studentId: item.studentId,
      semesterId: item.semesterId,
      courseId: item.courseId,
      courseCode: item.courseCode,
      courseName: item.courseName,
      credit: item.credit,
      ct1: item.ct1,
      ct2: item.ct2,
      ct3: item.ct3,
      ctBest2: ca.ctBest2,
      attendance: ca.attendance,
      caTotal: ca.caTotal,
      theoryMarks: ca.theoryMarks,
      marks: ca.totalMarks,
      grade: gradeInfo.grade,
      gradePoint: gradeInfo.gradePoint,
      status: gradeInfo.status,
      publishedDate: new Date().toISOString(),
    });
  };

  const seedStudentSemesters = async (
    studentId: string,
    semesters: number[],
    baseOffset: number,
    overrides: Record<string, ScoreOverride> = {}
  ) => {
    for (const semNum of semesters) {
      const semCourses = CURRICULUM_COURSES.filter(c => c.semester === semNum);
      for (let idx = 0; idx < semCourses.length; idx++) {
        const course = semCourses[idx];
        const custom = overrides[course.courseCode];
        if (custom) {
          await seedResultWithCA({
            studentId,
            semesterId: String(semNum),
            courseId: createdCourseMap.get(course.courseCode) || course.courseId,
            courseCode: course.courseCode,
            courseName: course.courseName,
            credit: course.credit,
            ...custom,
          });
          continue;
        }

        const seedVal = (semNum * 7 + idx * 5 + baseOffset) % 10;
        const isProjectOrViva = course.courseType === 'Project' || course.courseType === 'Viva';
        const isLab = course.courseType === 'Lab';

        const ct1 = isProjectOrViva ? 19 : isLab ? 18 + (seedVal % 2) : 16 + (seedVal % 4);
        const ct2 = isProjectOrViva ? 18 : isLab ? 17 + (seedVal % 3) : 15 + ((seedVal + 1) % 4);
        const ct3 = Math.max(12, ct2 - 2);
        const attendance = isProjectOrViva ? 9.5 : 8.5 + (seedVal % 3) * 0.5;
        const theoryMarks = isProjectOrViva
          ? 53 + (seedVal % 6)
          : isLab
          ? 51 + (seedVal % 7)
          : 46 + (seedVal % 13);

        await seedResultWithCA({
          studentId,
          semesterId: String(semNum),
          courseId: createdCourseMap.get(course.courseCode) || course.courseId,
          courseCode: course.courseCode,
          courseName: course.courseName,
          credit: course.credit,
          ct1,
          ct2,
          ct3,
          attendance,
          theoryMarks,
        });
      }
    }
  };

  // 2021-2022 Session -> 4th Year 2nd Semester; results up to 7th Semester (includes Thesis-I)
  await seedStudentSemesters('220101', [1, 2, 3, 4, 5, 6, 7], 2, {
    'ENG 101': { ct1: 11, ct2: 10, ct3: 8, attendance: 6.5, theoryMarks: 35 },
    'CSE 225': { ct1: 8, ct2: 6, ct3: 4, attendance: 5, theoryMarks: 22 },
    'MAT 204': { ct1: 11, ct2: 10, ct3: 8, attendance: 6.5, theoryMarks: 35 },
  });

  await seedStudentSemesters('220107', [1, 2, 3, 4, 5, 6, 7], 4, {
    'CSE 213': { ct1: 10, ct2: 8, ct3: 6, attendance: 6, theoryMarks: 27 },
  });

  await seedStudentSemesters('220242', [1, 2, 3, 4, 5, 6, 7], 1);

  // 2022-2023 Session -> 3rd Year 2nd Semester; results up to 5th Semester
  await seedStudentSemesters('230102', [1, 2, 3, 4, 5], 7, {
    'CSE 111': { ct1: 20, ct2: 20, ct3: 19, attendance: 10, theoryMarks: 61 },
    'CSE 211': { ct1: 19, ct2: 18, ct3: 17, attendance: 9.5, theoryMarks: 58 },
    'CSE 221': { ct1: 19, ct2: 19, ct3: 18, attendance: 9.5, theoryMarks: 59 },
  });

  // 2023-2024 Session -> 3rd Year 1st Semester; results up to 4th Semester (2nd Year 2nd Sem)
  await seedStudentSemesters('240105', [1, 2, 3, 4], 5, {
    'CSE 121': { ct1: 11, ct2: 10, ct3: 8, attendance: 6.5, theoryMarks: 35 },
  });

  // 2024-2025 Session -> 2nd Year 2nd Semester; results up to 3rd Semester (2nd Year 1st Sem)
  await seedStudentSemesters('250103', [1, 2, 3], 6, {
    'PHY 101': { ct1: 10, ct2: 9, ct3: 7, attendance: 6, theoryMarks: 26 },
  });

  // Additional 2021-2022 CSE students (up to 7th Semester) with retake/improvement eligibility
  await seedStudentSemesters('220103', [1, 2, 3, 4, 5, 6, 7], 3, {
    'CSE 215': { ct1: 8, ct2: 7, ct3: 5, attendance: 5, theoryMarks: 21 },
    'HUM 201': { ct1: 11, ct2: 10, ct3: 8, attendance: 6.5, theoryMarks: 35 },
  });
  await seedStudentSemesters('220109', [1, 2, 3, 4, 5, 6, 7], 8, {
    'CSE 313': { ct1: 10, ct2: 9, ct3: 7, attendance: 6, theoryMarks: 26 },
    'CSE 325': { ct1: 11, ct2: 10, ct3: 8, attendance: 6.5, theoryMarks: 35 },
  });
  await seedStudentSemesters('220114', [1, 2, 3, 4, 5, 6, 7], 5, {
    'MAT 101': { ct1: 8, ct2: 7, ct3: 5, attendance: 5, theoryMarks: 21 },
  });

  // Additional 2022-2023 CSE students (up to 5th Semester) with retake/improvement eligibility
  await seedStudentSemesters('230105', [1, 2, 3, 4, 5], 2, {
    'CSE 213': { ct1: 8, ct2: 7, ct3: 5, attendance: 5, theoryMarks: 21 },
    'EEE 123': { ct1: 11, ct2: 10, ct3: 8, attendance: 6.5, theoryMarks: 35 },
  });
  await seedStudentSemesters('230111', [1, 2, 3, 4, 5], 6, {
    'CSE 315': { ct1: 10, ct2: 9, ct3: 7, attendance: 6, theoryMarks: 26 },
  });
  await seedStudentSemesters('230118', [1, 2, 3, 4, 5], 9, {
    'CSE 121': { ct1: 11, ct2: 10, ct3: 8, attendance: 6.5, theoryMarks: 30 },
  });

  // Additional 2023-2024 CSE students (up to 4th Semester) with retake/improvement eligibility
  await seedStudentSemesters('240102', [1, 2, 3, 4], 3, {
    'PHY 101': { ct1: 8, ct2: 7, ct3: 5, attendance: 5, theoryMarks: 21 },
    'CSE 225': { ct1: 11, ct2: 10, ct3: 8, attendance: 6.5, theoryMarks: 35 },
  });
  await seedStudentSemesters('240110', [1, 2, 3, 4], 7, {
    'MAT 201': { ct1: 10, ct2: 9, ct3: 7, attendance: 6, theoryMarks: 26 },
  });

  // 2025-2026 CSE students -> 1st Year 2nd Semester; results up to 1st Semester
  await seedStudentSemesters('260101', [1], 4, {
    'EEE 113': { ct1: 11, ct2: 10, ct3: 8, attendance: 6.5, theoryMarks: 35 },
  });
  await seedStudentSemesters('260104', [1], 8, {
    'MAT 101': { ct1: 8, ct2: 7, ct3: 5, attendance: 5, theoryMarks: 21 },
  });

  // Exam Schedules
  const scheduleCSE225 = await ExamSchedule.create({
    courseId: createdCourseMap.get('CSE 225') || 'c405',
    courseCode: 'CSE 225',
    courseName: 'Software Engineering and System Design',
    examDate: '2026-12-18',
    examTime: '10:00 AM - 01:00 PM',
    room: 'Room 302',
    registrationOpen: '2026-11-01',
    registrationDeadline: '2026-12-05',
    instructions: 'Bring Student ID card and Admit Card.',
    status: 'Upcoming',
  });

  const scheduleENG101 = await ExamSchedule.create({
    courseId: createdCourseMap.get('ENG 101') || 'c108',
    courseCode: 'ENG 101',
    courseName: 'English Reading and Technical Writing',
    examDate: '2026-12-26',
    examTime: '02:00 PM - 05:00 PM',
    room: 'Room 105',
    registrationOpen: '2026-11-01',
    registrationDeadline: '2026-12-10',
    instructions: 'Bring Student ID card and Admit Card.',
    status: 'Upcoming',
  });

  await ExamSchedule.create({
    courseId: createdCourseMap.get('CSE 213') || 'c303',
    courseCode: 'CSE 213',
    courseName: 'Digital Logic Design',
    examDate: '2026-12-22',
    examTime: '10:00 AM - 01:00 PM',
    room: 'Room 204',
    registrationOpen: '2026-11-01',
    registrationDeadline: '2026-12-08',
    instructions: 'Bring Student ID card and Admit Card.',
    status: 'Upcoming',
  });

  await ExamSchedule.create({
    courseId: createdCourseMap.get('MAT 101') || 'c105',
    courseCode: 'MAT 101',
    courseName: 'Differential and Integral Calculus',
    examDate: '2026-12-20',
    examTime: '10:00 AM - 01:00 PM',
    room: 'Room 102',
    registrationOpen: '2026-11-01',
    registrationDeadline: '2026-12-08',
    instructions: 'Bring Student ID card and Admit Card.',
    status: 'Upcoming',
  });

  await ExamSchedule.create({
    courseId: createdCourseMap.get('PHY 101') || 'c106',
    courseCode: 'PHY 101',
    courseName: 'Engineering Physics-I',
    examDate: '2026-12-23',
    examTime: '02:00 PM - 05:00 PM',
    room: 'Room 201',
    registrationOpen: '2026-11-01',
    registrationDeadline: '2026-12-09',
    instructions: 'Bring Student ID card and Admit Card.',
    status: 'Upcoming',
  });

  await ExamSchedule.create({
    courseId: createdCourseMap.get('EEE 113') || 'c103',
    courseCode: 'EEE 113',
    courseName: 'Electrical Circuits and Devices',
    examDate: '2026-12-24',
    examTime: '10:00 AM - 01:00 PM',
    room: 'Room 108',
    registrationOpen: '2026-11-01',
    registrationDeadline: '2026-12-10',
    instructions: 'Bring Student ID card and Admit Card.',
    status: 'Upcoming',
  });

  await ExamSchedule.create({
    courseId: createdCourseMap.get('CSE 215') || 'c306',
    courseCode: 'CSE 215',
    courseName: 'Computer Architecture and Organization',
    examDate: '2026-12-27',
    examTime: '10:00 AM - 01:00 PM',
    room: 'Room 304',
    registrationOpen: '2026-11-01',
    registrationDeadline: '2026-12-11',
    instructions: 'Bring Student ID card and Admit Card.',
    status: 'Upcoming',
  });

  // Explicit initial Retake records for Arif Rahman
  await Retake.create({
    studentId: '220101',
    courseId: createdCourseMap.get('CSE 225') || 'c405',
    courseCode: 'CSE 225',
    courseName: 'Software Engineering and System Design',
    credit: 3.0,
    semesterNumber: 4,
    previousGrade: 'F',
    previousGradePoint: 0.0,
    previousMarks: 34,
    eligibility: 'Retake Required',
    registrationStatus: 'Exam Scheduled',
    examScheduleId: scheduleCSE225._id,
    examDate: scheduleCSE225.examDate,
    examTime: scheduleCSE225.examTime,
    examRoom: scheduleCSE225.room,
    attemptCount: 1,
    status: 'In Progress',
  });

  await Retake.create({
    studentId: '220101',
    courseId: createdCourseMap.get('ENG 101') || 'c108',
    courseCode: 'ENG 101',
    courseName: 'English Reading and Technical Writing',
    credit: 3.0,
    semesterNumber: 1,
    previousGrade: 'C+',
    previousGradePoint: 2.5,
    previousMarks: 52,
    eligibility: 'Improvement Eligible',
    registrationStatus: 'Exam Scheduled',
    examScheduleId: scheduleENG101._id,
    examDate: scheduleENG101.examDate,
    examTime: scheduleENG101.examTime,
    examRoom: scheduleENG101.room,
    attemptCount: 1,
    status: 'Pending',
  });

  // Notifications
  await Notification.create({
    studentId: '220101',
    title: '7th Semester Result Published',
    message: '4th Year 1st Semester (7th Semester) results including Thesis-I are now published.',
    type: 'result_published',
    isRead: false,
    link: '/results',
  });

  await Notification.create({
    studentId: '220101',
    title: 'Retake Exam Scheduled: CSE 225',
    message: 'CSE 225 exam on 18 December 2026, 10:00 AM - 01:00 PM (Room 302).',
    type: 'retake_examination_scheduled',
    isRead: false,
    link: '/retake',
  });

  // Sync retake eligibility and academic summaries for all students
  const allStudents = await Student.find();
  for (const st of allStudents) {
    const syncedRetakes = await RetakeService.syncStudentRetakes(st.studentId);
    if (st.studentId !== '220101' && syncedRetakes.length > 0) {
      await Notification.create({
        studentId: st.studentId,
        title: `Retake / Improvement Eligible (${syncedRetakes.length} Course${syncedRetakes.length > 1 ? 's' : ''})`,
        message: `${syncedRetakes.map(r => `${r.courseCode} (${r.previousGrade})`).join(', ')} eligible under PUST Sec 14.B.`,
        type: 'retake_eligible',
        isRead: false,
        link: '/retake',
      });
    }
    await CgpaService.recalculateStudentAcademicSummary(st.studentId);
  }

  console.log('PUST ResultTrack 8-semester database seeded successfully.');
}

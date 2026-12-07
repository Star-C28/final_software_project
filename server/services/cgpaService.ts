import { Result, AcademicSummary, Retake, IAcademicSummary, IResult } from '../models/index';
import { GpaService, MAX_SEMESTER_CREDITS } from './gpaService';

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

export interface StudentAcademicAnalytics {
  summary: IAcademicSummary;
  trend: PerformanceSemesterData[];
  yearlyTrend: YearlyPerformanceData[];
  insightText: string;
  trendDirection: 'improved' | 'declined' | 'maintained' | 'initial';
  deltaGpa: number;
}

const YEAR_ORDINALS: Record<number, string> = {
  1: '1st Year',
  2: '2nd Year',
  3: '3rd Year',
  4: '4th Year',
};

const SEMESTER_ORDINALS: Record<number, string> = {
  1: '1st Semester',
  2: '2nd Semester',
  3: '3rd Semester',
  4: '4th Semester',
  5: '5th Semester',
  6: '6th Semester',
  7: '7th Semester',
  8: '8th Semester',
};

export class CgpaService {
  private static normalizeSemesterResults(rawSemResults: IResult[]): IResult[] {
    const semCourseMap = new Map<string, IResult>();
    for (const res of rawSemResults) {
      const prev = semCourseMap.get(res.courseCode);
      if (!prev || res.gradePoint >= prev.gradePoint) {
        semCourseMap.set(res.courseCode, res);
      }
    }

    const bounded: IResult[] = [];
    let runningCredits = 0;
    for (const res of semCourseMap.values()) {
      const cr = Number(res.credit) || 0;
      if (runningCredits + cr <= MAX_SEMESTER_CREDITS) {
        bounded.push(res);
        runningCredits += cr;
      }
    }
    return bounded;
  }

  private static computeTermAverageYgpa(firstTermGpa?: number, secondTermGpa?: number): number {
    if (firstTermGpa !== undefined && secondTermGpa !== undefined) {
      return Math.round(((firstTermGpa + secondTermGpa) / 2) * 100) / 100;
    }
    if (secondTermGpa !== undefined) {
      return Math.round(secondTermGpa * 100) / 100;
    }
    if (firstTermGpa !== undefined) {
      return Math.round(firstTermGpa * 100) / 100;
    }
    return 0;
  }

  static async recalculateStudentAcademicSummary(studentId: string): Promise<IAcademicSummary> {
    const allResults = await Result.find({ studentId });

    const courseMap = new Map<string, IResult>();
    for (const res of allResults) {
      const existing = courseMap.get(res.courseCode);
      if (!existing || res.gradePoint >= existing.gradePoint) {
        courseMap.set(res.courseCode, res);
      }
    }

    const semesterMap = new Map<number, IResult[]>();
    for (const res of allResults) {
      const semNum = Number(res.semesterId) || 1;
      if (!semesterMap.has(semNum)) {
        semesterMap.set(semNum, []);
      }
      semesterMap.get(semNum)!.push(res);
    }

    const semesterGPAs: Record<string, number> = {};
    const sortedSemesters = Array.from(semesterMap.keys()).sort((a, b) => a - b);

    for (const semNum of sortedSemesters) {
      const boundedList = this.normalizeSemesterResults(semesterMap.get(semNum) || []);
      const { semesterGpa } = GpaService.calculateSemesterGpa(boundedList);
      semesterGPAs[semNum.toString()] = semesterGpa;
    }

    const yearlyGPAs: Record<string, number> = {};
    const sortedYears = Array.from(new Set(sortedSemesters.map(s => Math.ceil(s / 2)))).sort((a, b) => a - b);
    let latestYearYgpa = 0.0;

    for (const yearNum of sortedYears) {
      const semA = yearNum * 2 - 1;
      const semB = yearNum * 2;
      const g1 = semesterGPAs[semA.toString()];
      const g2 = semesterGPAs[semB.toString()];
      const ygpa = this.computeTermAverageYgpa(g1, g2);

      yearlyGPAs[yearNum.toString()] = ygpa;
      latestYearYgpa = ygpa;
    }

    let totalCgpaCredits = 0;
    let totalCgpaWeighted = 0;
    let totalEarnedCredits = 0;
    let completedCoursesCount = 0;
    let failedCoursesCount = 0;

    for (const [, bestRes] of courseMap.entries()) {
      const cr = Number(bestRes.credit) || 0;
      const gp = Number(bestRes.gradePoint) || 0;

      totalCgpaCredits += cr;
      totalCgpaWeighted += cr * gp;

      if (bestRes.status === 'Passed' && gp > 0) {
        totalEarnedCredits += cr;
        completedCoursesCount++;
      } else {
        failedCoursesCount++;
      }
    }

    const rawCgpa = totalCgpaCredits > 0 ? totalCgpaWeighted / totalCgpaCredits : 0;
    const overallCGPA = Math.round(rawCgpa * 100) / 100;

    const retakes = await Retake.find({ studentId, status: { $ne: 'Cleared' } });

    const summaryData: Partial<IAcademicSummary> = {
      studentId,
      semesterGPA: semesterGPAs,
      yearlyGPA: yearlyGPAs,
      overallCGPA,
      currentYGPA: latestYearYgpa,
      earnedCredits: totalEarnedCredits,
      totalCredits: 172,
      completedCoursesCount,
      retakeEligibleCount: retakes.length,
      failedCoursesCount,
    };

    const existingSummary = await AcademicSummary.findOne({ studentId });
    let savedSummary: IAcademicSummary;

    if (existingSummary) {
      savedSummary = (await AcademicSummary.findByIdAndUpdate(existingSummary._id, summaryData))!;
    } else {
      savedSummary = await AcademicSummary.create(summaryData);
    }

    return savedSummary;
  }

  static async getStudentAnalytics(studentId: string): Promise<StudentAcademicAnalytics> {
    const summary = await this.recalculateStudentAcademicSummary(studentId);
    const allResults = await Result.find({ studentId });

    const semesterMap = new Map<number, IResult[]>();
    for (const res of allResults) {
      const semNum = Number(res.semesterId) || 1;
      if (!semesterMap.has(semNum)) {
        semesterMap.set(semNum, []);
      }
      semesterMap.get(semNum)!.push(res);
    }

    const sortedSemesters = Array.from(semesterMap.keys()).sort((a, b) => a - b);
    const trend: PerformanceSemesterData[] = [];
    const semesterStatsMap = new Map<
      number,
      { semesterGpa: number; earnedCredits: number; totalCredits: number }
    >();

    const runningCourseMap = new Map<string, IResult>();

    for (const semNum of sortedSemesters) {
      const currentSemResults = this.normalizeSemesterResults(semesterMap.get(semNum) || []);
      const { semesterGpa, earnedSemesterCredits, totalSemesterCredits } =
        GpaService.calculateSemesterGpa(currentSemResults);

      semesterStatsMap.set(semNum, {
        semesterGpa,
        earnedCredits: Math.min(earnedSemesterCredits, MAX_SEMESTER_CREDITS),
        totalCredits: Math.min(totalSemesterCredits, MAX_SEMESTER_CREDITS),
      });

      for (const res of currentSemResults) {
        const prev = runningCourseMap.get(res.courseCode);
        if (!prev || res.gradePoint >= prev.gradePoint) {
          runningCourseMap.set(res.courseCode, res);
        }
      }

      let cumulativeCredits = 0;
      let cumulativeWeighted = 0;

      for (const [, bestRes] of runningCourseMap.entries()) {
        const cr = Number(bestRes.credit) || 0;
        const gp = Number(bestRes.gradePoint) || 0;
        cumulativeCredits += cr;
        cumulativeWeighted += cr * gp;
      }

      const progressiveCgpa =
        cumulativeCredits > 0 ? Math.round((cumulativeWeighted / cumulativeCredits) * 100) / 100 : 0;

      const yearNumber = Math.ceil(semNum / 2);
      const isSecondTerm = semNum % 2 === 0;
      let ygpa: number | undefined;

      if (isSecondTerm) {
        const firstTermStats = semesterStatsMap.get(semNum - 1);
        ygpa = this.computeTermAverageYgpa(firstTermStats?.semesterGpa, semesterGpa);
      } else if (!semesterMap.has(semNum + 1)) {
        ygpa = this.computeTermAverageYgpa(semesterGpa, undefined);
      }

      trend.push({
        semesterNumber: semNum,
        semesterLabel: SEMESTER_ORDINALS[semNum] || `Semester ${semNum}`,
        semesterGpa,
        overallCgpa: progressiveCgpa,
        earnedCredits: Math.min(earnedSemesterCredits, MAX_SEMESTER_CREDITS),
        totalCredits: Math.min(totalSemesterCredits, MAX_SEMESTER_CREDITS),
        yearNumber,
        isSecondTerm,
        ygpa,
      });
    }

    const yearNumbers = Array.from(new Set(sortedSemesters.map(s => Math.ceil(s / 2)))).sort((a, b) => a - b);
    const yearlyTrend: YearlyPerformanceData[] = [];

    for (const yearNum of yearNumbers) {
      const semA = yearNum * 2 - 1;
      const semB = yearNum * 2;
      const presentSems = [semA, semB].filter(s => semesterStatsMap.has(s));

      const statsA = semesterStatsMap.get(semA);
      const statsB = semesterStatsMap.get(semB);

      const ygpa = this.computeTermAverageYgpa(statsA?.semesterGpa, statsB?.semesterGpa);
      const earnedCredits = (statsA?.earnedCredits || 0) + (statsB?.earnedCredits || 0);
      const totalCredits = (statsA?.totalCredits || 0) + (statsB?.totalCredits || 0);

      yearlyTrend.push({
        yearNumber: yearNum,
        yearLabel: YEAR_ORDINALS[yearNum] || `Year ${yearNum}`,
        semestersLabel: presentSems.map(s => `Sem ${s}`).join(' & '),
        ygpa,
        firstTermGpa: statsA?.semesterGpa,
        secondTermGpa: statsB?.semesterGpa,
        earnedCredits,
        totalCredits,
        semesters: presentSems,
      });
    }

    let insightText = 'No semester data available.';
    let trendDirection: 'improved' | 'declined' | 'maintained' | 'initial' = 'initial';
    let deltaGpa = 0;

    if (trend.length >= 2) {
      const latest = trend[trend.length - 1];
      const previous = trend[trend.length - 2];
      deltaGpa = Math.round((latest.semesterGpa - previous.semesterGpa) * 100) / 100;

      if (deltaGpa > 0) {
        trendDirection = 'improved';
        insightText = `+${deltaGpa.toFixed(2)} GPA from ${previous.semesterLabel}`;
      } else if (deltaGpa < 0) {
        trendDirection = 'declined';
        insightText = `${deltaGpa.toFixed(2)} GPA from ${previous.semesterLabel}`;
      } else {
        trendDirection = 'maintained';
        insightText = `GPA steady at ${latest.semesterGpa.toFixed(2)}`;
      }
    } else if (trend.length === 1) {
      insightText = `${trend[0].semesterLabel}: ${trend[0].semesterGpa.toFixed(2)} GPA`;
    }

    return {
      summary,
      trend,
      yearlyTrend,
      insightText,
      trendDirection,
      deltaGpa,
    };
  }
}

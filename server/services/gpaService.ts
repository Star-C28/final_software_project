import { IResult } from '../models/index';

export interface SemesterGpaResult {
  semesterGpa: number;
  totalSemesterCredits: number;
  earnedSemesterCredits: number;
  passedCoursesCount: number;
  failedCoursesCount: number;
}

export const MAX_SEMESTER_CREDITS = 22;

export class GpaService {
  static calculateSemesterGpa(results: IResult[]): SemesterGpaResult {
    if (!results || results.length === 0) {
      return {
        semesterGpa: 0.0,
        totalSemesterCredits: 0,
        earnedSemesterCredits: 0,
        passedCoursesCount: 0,
        failedCoursesCount: 0,
      };
    }

    let totalWeightedPoints = 0;
    let totalCredits = 0;
    let earnedCredits = 0;
    let passedCount = 0;
    let failedCount = 0;

    for (const res of results) {
      const credit = Number(res.credit) || 0;
      const gradePoint = Number(res.gradePoint) || 0;

      totalCredits += credit;
      totalWeightedPoints += credit * gradePoint;

      if (res.status === 'Passed' && gradePoint > 0) {
        earnedCredits += credit;
        passedCount++;
      } else {
        failedCount++;
      }
    }

    const rawGpa = totalCredits > 0 ? totalWeightedPoints / totalCredits : 0;
    const semesterGpa = Math.round(rawGpa * 100) / 100;

    return {
      semesterGpa,
      totalSemesterCredits: totalCredits,
      earnedSemesterCredits: earnedCredits,
      passedCoursesCount: passedCount,
      failedCoursesCount: failedCount,
    };
  }
}

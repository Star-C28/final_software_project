export interface ContinuousAssessmentInput {
  ct1?: number;
  ct2?: number;
  ct3?: number;
  attendance?: number;
  theoryMarks?: number;
  marks?: number;
}

export interface ContinuousAssessmentOutput {
  ct1: number;
  ct2: number;
  ct3: number;
  ctBest2: number;
  attendance: number;
  caTotal: number;
  theoryMarks: number;
  totalMarks: number;
}

export interface GradeInfo {
  grade: string;
  gradePoint: number;
  status: 'Passed' | 'Failed';
}

export class GradeService {
  static calculateContinuousAssessment(input: ContinuousAssessmentInput): ContinuousAssessmentOutput {
    if (
      input.ct1 === undefined &&
      input.ct2 === undefined &&
      input.ct3 === undefined &&
      input.attendance === undefined &&
      input.theoryMarks === undefined &&
      input.marks !== undefined
    ) {
      const total = Math.max(0, Math.min(100, Number(input.marks) || 0));
      const caTotal = Math.round(total * 0.3 * 10) / 10;
      const theoryMarks = Math.round((total - caTotal) * 10) / 10;
      const attendance = Math.min(10, Math.round(caTotal * 0.33 * 10) / 10);
      const ctBest2 = Math.round((caTotal - attendance) * 10) / 10;

      return {
        ct1: ctBest2,
        ct2: ctBest2,
        ct3: Math.max(0, ctBest2 - 2),
        ctBest2,
        attendance,
        caTotal,
        theoryMarks,
        totalMarks: total,
      };
    }

    const ct1 = Math.max(0, Math.min(20, Number(input.ct1) || 0));
    const ct2 = Math.max(0, Math.min(20, Number(input.ct2) || 0));
    const ct3 = Math.max(0, Math.min(20, Number(input.ct3) || 0));
    const sorted = [ct1, ct2, ct3].sort((a, b) => b - a);
    const ctBest2 = Math.round(((sorted[0] + sorted[1]) / 2) * 10) / 10;

    const attendance = Math.max(0, Math.min(10, Number(input.attendance) || 0));
    const caTotal = Math.round((ctBest2 + attendance) * 10) / 10;
    const theoryMarks = Math.max(0, Math.min(70, Number(input.theoryMarks) || 0));
    const totalMarks = Math.round((caTotal + theoryMarks) * 10) / 10;

    return {
      ct1,
      ct2,
      ct3,
      ctBest2,
      attendance,
      caTotal,
      theoryMarks,
      totalMarks,
    };
  }

  static calculateFromMarks(marks: number): GradeInfo {
    const score = Math.round(Number(marks) || 0);
    if (score >= 80) return { grade: 'A+', gradePoint: 4.0, status: 'Passed' };
    if (score >= 75) return { grade: 'A', gradePoint: 3.75, status: 'Passed' };
    if (score >= 70) return { grade: 'A-', gradePoint: 3.5, status: 'Passed' };
    if (score >= 65) return { grade: 'B+', gradePoint: 3.25, status: 'Passed' };
    if (score >= 60) return { grade: 'B', gradePoint: 3.0, status: 'Passed' };
    if (score >= 55) return { grade: 'B-', gradePoint: 2.75, status: 'Passed' };
    if (score >= 50) return { grade: 'C+', gradePoint: 2.5, status: 'Passed' };
    if (score >= 45) return { grade: 'C', gradePoint: 2.25, status: 'Passed' };
    if (score >= 40) return { grade: 'D', gradePoint: 2.0, status: 'Passed' };
    return { grade: 'F', gradePoint: 0.0, status: 'Failed' };
  }
}

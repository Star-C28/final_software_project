export interface ParsedStudentRoll {
  roll: string;
  sessionCode: string;
  session: string;
  sessionShort: string;
  departmentCode: string;
  department: string;
  departmentShort: string;
  classRoll: string;
  batch: string;
}

const DEPARTMENT_MAP: Record<string, { name: string; short: string }> = {
  '01': { name: 'Computer Science & Engineering', short: 'CSE' },
  '02': { name: 'Electrical & Electronic Engineering', short: 'EEE' },
  '03': { name: 'Software Engineering', short: 'SWE' },
  '04': { name: 'Information & Communication Engineering', short: 'ICE' },
  '05': { name: 'Civil Engineering', short: 'CE' },
  '06': { name: 'Architecture', short: 'ARCH' },
};

const ORDINALS: Record<number, string> = {
  1: '1st',
  2: '2nd',
  3: '3rd',
  4: '4th',
  5: '5th',
  6: '6th',
  7: '7th',
  8: '8th',
};

export function formatYearSemester(currentSemester: number): {
  year: string;
  semester: string;
  label: string;
} {
  const sem = Math.max(1, Math.min(8, Number(currentSemester) || 1));
  const yearNum = Math.ceil(sem / 2);
  const termNum = sem % 2 === 1 ? 1 : 2;
  const year = ORDINALS[yearNum] || `${yearNum}th`;
  const semester = ORDINALS[termNum] || `${termNum}nd`;
  return {
    year,
    semester,
    label: `Year: ${year}  Semester: ${semester}`,
  };
}

export function formatSemesterOrdinal(semesterNumber: number): string {
  return `${ORDINALS[semesterNumber] || `${semesterNumber}th`} Semester`;
}

export function parseStudentRoll(rawRoll: string): ParsedStudentRoll | null {
  const roll = (rawRoll || '').trim();
  if (!/^\d{6}$/.test(roll)) {
    return null;
  }

  const sessionCode = roll.slice(0, 2);
  const departmentCode = roll.slice(2, 4);
  const classRoll = roll.slice(4, 6);

  const endYear = 2000 + Number(sessionCode);
  const startYear = endYear - 1;
  const session = `${startYear}-${endYear}`;
  const sessionShort = `${startYear}-${sessionCode}`;

  const deptInfo = DEPARTMENT_MAP[departmentCode] || {
    name: `Department ${departmentCode}`,
    short: `DEPT-${departmentCode}`,
  };

  const batchNumber = startYear - 2007;
  const batchSuffix =
    batchNumber % 10 === 1 && batchNumber % 100 !== 11
      ? 'st'
      : batchNumber % 10 === 2 && batchNumber % 100 !== 12
      ? 'nd'
      : batchNumber % 10 === 3 && batchNumber % 100 !== 13
      ? 'rd'
      : 'th';
  const batch = batchNumber > 0 ? `${batchNumber}${batchSuffix} Batch (${session})` : session;

  return {
    roll,
    sessionCode,
    session,
    sessionShort,
    departmentCode,
    department: deptInfo.name,
    departmentShort: deptInfo.short,
    classRoll,
    batch,
  };
}

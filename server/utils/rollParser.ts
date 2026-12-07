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

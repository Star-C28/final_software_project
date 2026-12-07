import { Router, Response } from 'express';
import { ExamSchedule } from '../models/index';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { RetakeService } from '../services/retakeService';

const router = Router();

/**
 * GET /api/schedules
 * Returns exam schedules scoped strictly to the authenticated student's eligible retake courses
 */
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const retakes = await RetakeService.syncStudentRetakes(req.user!.studentId!);
    const studentCourses = new Set(retakes.map(r => r.courseCode));
    const allSchedules = await ExamSchedule.find();
    const filtered = allSchedules.filter(s => studentCourses.has(s.courseCode));
    filtered.sort((a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime());
    res.json({ success: true, count: filtered.length, data: filtered });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch schedules.' });
  }
});

export default router;

import { Router, Response } from 'express';
import { ExamSchedule } from '../models/index';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/schedules
 */
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const schedules = await ExamSchedule.find();
    schedules.sort((a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime());
    res.json({ success: true, count: schedules.length, data: schedules });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch schedules.' });
  }
});

export default router;

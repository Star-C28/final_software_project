import { Router, Response } from 'express';
import { Semester } from '../models/index';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/semesters
 */
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const semesters = await Semester.find();
    semesters.sort((a, b) => a.semesterNumber - b.semesterNumber);
    res.json({ success: true, count: semesters.length, data: semesters });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch semesters.' });
  }
});

export default router;

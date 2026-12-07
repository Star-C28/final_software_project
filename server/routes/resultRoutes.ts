import { Router, Response } from 'express';
import { Result } from '../models/index';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/results
 * Authenticated student retrieves their own results by optional semesterId
 */
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { semesterId } = req.query;
    const query: Record<string, any> = {
      studentId: req.user!.studentId,
    };

    if (semesterId && semesterId !== 'ALL') {
      query.semesterId = String(semesterId);
    }

    const results = await Result.find(query);
    const sanitized = results.map(r => {
      const item: any = { ...r };
      delete item.marks;
      delete item.theoryMarks;
      delete item.caTotal;
      delete item.ct1;
      delete item.ct2;
      delete item.ct3;
      delete item.ctBest2;
      delete item.attendance;
      return item;
    });

    return res.json({ success: true, count: sanitized.length, data: sanitized });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch results.' });
  }
});

export default router;

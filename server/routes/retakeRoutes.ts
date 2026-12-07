import { Router, Response } from 'express';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { RetakeService } from '../services/retakeService';

const router = Router();

/**
 * GET /api/retakes/policies
 */
router.get('/policies', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const policy = await RetakeService.getPolicy();
    res.json({ success: true, data: policy });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch retake policy.' });
  }
});

export default router;

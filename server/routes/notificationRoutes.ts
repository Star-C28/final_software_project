import { Router, Response } from 'express';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { NotificationService } from '../services/notificationService';

const router = Router();

/**
 * GET /api/notifications
 * Get notifications for the authenticated student
 */
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const notifs = await NotificationService.getStudentNotifications(req.user!.studentId!);
    res.json({ success: true, count: notifs.length, data: notifs });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
  }
});

export default router;

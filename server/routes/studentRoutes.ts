import { Router, Response } from 'express';
import { Student, Result, Retake } from '../models/index';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { CgpaService } from '../services/cgpaService';
import { RetakeService } from '../services/retakeService';
import { NotificationService } from '../services/notificationService';

const router = Router();

/**
 * GET /api/students/:id
 * Retrieve authenticated student profile by MongoDB _id or studentId
 */
router.get('/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    let student = await Student.findById(id);
    if (!student) {
      student = await Student.findOne({ studentId: id });
    }

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (req.user!.studentId !== student.studentId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, data: student });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to retrieve student.' });
  }
});

/**
 * PUT /api/students/:id
 * Update authenticated student's contact details
 */
router.put('/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    let student = await Student.findById(id);
    if (!student) {
      student = await Student.findOne({ studentId: id });
    }
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (req.user!.studentId !== student.studentId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const allowedUpdates: Record<string, any> = {};
    if (req.body.phone !== undefined) allowedUpdates.phone = String(req.body.phone);

    const updated = await Student.findByIdAndUpdate(student._id, allowedUpdates);
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to update student.' });
  }
});

/**
 * GET /api/students/:id/academic-summary
 * Returns student summary cards (CGPA, YGPA, Completed Credits, Retakes, etc.)
 */
router.get('/:id/academic-summary', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const student = (await Student.findById(id)) || (await Student.findOne({ studentId: id }));
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (req.user!.studentId !== student.studentId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const summary = await CgpaService.recalculateStudentAcademicSummary(student.studentId);
    res.json({ success: true, data: summary });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch academic summary.' });
  }
});

/**
 * GET /api/students/:id/results
 * Returns semester-wise results for student grade sheet
 */
router.get('/:id/results', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const student = (await Student.findById(id)) || (await Student.findOne({ studentId: id }));
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (req.user!.studentId !== student.studentId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const { semesterId } = req.query;
    const query: Record<string, any> = { studentId: student.studentId };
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

/**
 * GET /api/students/:id/performance
 * Returns Recharts trends (YGPA, CGPA) and insight
 */
router.get('/:id/performance', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const student = (await Student.findById(id)) || (await Student.findOne({ studentId: id }));
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (req.user!.studentId !== student.studentId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const analytics = await CgpaService.getStudentAnalytics(student.studentId);
    res.json({ success: true, data: analytics });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch performance analytics.' });
  }
});

/**
 * GET /api/students/:id/retakes
 * Returns retake courses with schedules and statuses
 */
router.get('/:id/retakes', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const student = (await Student.findById(id)) || (await Student.findOne({ studentId: id }));
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (req.user!.studentId !== student.studentId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const retakes = await RetakeService.syncStudentRetakes(student.studentId);
    res.json({ success: true, count: retakes.length, data: retakes });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch retakes.' });
  }
});

/**
 * POST /api/students/:id/retakes/:retakeId/register
 * Student registers for an eligible retake course
 */
router.post('/:id/retakes/:retakeId/register', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const retakeId = String(req.params.retakeId);
    const student = (await Student.findById(id)) || (await Student.findOne({ studentId: id }));
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (req.user!.studentId !== student.studentId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const updated = await RetakeService.registerForRetake(retakeId, student.studentId, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Retake record not found.' });
    }

    res.json({ success: true, data: updated, message: 'Online Form Fill-Up and Registration confirmed successfully!' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to register for retake.' });
  }
});

/**
 * GET /api/students/:id/notifications
 */
router.get('/:id/notifications', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const student = (await Student.findById(id)) || (await Student.findOne({ studentId: id }));
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (req.user!.studentId !== student.studentId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const notifs = await NotificationService.getStudentNotifications(student.studentId);
    res.json({ success: true, count: notifs.length, data: notifs });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
  }
});

/**
 * PUT /api/students/:id/notifications/:notifId/read
 */
router.put('/:id/notifications/:notifId/read', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const notifId = String(req.params.notifId);
    const student = (await Student.findById(id)) || (await Student.findOne({ studentId: id }));
    if (!student || req.user!.studentId !== student.studentId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    await NotificationService.markAsRead(notifId);
    res.json({ success: true, message: 'Marked as read.' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to update notification.' });
  }
});

/**
 * PUT /api/students/:id/notifications/read-all
 */
router.put('/:id/notifications/read-all', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const student = (await Student.findById(id)) || (await Student.findOne({ studentId: id }));
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }
    if (req.user!.studentId !== student.studentId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    await NotificationService.markAllAsRead(student.studentId);
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to update notifications.' });
  }
});

export default router;

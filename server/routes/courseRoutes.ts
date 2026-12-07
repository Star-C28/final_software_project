import { Router, Response } from 'express';
import { Course } from '../models/index';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/courses
 * List courses with optional filters for department or semester
 */
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { department, semester, search } = req.query;
    let courses = await Course.find();

    if (department && department !== 'ALL') {
      courses = courses.filter(c => c.department === department);
    }
    if (semester && semester !== 'ALL') {
      courses = courses.filter(c => c.semester === Number(semester));
    }
    if (search) {
      const q = String(search).toLowerCase();
      courses = courses.filter(
        c => c.courseCode.toLowerCase().includes(q) || c.courseName.toLowerCase().includes(q)
      );
    }

    res.json({ success: true, count: courses.length, data: courses });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch courses.' });
  }
});

export default router;

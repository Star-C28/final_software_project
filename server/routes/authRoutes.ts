import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User, Student } from '../models/index';
import { generateToken, authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { seedDatabase } from '../db/seedData';
import { parseStudentRoll } from '../utils/rollParser';

const router = Router();

/**
 * POST /api/auth/login
 * Supports login with 6-digit Student Roll (e.g. 230102, 220107, 240105) or email, and password
 */
router.post('/login', async (req, res: Response) => {
  try {
    const { identifier, email, studentId, roll, password } = req.body;
    const loginId = String(identifier || roll || studentId || email || '').trim();

    if (!loginId || !password) {
      return res.status(400).json({ success: false, message: 'Student Roll or Email and password are required.' });
    }

    let user = await User.findOne({ email: loginId });
    if (!user && loginId.includes('@')) {
      user = await User.findOne({ email: loginId.toLowerCase() });
    }
    let student = null;

    if (!user) {
      student = await Student.findOne({ studentId: loginId });
      if (student) {
        user = await User.findById(student.userId);
      }
    } else {
      student = await Student.findOne({ userId: user._id });
      if (!student) {
        student = await Student.findOne({ email: user.email });
      }
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid Student Roll or password. Account not found.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Incorrect password.' });
    }

    const rollInfo = student ? parseStudentRoll(student.studentId) : null;

    const payload = {
      userId: user._id,
      email: user.email,
      role: 'student' as const,
      studentId: student?.studentId,
      name: user.name,
    };

    const token = generateToken(payload);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: 'student',
      },
      student: student
        ? {
            id: student._id,
            studentId: student.studentId,
            name: student.name,
            email: student.email,
            department: rollInfo?.department || student.department,
            batch: rollInfo?.batch || student.batch,
            session: rollInfo?.session || student.session,
            currentSemester: student.currentSemester,
            phone: student.phone,
          }
        : null,
    });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Internal server error during login.' });
  }
});

/**
 * GET /api/auth/me
 * Returns current authenticated student and profile
 */
router.get('/me', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    let student = await Student.findOne({ userId: user._id });
    if (!student) {
      student = await Student.findOne({ email: user.email });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: 'student',
      },
      student,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
  }
});

/**
 * POST /api/auth/reset-demo
 * Resets database to complete realistic student demo data
 */
router.post('/reset-demo', async (req, res: Response) => {
  try {
    await seedDatabase(true);
    res.json({ success: true, message: 'Demo database re-seeded successfully.' });
  } catch (err: any) {
    console.error('Reset demo error:', err);
    res.status(500).json({ success: false, message: 'Failed to reset demo data.' });
  }
});

export default router;

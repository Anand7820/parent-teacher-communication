import express from 'express';
import { authRequired, requireRole, canAccessStudent } from '../middleware/auth.js';
import { getAttendance, markAttendance } from '../controllers/attendanceController.js';

const router = express.Router();

// Parent or Teacher can view
router.get('/attendance/:studentId', authRequired, canAccessStudent, getAttendance);

// Teacher can mark
router.post('/attendance/:studentId', authRequired, requireRole('TEACHER'), markAttendance);

export default router;

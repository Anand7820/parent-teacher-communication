import express from 'express';
import { authRequired, requireRole, canAccessStudent } from '../middleware/auth.js';
import { getMarks, addMarks } from '../controllers/marksController.js';

const router = express.Router();

router.get('/marks/:studentId', authRequired, canAccessStudent, getMarks);
router.post('/marks/:studentId', authRequired, requireRole('TEACHER'), addMarks);

export default router;

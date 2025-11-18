import express from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import { getAllStudents } from '../controllers/studentController.js';

const router = express.Router();

// Teachers can view all students
router.get('/students', authRequired, requireRole('TEACHER'), getAllStudents);

export default router;


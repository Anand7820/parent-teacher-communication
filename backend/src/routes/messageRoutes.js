import express from 'express';
import { authRequired, requireRole, canAccessStudent } from '../middleware/auth.js';
import { sendMessage, getMessagesForStudent } from '../controllers/messageController.js';

const router = express.Router();

router.post('/messages/send', authRequired, requireRole('TEACHER'), sendMessage);
router.get('/messages/student/:studentId', authRequired, canAccessStudent, getMessagesForStudent);

export default router;

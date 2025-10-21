import express from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import { getNotices, createNotice } from '../controllers/noticeController.js';

const router = express.Router();

router.get('/notices', authRequired, getNotices);
router.post('/notices', authRequired, requireRole('TEACHER'), createNotice);

export default router;

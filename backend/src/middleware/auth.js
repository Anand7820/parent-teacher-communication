import { verifyToken } from '../config/jwt.js';
import { pool } from '../config/db.js';

export function authRequired(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const payload = verifyToken(token);
    req.user = payload; // { id, role }
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
}

// Helper to ensure a parent can only access their child
export async function canAccessStudent(req, res, next) {
  const { id: userId, role } = req.user || {};
  if (role === 'TEACHER') return next();
  const studentId = req.params.studentId || req.params.id;
  if (!studentId) return res.status(400).json({ message: 'studentId required' });
  try {
    const [rows] = await pool.query(
      'SELECT id FROM students WHERE id = ? AND parent_user_id = ?',
      [studentId, userId]
    );
    if (!rows.length) return res.status(403).json({ message: 'Forbidden' });
    next();
  } catch (e) {
    next(e);
  }
}

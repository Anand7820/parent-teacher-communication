import { pool } from '../config/db.js';
import bcrypt from 'bcryptjs';
import { signToken } from '../config/jwt.js';

export async function login(req, res, next) {
  const { email, password } = req.body;
  try {
    const [rows] = await pool.query('SELECT id, email, password_hash, role, name FROM users WHERE email = ?', [email]);
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    // If parent, return associated studentId
    let studentId = null;
    if (user.role === 'PARENT') {
      const [srows] = await pool.query('SELECT id FROM students WHERE parent_user_id = ?', [user.id]);
      studentId = srows[0]?.id || null;
    }

    const token = signToken({ id: user.id, role: user.role });
    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role, name: user.name, studentId },
    });
  } catch (e) {
    next(e);
  }
}

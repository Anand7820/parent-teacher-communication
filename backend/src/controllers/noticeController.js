import { pool } from '../config/db.js';

export async function getNotices(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT id, title, content, created_at AS createdAt FROM notices ORDER BY created_at DESC');
    res.json(rows);
  } catch (e) { next(e); }
}

export async function createNotice(req, res, next) {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ message: 'title and content required' });
  try {
    await pool.query('INSERT INTO notices (title, content) VALUES (?, ?)', [title, content]);
    res.json({ message: 'Notice created' });
  } catch (e) { next(e); }
}

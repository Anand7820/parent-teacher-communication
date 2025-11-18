import { pool } from '../config/db.js';

export async function getAllStudents(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, class, roll_no FROM students ORDER BY class, roll_no'
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
}


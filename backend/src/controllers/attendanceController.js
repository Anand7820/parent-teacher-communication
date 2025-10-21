import { pool } from '../config/db.js';

export async function getAttendance(req, res, next) {
  const { studentId } = req.params;
  const { startDate, endDate } = req.query; // optional
  try {
    let sql = 'SELECT date, status FROM attendance WHERE student_id = ?';
    const params = [studentId];
    if (startDate) { sql += ' AND date >= ?'; params.push(startDate); }
    if (endDate) { sql += ' AND date <= ?'; params.push(endDate); }
    sql += ' ORDER BY date DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (e) { next(e); }
}

export async function markAttendance(req, res, next) {
  const { studentId } = req.params;
  const { date, status } = req.body; // status: 'P' or 'A'
  if (!date || !status) return res.status(400).json({ message: 'date and status required' });
  try {
    await pool.query(
      'INSERT INTO attendance (student_id, date, status, marked_by_user_id) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE status = VALUES(status)',
      [studentId, date, status, req.user.id]
    );
    res.json({ message: 'Attendance saved' });
  } catch (e) { next(e); }
}

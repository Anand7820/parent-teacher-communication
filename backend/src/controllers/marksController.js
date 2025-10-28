import { pool } from '../config/db.js';

export async function getMarks(req, res, next) {
  const { studentId } = req.params;
  try {
    const [rows] = await pool.query(
      'SELECT subject, unit_test_no AS unitTestNo, marks_obtained AS marksObtained, max_marks AS maxMarks, created_at AS createdAt FROM marks WHERE student_id = ? ORDER BY created_at DESC',
      [studentId]
    );
    res.json(rows);
  } catch (e) { next(e); }
}

export async function addMarks(req, res, next) {
  const { studentId } = req.params;
  const { subject, unitTestNo, marksObtained, maxMarks } = req.body;
  if (!subject || unitTestNo == null || marksObtained == null || maxMarks == null) {
    return res.status(400).json({ message: 'subject, unitTestNo, marksObtained, maxMarks required' });
  }
  try {
    await pool.query(
      'INSERT INTO marks (student_id, subject, unit_test_no, marks_obtained, max_marks) VALUES (?, ?, ?, ?, ?)',
      [studentId, subject, unitTestNo, marksObtained, maxMarks]
    );
    res.json({ message: 'Marks saved' });
  } catch (e) { next(e); }
}

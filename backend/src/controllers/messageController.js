import { pool } from '../config/db.js';
import { sendSMS } from '../config/sms.js';

export async function sendMessage(req, res, next) {
  const { message, isBulk, toStudentId } = req.body;
  if (!message) return res.status(400).json({ message: 'message required' });
  try {
    if (isBulk) {
      await pool.query(
        'INSERT INTO messages (from_user_id, to_student_id, message, is_bulk) VALUES (?, NULL, ?, 1)',
        [req.user.id, message]
      );
      // Fetch all parent phone numbers
      const [phones] = await pool.query(
        'SELECT u.phone FROM users u WHERE u.role = "PARENT" AND u.phone IS NOT NULL'
      );
      const phoneNumbers = phones.map((r) => r.phone);
      await sendSMS(phoneNumbers, message);
      return res.json({ message: 'Bulk message sent' });
    } else {
      if (!toStudentId) return res.status(400).json({ message: 'toStudentId required for individual message' });
      await pool.query(
        'INSERT INTO messages (from_user_id, to_student_id, message, is_bulk) VALUES (?, ?, ?, 0)',
        [req.user.id, toStudentId, message]
      );
      const [rows] = await pool.query(
        'SELECT u.phone FROM students s JOIN users u ON s.parent_user_id = u.id WHERE s.id = ?',
        [toStudentId]
      );
      const phone = rows[0]?.phone;
      if (phone) await sendSMS([phone], message);
      return res.json({ message: 'Message sent' });
    }
  } catch (e) { next(e); }
}

export async function getMessagesForStudent(req, res, next) {
  const { studentId } = req.params;
  try {
    const [rows] = await pool.query(
      'SELECT id, message, is_bulk AS isBulk, created_at AS createdAt FROM messages WHERE is_bulk = 1 OR to_student_id = ? ORDER BY created_at DESC',
      [studentId]
    );
    res.json(rows);
  } catch (e) { next(e); }
}

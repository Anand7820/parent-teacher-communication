import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { pool } from '../src/config/db.js';
import fs from 'fs';
import path from 'path';
import url from 'url';

dotenv.config();

async function ensureSchema() {
  const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
  const schemaPath = path.join(__dirname, '..', 'db', 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  for (const stmt of schema.split(';')) {
    const sql = stmt.trim();
    if (sql) {
      // Add back semicolon implicitly
      await pool.query(sql);
    }
  }
}

async function seedData() {
  // Create sample teacher and parent if not exists
  const teacherEmail = 'teacher@example.com';
  const parentEmail = 'parent@example.com';
  const teacherPass = await bcrypt.hash('password123', 10);
  const parentPass = await bcrypt.hash('password123', 10);

  const [tRows] = await pool.query('SELECT id FROM users WHERE email = ?', [teacherEmail]);
  let teacherId = tRows[0]?.id;
  if (!teacherId) {
    const [res] = await pool.query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      ['Class Teacher', teacherEmail, '+911234567890', teacherPass, 'TEACHER']
    );
    teacherId = res.insertId;
  }

  const [pRows] = await pool.query('SELECT id FROM users WHERE email = ?', [parentEmail]);
  let parentId = pRows[0]?.id;
  if (!parentId) {
    const [res] = await pool.query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      ['Parent One', parentEmail, '+919876543210', parentPass, 'PARENT']
    );
    parentId = res.insertId;
  }

  // Create a sample student linked to parent
  const [sRows] = await pool.query('SELECT id FROM students WHERE parent_user_id = ?', [parentId]);
  let studentId = sRows[0]?.id;
  if (!studentId) {
    const [res] = await pool.query(
      'INSERT INTO students (name, class, roll_no, parent_user_id) VALUES (?, ?, ?, ?)',
      ['Student One', 'Grade 7', 23, parentId]
    );
    studentId = res.insertId;
  }

  console.log('Seed complete:', { teacherId, parentId, studentId });
}

(async () => {
  try {
    await ensureSchema();
    await seedData();
    process.exit(0);
  } catch (e) {
    console.error('Seed error:', e);
    process.exit(1);
  }
})();

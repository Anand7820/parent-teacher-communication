# Parent–Teacher Communication Web App

This project contains a full-stack implementation with a React + Tailwind CSS frontend and a Node.js + Express backend using MySQL, JWT authentication, and optional SMS integration (Fast2SMS or Twilio).

## Project Structure

- backend/ — Express REST API, JWT auth, MySQL, SMS
- frontend/ — React + Vite + Tailwind

APIs (all prefixed with /api):
- POST /login
- GET /attendance/:studentId
- POST /attendance/:studentId (Teacher only)
- GET /marks/:studentId
- POST /marks/:studentId (Teacher only)
- GET /notices
- POST /notices (Teacher only)
- POST /messages/send (Teacher only; bulk or individual)
- GET /messages/student/:studentId (Parent view)

## Prerequisites
- Node.js 18+
- MySQL 8+ running locally and a database you can create (default name: ptc_app)

## Backend Setup

1) Copy the example env and configure:

- PowerShell

  cp backend/.env.example backend/.env

Fill backend/.env with your DB credentials:

- DB_HOST, DB_USER, DB_PASSWORD, DB_NAME
- JWT_SECRET (change to a strong value)
- SMS_PROVIDER=fast2sms or twilio
- For Fast2SMS: FAST2SMS_API_KEY
- For Twilio: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER

2) Install dependencies and seed the database:

- PowerShell

  cd backend
  npm install
  # Ensure MySQL has a DB named as in DB_NAME (default ptc_app); create it if needed:
  # CREATE DATABASE ptc_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  npm run seed
  npm run dev

Backend runs on http://localhost:5000

Seeded accounts:
- Teacher: teacher@example.com / password123
- Parent: parent@example.com / password123

## Frontend Setup

1) Copy the example env (optional):

- PowerShell

  cp frontend/.env.example frontend/.env

2) Install and run:

- PowerShell

  cd frontend
  npm install
  npm run dev

Frontend runs on http://localhost:5173 (proxies /api to backend during dev).

## Usage

1) Login
- Teacher: navigate to /login and sign in with teacher@example.com / password123
- Parent: navigate to /login and sign in with parent@example.com / password123

2) Teacher Dashboard
- Mark attendance for a student by ID and date
- Add unit test marks per subject
- Create notices (visible to all parents)
- Send messages: bulk (all parents via SMS) or individual (one student’s parent via SMS)

3) Parent Dashboard
- Filter attendance by date range
- View unit test marks per subject
- View notices
- View messages (both bulk and personal)

## Notes
- SMS: If SMS credentials are not configured, the backend logs a warning and skips sending but keeps app logic working.
- Security: JWT auth is applied on all routes except /login. Parents are restricted to their own child’s data.
- DB schema is in backend/db/schema.sql and is executed by the seed script.

## Production Tips
- Serve the frontend build via a static hosting or reverse proxy (e.g., Nginx) in front of the backend.
- Use HTTPS and secure JWT secrets.
- Configure CORS policies more strictly as needed.

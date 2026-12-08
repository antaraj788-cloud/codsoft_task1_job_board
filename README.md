# CodSoft Job Board — Level 2 Task 1

A responsive full-stack job board built with React, Node.js, Express and PostgreSQL.

## Features
- Candidate and Employer registration/login (JWT + bcrypt)
- Browse, search and filter jobs
- Job detail view
- Employer dashboard: create and manage own job posts
- Candidate dashboard: apply, upload PDF/DOC/DOCX resume, view applications
- Email notification support when SMTP settings are configured
- Responsive UI

## Requirements
- Node.js 18+
- PostgreSQL 14+
- npm

## 1. Database
Create a PostgreSQL database:
```sql
CREATE DATABASE codsoft_job_board;
```
The backend creates the required tables automatically on startup.

## 2. Backend setup
```bash
cd backend
npm install
```
Copy `.env.example` to `.env`, then update `DATABASE_URL` and `JWT_SECRET`.

Example PostgreSQL URL:
`postgresql://postgres:YOUR_PASSWORD@localhost:5432/codsoft_job_board`

Start backend:
```bash
npm run dev
```
Backend runs at http://localhost:5000

## 3. Frontend setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally http://localhost:5173).

## 4. Try the app
- Register one account with role **Candidate**
- Register another account with role **Employer**
- Login as Employer and post a job
- Login as Candidate, search for the job and apply with a resume
- Check the Candidate dashboard to see the application

## Email notifications (optional)
Add SMTP details to `backend/.env`. Without SMTP configuration, the application still works; email sending is skipped and logged.

## Notes
- Resume files are stored locally in `backend/uploads`.
- For production deployment, use a managed PostgreSQL database, HTTPS, secure secrets, cloud file storage and a transactional email provider.
- Do not commit `.env`, uploaded resumes or real user data to GitHub.

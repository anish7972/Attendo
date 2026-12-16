admin1
Admin@123



# Attendo

**Smart Attendance Management System** — *Every Presence Matters.*

Attendo is a role-based full-stack web application built with React, Node.js, Express, and MySQL to streamline academic attendance tracking, reporting, and administration for Administrators, Teachers, and Students.

## Objectives

- Digitize daily classroom attendance marking and editing.
- Prevent duplicate attendance records per student, subject, and date.
- Provide instant attendance percentage calculations and low-attendance alerts (< 75%).
- Enforce strict role-based access control across Admin, Teacher, and Student portals.

## Features

- **Unified Role-Based Login**: Tabbed `Student Login` and `Teacher Login` on a single page with role validation, Show/Hide Password toggle, and preserved `Admin Login`.
- **Admin Portal**: Manage courses, classes, subjects, teachers, students, teacher-subject assignments, student-class/subject enrollments, and printable/CSV reports.
- **Teacher Portal**: View assigned classes/subjects, mark or edit attendance by date, inspect attendance history, and generate class/subject reports.
- **Student Portal**: View overall attendance percentage, low-attendance warnings, subject-wise breakdown, and profile details.

## Technology Stack

- **Frontend**: React 19, React Router, Axios, Lucide React, React Toastify, CSS3 (`react-scripts`)
- **Backend**: Node.js, Express 5, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `mysql2`
- **Database**: MySQL

## System Architecture

```text
React SPA (Pages -> Layouts -> Services -> Axios)
        │  REST / JSON + Bearer JWT
        ▼
Express API (Routes -> Auth/Validation Middleware -> Controllers -> Services -> Models)
        │  Parameterized Queries (mysql2 Pool)
        ▼
MySQL Database (smart_attendance)
```

See [System Architecture](docs/SYSTEM_ARCHITECTURE.md), [API Documentation](docs/API_DOCUMENTATION.md), and [Database Design](docs/DATABASE_DESIGN.md) for full details.

## Folder Structure

```text
Attendo/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/{common,dashboard}/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/{auth,admin,teacher,student,errors}/
│       ├── routes/
│       ├── services/
│       ├── styles/
│       └── utils/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   └── tests/
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── migrations/
└── docs/
```

## Installation & Setup

### 1. Database Configuration

Run the schema script (for a fresh setup) against MySQL:

```bash
mysql -u root -p < database/schema.sql
# Optional sample data for fresh local environments:
mysql -u root -p < database/seed.sql
```

### 2. Environment Variables

Create `.env` files from the provided examples:

- `backend/.env` (from `backend/.env.example`):
  ```env
  PORT=5001
  DB_HOST=localhost
  DB_USER=root
  DB_PASSWORD=your_mysql_password_here
  DB_NAME=smart_attendance
  JWT_SECRET=your_jwt_secret_here
  JWT_EXPIRES_IN=1d
  CORS_ORIGIN=http://localhost:3000
  ```
- `frontend/.env` (from `frontend/.env.example`):
  ```env
  REACT_APP_API_URL=http://localhost:5001/api
  ```

### 3. Install Dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Commands to Run the Project

### Backend
```bash
cd backend
npm run dev     # Development with nodemon
npm start       # Production start
npm test        # Run backend unit tests
```

### Frontend
```bash
cd frontend
npm start       # Development server on http://localhost:3000
npm test        # Run React unit tests
npm run build   # Production build
```

## API Overview

Base URL: `http://localhost:5001/api`

- `GET /health` — Server health check
- `POST /auth/login` — Authenticate and issue JWT
- `GET /auth/profile` — Fetch authenticated user profile
- `GET/POST/PUT/DELETE /admin/*` — Admin academic & user management
- `GET/POST/PUT /attendance/*` — Teacher attendance marking, editing, history & reports
- `GET /dashboard` & `GET /reports/*` — Role-scoped dashboard stats and analytics

Full endpoint specifications are available in [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).

## Future Scope

- Automated email/SMS alerts for students below 75% attendance.
- Timetable integration and QR/biometric attendance capture.
- Multi-campus / multi-department tenant support.

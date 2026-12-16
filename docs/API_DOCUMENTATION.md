# Attendo API Documentation

Base URL: `/api`

All protected endpoints require header: `Authorization: Bearer <token>`.

## Health

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Returns server status and timestamp |

## Authentication

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a user (`username`, `password`, `role`) |
| `POST` | `/auth/login` | Public | Authenticate user and return `{ token, user }` |
| `GET` | `/auth/profile` | Authenticated | Return current user profile (enriched for students) |

## Admin Management (`/admin/*`, Role: `admin`)

| Resource | Endpoints |
| :--- | :--- |
| Courses | `GET /admin/courses`, `POST /admin/courses`, `PUT /admin/courses/:id`, `DELETE /admin/courses/:id` |
| Classes | `GET /admin/classes`, `POST /admin/classes`, `DELETE /admin/classes/:id` |
| Subjects | `GET /admin/subjects`, `POST /admin/subjects`, `DELETE /admin/subjects/:id` |
| Students | `GET /admin/students`, `POST /admin/students`, `DELETE /admin/students/:id` |
| Teachers | `GET /admin/teachers`, `POST /admin/teachers`, `DELETE /admin/teachers/:id` |
| Teacher Assignments | `GET /admin/assign-teacher`, `POST /admin/assign-teacher`, `DELETE /admin/assign-teacher/:id` |
| Student Enrollments | `GET /admin/assign-student`, `POST /admin/assign-student`, `DELETE /admin/assign-student/:student_id/:class_id` |

## Attendance (`/attendance/*`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/attendance/teacher/assignments` | `teacher` | Assigned classes and subjects for logged-in teacher |
| `GET` | `/attendance/class/:class_id/students` | `teacher`, `admin` | Enrolled students (optional `?subject_id=`) |
| `POST` | `/attendance/mark` | `teacher` | Bulk mark attendance (blocks duplicates per class/subject/date) |
| `PUT` | `/attendance/update` | `teacher`, `admin` | Update existing attendance records |
| `GET` | `/attendance/history` | `teacher`, `admin` | Query by `class_id`, `subject_id`, `date` |
| `GET` | `/attendance/report/student/:student_id` | `admin`, `teacher`, `student` (self only) | Overall & per-subject student summary |
| `GET` | `/attendance/report/subject/:subject_id/class/:class_id` | `admin`, `teacher` | Class-wide subject attendance report |

## Dashboard & Reports

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard` | Authenticated | Role-specific summary stats |
| `GET` | `/reports/student` | `admin`, `teacher` | Student-wise aggregated attendance |
| `GET` | `/reports/subject` | `admin`, `teacher` | Subject-wise aggregated attendance |
| `GET` | `/reports/class` | `admin`, `teacher` | Class-wise aggregated attendance |
| `GET` | `/reports/date` | `admin`, `teacher` | Date-wise aggregated attendance |
| `GET` | `/reports/monthly` | `admin`, `teacher` | Monthly aggregated attendance |
| `GET` | `/reports/low-attendance` | `admin`, `teacher` | Students below `threshold` (default `75`) |

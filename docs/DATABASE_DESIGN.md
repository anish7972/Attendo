# Attendo Database Design

Database: `smart_attendance` (MySQL)

## Core Tables

1. **`users`**: Stores authentication credentials (`id`, `username` UNIQUE, `password_hash`, `role` ENUM `admin|teacher|student`).
2. **`courses`**: Academic programs (`id`, `course_code` UNIQUE, `course_name`, `description`).
3. **`subjects`**: Course subjects per semester (`id`, `subject_code` UNIQUE, `subject_name`, `course_id` FK, `semester`).
4. **`classes`**: Cohort sections (`id`, `course_id` FK, `semester`, `batch_year`, `section`, UNIQUE `(course_id, semester, batch_year, section)`).
5. **`students`**: Student profiles linked 1:1 to `users` (`user_id` UNIQUE FK, `roll_number` UNIQUE, `email` UNIQUE).
6. **`teachers`**: Teacher profiles linked 1:1 to `users` (`user_id` UNIQUE FK, `employee_id` UNIQUE, `email` UNIQUE).
7. **`teacher_subjects`**: Maps teachers to subjects and classes (`UNIQUE (teacher_id, subject_id, class_id)`).
8. **`student_classes`**: Maps students to classes (`PRIMARY KEY (student_id, class_id)`).
9. **`student_subjects`**: Maps students to enrolled subjects within a class (`PRIMARY KEY (student_id, class_id, subject_id)`).
10. **`attendance`**: Daily attendance records (`student_id`, `subject_id`, `class_id`, `teacher_id`, `attendance_date`, `status` ENUM `present|absent|late`, `remarks`).

## Integrity & Performance

- **Duplicate Prevention**: `UNIQUE (student_id, subject_id, attendance_date)` on `attendance`.
- **Cascading Deletes**: Deleting a user cascades to `students`/`teachers`, and deleting academic entities cascades cleanly.
- **Indexes**: `idx_attendance_date`, `idx_attendance_student`, `idx_attendance_subject_class`, `idx_student_classes_class`, `idx_teacher_subjects_teacher`.

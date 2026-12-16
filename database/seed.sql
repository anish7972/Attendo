-- Attendo - Smart Attendance Management System
-- Sample Seed Data (For fresh local development setups only)

USE smart_attendance;

INSERT INTO users (username, password_hash, role) VALUES
('admin1', 'hashed_pw_admin', 'admin'),
('teacher1', 'hashed_pw_teacher', 'teacher'),
('teacher2', 'hashed_pw_teacher', 'teacher'),
('student1', 'hashed_pw_student', 'student'),
('student2', 'hashed_pw_student', 'student');

INSERT INTO courses (course_code, course_name, description) VALUES
('MCA', 'Master of Computer Applications', 'Postgraduate degree in computer applications');

INSERT INTO classes (course_id, semester, batch_year, section) VALUES
(1, 1, 2026, 'A'),
(1, 1, 2026, 'B');

INSERT INTO subjects (subject_code, subject_name, course_id, semester) VALUES
('MCA101', 'Programming in C', 1, 1),
('MCA102', 'Database Management Systems', 1, 1),
('MCA103', 'Data Structures', 1, 1);

INSERT INTO teachers (user_id, employee_id, first_name, last_name, email) VALUES
(2, 'EMP001', 'John', 'Doe', 'john.doe@college.edu'),
(3, 'EMP002', 'Jane', 'Smith', 'jane.smith@college.edu');

INSERT INTO students (user_id, roll_number, first_name, last_name, email) VALUES
(4, 'MCA26001', 'Alice', 'Johnson', 'alice.j@college.edu'),
(5, 'MCA26002', 'Bob', 'Williams', 'bob.w@college.edu');

INSERT INTO student_classes (student_id, class_id) VALUES
(1, 1),
(2, 1);

INSERT INTO student_subjects (student_id, class_id, subject_id) VALUES
(1, 1, 1),
(1, 1, 2),
(1, 1, 3),
(2, 1, 1),
(2, 1, 2),
(2, 1, 3);

INSERT INTO teacher_subjects (teacher_id, subject_id, class_id) VALUES
(1, 1, 1),
(1, 3, 1),
(2, 2, 1);

INSERT INTO attendance (student_id, subject_id, class_id, teacher_id, attendance_date, status) VALUES
(1, 1, 1, 1, '2026-08-25', 'present'),
(2, 1, 1, 1, '2026-08-25', 'absent'),
(1, 2, 1, 2, '2026-08-25', 'present'),
(2, 2, 1, 2, '2026-08-25', 'present');

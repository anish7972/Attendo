const { pool } = require('../config/database');

const findTeacherAssignments = async (teacherId) => {
    const [rows] = await pool.execute(
        `
        SELECT ts.class_id, ts.subject_id,
               c.batch_year, c.semester, c.section,
               s.subject_name, s.subject_code,
               co.course_name
        FROM teacher_subjects ts
        JOIN classes c ON ts.class_id = c.id
        JOIN subjects s ON ts.subject_id = s.id
        JOIN courses co ON c.course_id = co.id
        WHERE ts.teacher_id = ?
        `,
        [teacherId]
    );
    return rows;
};

const findStudentsByClassAndSubject = async (classId, subjectId) => {
    if (subjectId) {
        const [subjectStudents] = await pool.execute(
            `
            SELECT s.id as student_id, s.roll_number, s.first_name, s.last_name
            FROM student_subjects ss
            JOIN students s ON ss.student_id = s.id
            WHERE ss.class_id = ? AND ss.subject_id = ?
            ORDER BY s.roll_number ASC
            `,
            [classId, subjectId]
        );
        if (subjectStudents.length > 0) {
            return subjectStudents;
        }
    }

    const [classStudents] = await pool.execute(
        `
        SELECT s.id as student_id, s.roll_number, s.first_name, s.last_name
        FROM student_classes sc
        JOIN students s ON sc.student_id = s.id
        WHERE sc.class_id = ?
        ORDER BY s.roll_number ASC
        `,
        [classId]
    );
    return classStudents;
};

const hasMarkedAttendance = async (classId, subjectId, attendanceDate, connection = pool) => {
    const [rows] = await connection.execute(
        'SELECT id FROM attendance WHERE class_id = ? AND subject_id = ? AND attendance_date = ? LIMIT 1',
        [classId, subjectId, attendanceDate]
    );
    return rows.length > 0;
};

const bulkInsertAttendance = async (values, connection = pool) => {
    await connection.query(
        'INSERT INTO attendance (student_id, subject_id, class_id, teacher_id, attendance_date, status, remarks) VALUES ?',
        [values]
    );
};

const bulkUpdateAttendance = async ({ class_id, subject_id, attendance_date, records }) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        for (const record of records) {
            await connection.execute(
                'UPDATE attendance SET status = ?, remarks = ? WHERE student_id = ? AND subject_id = ? AND attendance_date = ? AND class_id = ?',
                [record.status, record.remarks || null, record.student_id, subject_id, attendance_date, class_id]
            );
        }
        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const findHistory = async ({ class_id, subject_id, date }) => {
    const [rows] = await pool.execute(
        `
        SELECT a.id, a.status, a.remarks, s.roll_number, s.first_name, s.last_name, s.id as student_id
        FROM attendance a
        JOIN students s ON a.student_id = s.id
        WHERE a.class_id = ? AND a.subject_id = ? AND a.attendance_date = ?
        `,
        [class_id, subject_id, date]
    );
    return rows;
};

const findStudentSubjectStats = async (studentId) => {
    const [rows] = await pool.execute(
        `
        SELECT
            s.subject_name,
            s.subject_code,
            COUNT(a.id) as total_classes,
            SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_classes,
            SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_classes,
            ROUND((SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) / COUNT(a.id)) * 100, 2) as percentage
        FROM attendance a
        JOIN subjects s ON a.subject_id = s.id
        WHERE a.student_id = ?
        GROUP BY a.subject_id
        `,
        [studentId]
    );
    return rows;
};

const findSubjectClassReport = async (subjectId, classId) => {
    const [rows] = await pool.execute(
        `
        SELECT
            st.id as student_id,
            st.roll_number,
            st.first_name,
            st.last_name,
            COUNT(a.id) as total_classes,
            SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_classes,
            SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_classes,
            ROUND((SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) / COUNT(a.id)) * 100, 2) as percentage
        FROM student_classes sc
        JOIN students st ON sc.student_id = st.id
        LEFT JOIN attendance a ON st.id = a.student_id AND a.subject_id = ? AND a.class_id = ?
        WHERE sc.class_id = ?
        GROUP BY st.id
        ORDER BY st.roll_number ASC
        `,
        [subjectId, classId, classId]
    );
    return rows;
};

module.exports = {
    findTeacherAssignments,
    findStudentsByClassAndSubject,
    hasMarkedAttendance,
    bulkInsertAttendance,
    bulkUpdateAttendance,
    findHistory,
    findStudentSubjectStats,
    findSubjectClassReport
};

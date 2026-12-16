const { pool } = require('../config/database');

const findTeacherAssignment = async ({ teacher_id, subject_id, class_id }, excludeId = null) => {
    const query = excludeId
        ? 'SELECT id FROM teacher_subjects WHERE teacher_id = ? AND subject_id = ? AND class_id = ? AND id != ?'
        : 'SELECT id FROM teacher_subjects WHERE teacher_id = ? AND subject_id = ? AND class_id = ?';
    const params = excludeId ? [teacher_id, subject_id, class_id, excludeId] : [teacher_id, subject_id, class_id];
    const [rows] = await pool.execute(query, params);
    return rows[0] || null;
};

const createTeacherAssignment = async ({ teacher_id, subject_id, class_id }) => {
    const [result] = await pool.execute(
        'INSERT INTO teacher_subjects (teacher_id, subject_id, class_id) VALUES (?, ?, ?)',
        [teacher_id, subject_id, class_id]
    );
    return result.insertId;
};

const updateTeacherAssignment = async (id, { teacher_id, subject_id, class_id }) => {
    const [result] = await pool.execute(
        'UPDATE teacher_subjects SET teacher_id = ?, subject_id = ?, class_id = ? WHERE id = ?',
        [teacher_id, subject_id, class_id, id]
    );
    return result.affectedRows;
};

const findAllTeacherAssignments = async () => {
    const [rows] = await pool.execute(`
        SELECT ts.id, ts.teacher_id, ts.subject_id, ts.class_id,
               t.first_name, t.last_name, t.employee_id,
               s.subject_name, s.subject_code,
               c.semester, c.section, c.batch_year,
               co.course_name
        FROM teacher_subjects ts
        JOIN teachers t ON ts.teacher_id = t.id
        JOIN subjects s ON ts.subject_id = s.id
        JOIN classes c ON ts.class_id = c.id
        JOIN courses co ON c.course_id = co.id
        ORDER BY ts.id DESC
    `);
    return rows;
};

const deleteTeacherAssignment = async (id) => {
    const [result] = await pool.execute('DELETE FROM teacher_subjects WHERE id = ?', [id]);
    return result.affectedRows;
};

const enrollStudentInClassAndSubjects = async ({ student_id, class_id, subject_ids }) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const [existing] = await connection.execute(
            'SELECT student_id FROM student_classes WHERE student_id = ? AND class_id = ?',
            [student_id, class_id]
        );
        if (existing.length === 0) {
            await connection.execute(
                'INSERT INTO student_classes (student_id, class_id) VALUES (?, ?)',
                [student_id, class_id]
            );
        }

        for (const subjectId of subject_ids) {
            const [existingSubject] = await connection.execute(
                'SELECT student_id FROM student_subjects WHERE student_id = ? AND class_id = ? AND subject_id = ?',
                [student_id, class_id, subjectId]
            );
            if (existingSubject.length === 0) {
                await connection.execute(
                    'INSERT INTO student_subjects (student_id, class_id, subject_id) VALUES (?, ?, ?)',
                    [student_id, class_id, subjectId]
                );
            }
        }

        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const findAllStudentAssignments = async () => {
    const [rows] = await pool.execute(`
        SELECT sc.student_id, sc.class_id,
               s.first_name, s.last_name, s.roll_number,
               c.semester, c.section, c.batch_year,
               co.course_name,
               GROUP_CONCAT(sub.subject_name SEPARATOR ', ') as subjects_list,
               GROUP_CONCAT(ss.subject_id SEPARATOR ',') as subject_ids
        FROM student_classes sc
        JOIN students s ON sc.student_id = s.id
        JOIN classes c ON sc.class_id = c.id
        JOIN courses co ON c.course_id = co.id
        LEFT JOIN student_subjects ss ON ss.student_id = sc.student_id AND ss.class_id = sc.class_id
        LEFT JOIN subjects sub ON ss.subject_id = sub.id
        GROUP BY sc.student_id, sc.class_id, s.first_name, s.last_name, s.roll_number, c.semester, c.section, c.batch_year, co.course_name
        ORDER BY sc.enrolled_at DESC
    `);
    return rows;
};

const updateStudentAssignment = async (oldStudentId, oldClassId, { student_id, class_id, subject_ids }) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const [existingEnrollment] = await connection.execute(
            'SELECT student_id FROM student_classes WHERE student_id = ? AND class_id = ?',
            [oldStudentId, oldClassId]
        );
        if (existingEnrollment.length === 0) {
            await connection.rollback();
            return 0;
        }

        await connection.execute(
            'DELETE FROM student_subjects WHERE student_id = ? AND class_id = ?',
            [oldStudentId, oldClassId]
        );

        if (String(oldStudentId) !== String(student_id) || String(oldClassId) !== String(class_id)) {
            await connection.execute(
                'DELETE FROM student_classes WHERE student_id = ? AND class_id = ?',
                [oldStudentId, oldClassId]
            );
            const [targetExists] = await connection.execute(
                'SELECT student_id FROM student_classes WHERE student_id = ? AND class_id = ?',
                [student_id, class_id]
            );
            if (targetExists.length === 0) {
                await connection.execute(
                    'INSERT INTO student_classes (student_id, class_id) VALUES (?, ?)',
                    [student_id, class_id]
                );
            }
            await connection.execute(
                'DELETE FROM student_subjects WHERE student_id = ? AND class_id = ?',
                [student_id, class_id]
            );
        }

        for (const subjectId of subject_ids) {
            await connection.execute(
                'INSERT INTO student_subjects (student_id, class_id, subject_id) VALUES (?, ?, ?)',
                [student_id, class_id, subjectId]
            );
        }

        await connection.commit();
        return 1;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const deleteStudentAssignment = async (studentId, classId) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        await connection.execute(
            'DELETE FROM student_subjects WHERE student_id = ? AND class_id = ?',
            [studentId, classId]
        );
        const [result] = await connection.execute(
            'DELETE FROM student_classes WHERE student_id = ? AND class_id = ?',
            [studentId, classId]
        );
        await connection.commit();
        return result.affectedRows;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

module.exports = {
    findTeacherAssignment,
    createTeacherAssignment,
    updateTeacherAssignment,
    findAllTeacherAssignments,
    deleteTeacherAssignment,
    enrollStudentInClassAndSubjects,
    findAllStudentAssignments,
    updateStudentAssignment,
    deleteStudentAssignment
};

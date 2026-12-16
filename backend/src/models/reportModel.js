const { pool } = require('../config/database');

const buildFilters = (query, prefix = 'a') => {
    const conditions = [];
    const params = [];

    if (query.class_id) {
        conditions.push(`${prefix}.class_id = ?`);
        params.push(query.class_id);
    }
    if (query.subject_id) {
        conditions.push(`${prefix}.subject_id = ?`);
        params.push(query.subject_id);
    }
    if (query.student_id) {
        conditions.push(`${prefix}.student_id = ?`);
        params.push(query.student_id);
    }
    if (query.start_date) {
        conditions.push(`${prefix}.attendance_date >= ?`);
        params.push(query.start_date);
    }
    if (query.end_date) {
        conditions.push(`${prefix}.attendance_date <= ?`);
        params.push(query.end_date);
    }

    return {
        whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
        params
    };
};

const AGGREGATION_FIELDS = `
    COUNT(a.id) as total_classes,
    SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
    SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
    ROUND((SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) / COUNT(a.id)) * 100, 2) as attendance_percentage
`;

const getAdminDashboardMetrics = async () => {
    const [[{ total_students }]] = await pool.execute('SELECT COUNT(*) as total_students FROM students');
    const [[{ total_teachers }]] = await pool.execute('SELECT COUNT(*) as total_teachers FROM teachers');
    const [[{ total_classes }]] = await pool.execute('SELECT COUNT(*) as total_classes FROM classes');
    const [[{ total_courses }]] = await pool.execute('SELECT COUNT(*) as total_courses FROM courses');
    const [[todayStats]] = await pool.execute(`
        SELECT
            COUNT(id) as total_marked,
            SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as total_present
        FROM attendance
        WHERE attendance_date = CURDATE()
    `);

    return {
        total_students,
        total_teachers,
        total_classes,
        total_courses,
        todayStats
    };
};

const getTeacherDashboardMetrics = async (teacherId) => {
    const [[{ assigned_classes }]] = await pool.execute(
        'SELECT COUNT(DISTINCT class_id) as assigned_classes FROM teacher_subjects WHERE teacher_id = ?',
        [teacherId]
    );
    const [[{ assigned_subjects }]] = await pool.execute(
        'SELECT COUNT(DISTINCT subject_id) as assigned_subjects FROM teacher_subjects WHERE teacher_id = ?',
        [teacherId]
    );
    const [recent_activities] = await pool.execute(
        `
        SELECT a.attendance_date, c.section, s.subject_name, COUNT(a.id) as total_students_marked
        FROM attendance a
        JOIN classes c ON a.class_id = c.id
        JOIN subjects s ON a.subject_id = s.id
        WHERE a.teacher_id = ?
        GROUP BY a.attendance_date, a.class_id, a.subject_id
        ORDER BY a.attendance_date DESC
        LIMIT 5
        `,
        [teacherId]
    );

    return {
        assigned_classes,
        assigned_subjects,
        recent_activities
    };
};

const getStudentOverallStats = async (studentId) => {
    const [[stats]] = await pool.execute(
        `
        SELECT
            COUNT(id) as total_classes_held,
            SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as total_classes_attended
        FROM attendance
        WHERE student_id = ?
        `,
        [studentId]
    );
    return stats;
};

const getStudentWiseReport = async (queryFilters) => {
    const { whereClause, params } = buildFilters(queryFilters);
    const [rows] = await pool.execute(
        `
        SELECT
            st.id as student_id, st.roll_number, st.first_name, st.last_name,
            ${AGGREGATION_FIELDS}
        FROM attendance a
        JOIN students st ON a.student_id = st.id
        ${whereClause}
        GROUP BY a.student_id
        ORDER BY st.roll_number ASC
        `,
        params
    );
    return rows;
};

const getSubjectWiseReport = async (queryFilters) => {
    const { whereClause, params } = buildFilters(queryFilters);
    const [rows] = await pool.execute(
        `
        SELECT
            s.id as subject_id, s.subject_code, s.subject_name,
            ${AGGREGATION_FIELDS}
        FROM attendance a
        JOIN subjects s ON a.subject_id = s.id
        ${whereClause}
        GROUP BY a.subject_id
        ORDER BY s.subject_code ASC
        `,
        params
    );
    return rows;
};

const getClassWiseReport = async (queryFilters) => {
    const { whereClause, params } = buildFilters(queryFilters);
    const [rows] = await pool.execute(
        `
        SELECT
            c.id as class_id, c.semester, c.batch_year, c.section, co.course_name,
            ${AGGREGATION_FIELDS}
        FROM attendance a
        JOIN classes c ON a.class_id = c.id
        JOIN courses co ON c.course_id = co.id
        ${whereClause}
        GROUP BY a.class_id
        ORDER BY c.batch_year DESC, c.semester ASC
        `,
        params
    );
    return rows;
};

const getDateWiseReport = async (queryFilters) => {
    const { whereClause, params } = buildFilters(queryFilters);
    const [rows] = await pool.execute(
        `
        SELECT
            DATE_FORMAT(a.attendance_date, '%Y-%m-%d') as attendance_date,
            ${AGGREGATION_FIELDS}
        FROM attendance a
        ${whereClause}
        GROUP BY a.attendance_date
        ORDER BY a.attendance_date DESC
        `,
        params
    );
    return rows;
};

const getMonthlyReport = async (queryFilters) => {
    const { whereClause, params } = buildFilters(queryFilters);
    const [rows] = await pool.execute(
        `
        SELECT
            DATE_FORMAT(a.attendance_date, '%Y-%m') as month,
            ${AGGREGATION_FIELDS}
        FROM attendance a
        ${whereClause}
        GROUP BY month
        ORDER BY month DESC
        `,
        params
    );
    return rows;
};

const getLowAttendanceReport = async (queryFilters, threshold) => {
    const { whereClause, params } = buildFilters(queryFilters);
    const [rows] = await pool.execute(
        `
        SELECT
            st.id as student_id, st.roll_number, st.first_name, st.last_name,
            ${AGGREGATION_FIELDS}
        FROM attendance a
        JOIN students st ON a.student_id = st.id
        ${whereClause}
        GROUP BY a.student_id
        HAVING attendance_percentage < ?
        ORDER BY attendance_percentage ASC
        `,
        [...params, threshold]
    );
    return rows;
};

module.exports = {
    getAdminDashboardMetrics,
    getTeacherDashboardMetrics,
    getStudentOverallStats,
    getStudentWiseReport,
    getSubjectWiseReport,
    getClassWiseReport,
    getDateWiseReport,
    getMonthlyReport,
    getLowAttendanceReport
};

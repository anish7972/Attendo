const VALID_STATUSES = ['present', 'absent', 'late'];

const validateMarkAttendance = (req) => {
    const { class_id, subject_id, attendance_date, records } = req.body;
    if (!class_id || !subject_id || !attendance_date || !Array.isArray(records) || records.length === 0) {
        return 'Invalid data format';
    }
    for (const record of records) {
        if (!record.student_id || !VALID_STATUSES.includes(record.status)) {
            return 'Each attendance record must include a valid student_id and status';
        }
    }
    return null;
};

const validateUpdateAttendance = (req) => {
    const { class_id, subject_id, attendance_date, records } = req.body;
    if (!class_id || !subject_id || !attendance_date || !Array.isArray(records) || records.length === 0) {
        return 'Missing required fields';
    }
    for (const record of records) {
        if (!record.student_id || !VALID_STATUSES.includes(record.status)) {
            return 'Each attendance record must include a valid student_id and status';
        }
    }
    return null;
};

const validateHistoryQuery = (req) => {
    const { class_id, subject_id, date } = req.query;
    if (!class_id || !subject_id || !date) {
        return 'class_id, subject_id, and date are required query params';
    }
    return null;
};

module.exports = {
    validateMarkAttendance,
    validateUpdateAttendance,
    validateHistoryQuery
};

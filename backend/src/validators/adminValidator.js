const validateCourse = (req) => {
    const { course_code, course_name } = req.body;
    if (!course_code || !course_name) {
        return 'Course code and name are required';
    }
    return null;
};

const validateClass = (req) => {
    const { course_id, semester, batch_year, section } = req.body;
    if (!course_id || !semester || !batch_year || !section) {
        return 'All fields are required';
    }
    return null;
};

const validateSubject = (req) => {
    const { subject_code, subject_name, course_id, semester } = req.body;
    if (!subject_code || !subject_name || !course_id || !semester) {
        return 'All fields required';
    }
    return null;
};

const validateStudent = (req) => {
    const { username, password, roll_number, first_name, last_name } = req.body;
    if (!username || !password || !roll_number || !first_name || !last_name) {
        return 'Missing required fields';
    }
    return null;
};

const validateStudentUpdate = (req) => {
    const { username, roll_number, first_name, last_name } = req.body;
    if (!username || !roll_number || !first_name || !last_name) {
        return 'Missing required fields';
    }
    return null;
};

const validateTeacher = (req) => {
    const { username, password, employee_id, first_name, last_name } = req.body;
    if (!username || !password || !employee_id || !first_name || !last_name) {
        return 'Missing required fields';
    }
    return null;
};

const validateTeacherUpdate = (req) => {
    const { username, employee_id, first_name, last_name } = req.body;
    if (!username || !employee_id || !first_name || !last_name) {
        return 'Missing required fields';
    }
    return null;
};

const validateTeacherAssignment = (req) => {
    const { teacher_id, subject_id, class_id } = req.body;
    if (!teacher_id || !subject_id || !class_id) {
        return 'All fields required';
    }
    return null;
};

const validateStudentAssignment = (req) => {
    const { student_id, class_id, subject_ids } = req.body;
    if (!student_id || !class_id || !Array.isArray(subject_ids) || subject_ids.length === 0) {
        return 'Student, Class, and at least one Subject required';
    }
    return null;
};

module.exports = {
    validateCourse,
    validateClass,
    validateSubject,
    validateStudent,
    validateStudentUpdate,
    validateTeacher,
    validateTeacherUpdate,
    validateTeacherAssignment,
    validateStudentAssignment
};

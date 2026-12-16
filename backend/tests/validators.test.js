const test = require('node:test');
const assert = require('node:assert/strict');

const {
    validateLogin,
    validateRegister,
    validateProfileUpdate,
    validateForgotTeacherPassword,
    validateForgotStudentPassword
} = require('../src/validators/authValidator');
const {
    validateCourse,
    validateStudentAssignment,
    validateStudentUpdate,
    validateTeacherUpdate
} = require('../src/validators/adminValidator');
const { validateMarkAttendance, validateHistoryQuery } = require('../src/validators/attendanceValidator');

test('auth validators reject missing fields and accept username or email payloads', () => {
    assert.ok(validateLogin({ body: { username: '', password: '123' } }));
    assert.equal(validateLogin({ body: { username: 'admin1', password: 'secret' } }), null);
    assert.equal(validateLogin({ body: { email: 'student1@college.edu', password: 'secret' } }), null);

    assert.ok(validateRegister({ body: { username: 'ab', password: '123', role: 'invalid' } }));
    assert.equal(validateRegister({ body: { username: 'rahul', password: 'Password@1', role: 'student' } }), null);

    assert.ok(validateProfileUpdate({ body: { username: 'ab' } }));
    assert.equal(validateProfileUpdate({ body: { username: 'teacher1', new_password: 'Password@1' } }), null);

    assert.ok(validateForgotTeacherPassword({ body: { employee_id: 'EMP1', email: 't@x.com', new_password: '123' } }));
    assert.equal(
        validateForgotTeacherPassword({ body: { employee_id: 'EMP1', email: 't@x.com', new_password: 'Password@1' } }),
        null
    );

    assert.ok(validateForgotStudentPassword({ body: { roll_number: 'MCA1', new_password: '123' } }));
    assert.equal(
        validateForgotStudentPassword({ body: { roll_number: 'MCA1', new_password: 'Password@1' } }),
        null
    );
});

test('admin validators enforce required fields', () => {
    assert.ok(validateCourse({ body: { course_code: 'MCA' } }));
    assert.equal(validateCourse({ body: { course_code: 'MCA', course_name: 'MCA' } }), null);

    assert.ok(validateStudentAssignment({ body: { student_id: 1, class_id: 1, subject_ids: [] } }));
    assert.equal(validateStudentAssignment({ body: { student_id: 1, class_id: 1, subject_ids: [1, 2] } }), null);

    assert.equal(
        validateStudentUpdate({ body: { username: 'rahul', roll_number: 'MCA01', first_name: 'Rahul', last_name: 'K' } }),
        null
    );
    assert.equal(
        validateTeacherUpdate({ body: { username: 't1', employee_id: 'EMP1', first_name: 'Jane', last_name: 'Doe' } }),
        null
    );
});

test('attendance validators validate statuses and query parameters', () => {
    assert.ok(
        validateMarkAttendance({
            body: {
                class_id: 1,
                subject_id: 1,
                attendance_date: '2026-12-15',
                records: [{ student_id: 1, status: 'invalid' }]
            }
        })
    );
    assert.equal(
        validateMarkAttendance({
            body: {
                class_id: 1,
                subject_id: 1,
                attendance_date: '2026-12-15',
                records: [{ student_id: 1, status: 'present' }]
            }
        }),
        null
    );

    assert.ok(validateHistoryQuery({ query: { class_id: 1 } }));
    assert.equal(validateHistoryQuery({ query: { class_id: 1, subject_id: 2, date: '2026-12-15' } }), null);
});

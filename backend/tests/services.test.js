const test = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';
process.env.NODE_ENV = 'test';

const { pool } = require('../src/config/database');
const UserModel = require('../src/models/userModel');
const TeacherModel = require('../src/models/teacherModel');
const StudentModel = require('../src/models/studentModel');
const AttendanceModel = require('../src/models/attendanceModel');
const ReportModel = require('../src/models/reportModel');

const authService = require('../src/services/authService');
const attendanceService = require('../src/services/attendanceService');
const dashboardService = require('../src/services/dashboardService');
const reportService = require('../src/services/reportService');

test('authService authenticates valid user by username or email and rejects wrong password', async (t) => {
    const origFind = UserModel.findByUsernameOrEmail;
    const origVerify = UserModel.verifyPassword;
    t.after(() => {
        UserModel.findByUsernameOrEmail = origFind;
        UserModel.verifyPassword = origVerify;
    });

    UserModel.findByUsernameOrEmail = async (identifier) => {
        if (identifier === 'student1' || identifier === 'student1@college.edu') {
            return {
                id: 10,
                username: 'student1',
                password_hash: 'hashed',
                role: 'student'
            };
        }
        if (identifier === 'teacher1@college.edu') {
            return {
                id: 20,
                username: 'teacher1',
                password_hash: 'hashed',
                role: 'teacher'
            };
        }
        return null;
    };
    UserModel.verifyPassword = async (pw) => pw === 'correct';

    const usernameResult = await authService.authenticateUser({ username: 'student1', password: 'correct' });
    assert.equal(usernameResult.user.role, 'student');
    assert.ok(usernameResult.token);

    const studentEmailResult = await authService.authenticateUser({ username: 'student1@college.edu', password: 'correct' });
    assert.equal(studentEmailResult.user.username, 'student1');
    assert.equal(studentEmailResult.user.role, 'student');

    const teacherEmailResult = await authService.authenticateUser({ email: 'teacher1@college.edu', password: 'correct' });
    assert.equal(teacherEmailResult.user.username, 'teacher1');
    assert.equal(teacherEmailResult.user.role, 'teacher');

    await assert.rejects(
        () => authService.authenticateUser({ username: 'student1@college.edu', password: 'wrong' }),
        { statusCode: 401, message: 'Invalid credentials' }
    );
});

test('attendanceService.markAttendance prevents duplicate marking and rolls back transaction', async (t) => {
    const origGetConn = pool.getConnection;
    const origFindTeacher = TeacherModel.findByUserId;
    const origHasMarked = AttendanceModel.hasMarkedAttendance;
    t.after(() => {
        pool.getConnection = origGetConn;
        TeacherModel.findByUserId = origFindTeacher;
        AttendanceModel.hasMarkedAttendance = origHasMarked;
    });

    let rolledBack = false;
    let released = false;
    pool.getConnection = async () => ({
        beginTransaction: async () => {},
        commit: async () => {},
        rollback: async () => { rolledBack = true; },
        release: () => { released = true; }
    });
    TeacherModel.findByUserId = async () => ({ id: 3 });
    AttendanceModel.hasMarkedAttendance = async () => true;

    await assert.rejects(
        () =>
            attendanceService.markAttendance(99, {
                class_id: 1,
                subject_id: 2,
                attendance_date: '2026-12-15',
                records: [{ student_id: 1, status: 'present' }]
            }),
        { statusCode: 400 }
    );

    assert.equal(rolledBack, true);
    assert.equal(released, true);
});

test('attendanceService.getStudentReport enforces student ownership and computes percentage', async (t) => {
    const origFindStudent = StudentModel.findByUserId;
    const origStats = AttendanceModel.findStudentSubjectStats;
    t.after(() => {
        StudentModel.findByUserId = origFindStudent;
        AttendanceModel.findStudentSubjectStats = origStats;
    });

    StudentModel.findByUserId = async () => ({ id: 7 });
    AttendanceModel.findStudentSubjectStats = async () => [
        { subject_name: 'DBMS', subject_code: 'MCA102', total_classes: 10, present_classes: 8, percentage: 80 },
        { subject_name: 'C', subject_code: 'MCA101', total_classes: 10, present_classes: 7, percentage: 70 }
    ];

    await assert.rejects(
        () => attendanceService.getStudentReport(999, { id: 50, role: 'student' }),
        { statusCode: 403 }
    );

    const report = await attendanceService.getStudentReport(7, { id: 50, role: 'student' });
    assert.equal(report.total_classes_held, 20);
    assert.equal(report.total_classes_attended, 15);
    assert.equal(report.overall_percentage, 75);
});

test('dashboardService and reportService compute expected role metrics', async (t) => {
    const origAdminMetrics = ReportModel.getAdminDashboardMetrics;
    const origLow = ReportModel.getLowAttendanceReport;
    t.after(() => {
        ReportModel.getAdminDashboardMetrics = origAdminMetrics;
        ReportModel.getLowAttendanceReport = origLow;
    });

    ReportModel.getAdminDashboardMetrics = async () => ({
        total_students: 40,
        total_teachers: 8,
        total_classes: 4,
        total_courses: 2,
        todayStats: { total_marked: 20, total_present: 17 }
    });

    const adminStats = await dashboardService.getDashboardStats({ role: 'admin', id: 1 });
    assert.equal(adminStats.today_attendance_percentage, 85);

    let capturedThreshold = null;
    ReportModel.getLowAttendanceReport = async (_q, threshold) => {
        capturedThreshold = threshold;
        return [];
    };
    await reportService.getLowAttendance({});
    assert.equal(capturedThreshold, 75);
});

test('authService enriches teacher profile, updates credentials, and resets forgotten password', async (t) => {
    const origFindById = UserModel.findById;
    const origFindTeacherProfile = UserModel.findTeacherProfileByUserId;
    const origFindReset = UserModel.findTeacherForPasswordReset;
    const origUpdateCreds = UserModel.updateUserCredentials;

    t.after(() => {
        UserModel.findById = origFindById;
        UserModel.findTeacherProfileByUserId = origFindTeacherProfile;
        UserModel.findTeacherForPasswordReset = origFindReset;
        UserModel.updateUserCredentials = origUpdateCreds;
    });

    UserModel.findById = async () => ({
        id: 20,
        username: 'teacher1',
        role: 'teacher',
        created_at: '2026-08-25T10:00:00Z'
    });
    UserModel.findTeacherProfileByUserId = async () => ({
        id: 2,
        employee_id: 'EMP001',
        first_name: 'John',
        last_name: 'Doe',
        email: 'john.doe@college.edu'
    });

    const profile = await authService.getUserProfile(20);
    assert.equal(profile.teacher_details.employee_id, 'EMP001');
    assert.equal(profile.teacher_details.email, 'john.doe@college.edu');

    let updatedPayload = null;
    UserModel.findTeacherForPasswordReset = async ({ employee_id, email }) =>
        employee_id === 'EMP001' && email === 'john.doe@college.edu'
            ? { user_id: 20, username: 'teacher1', teacher_id: 2 }
            : null;
    UserModel.updateUserCredentials = async (userId, payload) => {
        updatedPayload = { userId, ...payload };
    };

    await assert.rejects(
        () =>
            authService.resetTeacherPassword(20, {
                employee_id: 'WRONG',
                email: 'john.doe@college.edu',
                new_password: 'NewPassword@1'
            }),
        { statusCode: 400 }
    );

    const resetRes = await authService.resetTeacherPassword(20, {
        employee_id: 'EMP001',
        email: 'john.doe@college.edu',
        new_password: 'NewPassword@1'
    });
    assert.equal(resetRes.username, 'teacher1');
    assert.equal(updatedPayload.userId, 20);
    assert.equal(updatedPayload.password, 'NewPassword@1');
});

test('authService.resetStudentPassword validates roll number and updates password', async (t) => {
    const origFindStudentReset = UserModel.findStudentForPasswordReset;
    const origUpdateCreds = UserModel.updateUserCredentials;

    t.after(() => {
        UserModel.findStudentForPasswordReset = origFindStudentReset;
        UserModel.updateUserCredentials = origUpdateCreds;
    });

    let updated = null;
    UserModel.findStudentForPasswordReset = async ({ roll_number, userId }) =>
        roll_number === 'MCA26001' && userId === 4
            ? { user_id: 4, username: 'student1', student_id: 1 }
            : null;
    UserModel.updateUserCredentials = async (userId, payload) => {
        updated = { userId, ...payload };
    };

    await assert.rejects(
        () => authService.resetStudentPassword(4, { roll_number: 'WRONG', new_password: 'NewPassword@1' }),
        { statusCode: 400 }
    );

    const res = await authService.resetStudentPassword(4, {
        roll_number: 'MCA26001',
        new_password: 'NewPassword@1'
    });
    assert.equal(res.username, 'student1');
    assert.equal(updated.userId, 4);
    assert.equal(updated.password, 'NewPassword@1');
});

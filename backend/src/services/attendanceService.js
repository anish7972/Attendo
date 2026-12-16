const { pool } = require('../config/database');
const TeacherModel = require('../models/teacherModel');
const StudentModel = require('../models/studentModel');
const AttendanceModel = require('../models/attendanceModel');
const AppError = require('../utils/AppError');

const resolveTeacherId = async (userId) => {
    const teacher = await TeacherModel.findByUserId(userId);
    if (!teacher) {
        throw new AppError('Teacher profile not found', 404);
    }
    return teacher.id;
};

const getTeacherAssignments = async (userId) => {
    const teacherId = await resolveTeacherId(userId);
    return AttendanceModel.findTeacherAssignments(teacherId);
};

const getClassStudents = (classId, subjectId) => {
    return AttendanceModel.findStudentsByClassAndSubject(classId, subjectId);
};

const markAttendance = async (userId, { class_id, subject_id, attendance_date, records }) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const teacherId = await resolveTeacherId(userId);

        const alreadyMarked = await AttendanceModel.hasMarkedAttendance(
            class_id,
            subject_id,
            attendance_date,
            connection
        );
        if (alreadyMarked) {
            throw new AppError(
                'Attendance already marked for this subject on this date. Please use the edit API.',
                400
            );
        }

        const values = records.map((record) => [
            record.student_id,
            subject_id,
            class_id,
            teacherId,
            attendance_date,
            record.status,
            record.remarks || null
        ]);

        await AttendanceModel.bulkInsertAttendance(values, connection);
        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const updateAttendance = (payload) => AttendanceModel.bulkUpdateAttendance(payload);

const getAttendanceHistory = (query) => AttendanceModel.findHistory(query);

const getStudentReport = async (studentId, requestingUser) => {
    if (requestingUser && requestingUser.role === 'student') {
        const studentProfile = await StudentModel.findByUserId(requestingUser.id);
        if (!studentProfile || String(studentProfile.id) !== String(studentId)) {
            throw new AppError('Not authorized to view another student report', 403);
        }
    }

    const subjectWise = await AttendanceModel.findStudentSubjectStats(studentId);
    let overallTotal = 0;
    let overallPresent = 0;

    subjectWise.forEach((row) => {
        overallTotal += parseInt(row.total_classes, 10) || 0;
        overallPresent += parseInt(row.present_classes, 10) || 0;
    });

    const overallPercentage = overallTotal > 0
        ? parseFloat(((overallPresent / overallTotal) * 100).toFixed(2))
        : 0;

    return {
        student_id: studentId,
        overall_percentage: overallPercentage,
        total_classes_held: overallTotal,
        total_classes_attended: overallPresent,
        subject_wise: subjectWise
    };
};

const getSubjectReport = (subjectId, classId) => {
    return AttendanceModel.findSubjectClassReport(subjectId, classId);
};

module.exports = {
    getTeacherAssignments,
    getClassStudents,
    markAttendance,
    updateAttendance,
    getAttendanceHistory,
    getStudentReport,
    getSubjectReport
};

const TeacherModel = require('../models/teacherModel');
const StudentModel = require('../models/studentModel');
const AttendanceModel = require('../models/attendanceModel');
const ReportModel = require('../models/reportModel');
const AppError = require('../utils/AppError');

const getDashboardStats = async ({ role, id: userId }) => {
    if (role === 'admin') {
        const {
            total_students,
            total_teachers,
            total_classes,
            total_courses,
            todayStats
        } = await ReportModel.getAdminDashboardMetrics();

        const todayPercentage = todayStats.total_marked > 0
            ? parseFloat(((todayStats.total_present / todayStats.total_marked) * 100).toFixed(2))
            : 0;

        return {
            total_students,
            total_teachers,
            total_classes,
            total_courses,
            today_attendance_percentage: todayPercentage
        };
    }

    if (role === 'teacher') {
        const teacher = await TeacherModel.findByUserId(userId);
        if (!teacher) {
            throw new AppError('Teacher not found', 404);
        }
        return ReportModel.getTeacherDashboardMetrics(teacher.id);
    }

    if (role === 'student') {
        const student = await StudentModel.findByUserId(userId);
        if (!student) {
            throw new AppError('Student not found', 404);
        }

        const stats = await ReportModel.getStudentOverallStats(student.id);
        const totalHeld = stats.total_classes_held || 0;
        const totalAttended = stats.total_classes_attended || 0;
        const overallPercentage = totalHeld > 0
            ? parseFloat(((totalAttended / totalHeld) * 100).toFixed(2))
            : 0;

        const allSubjects = await AttendanceModel.findStudentSubjectStats(student.id);
        const subjectsBelow75 = allSubjects.filter((sub) => parseFloat(sub.percentage) < 75);

        return {
            total_classes_held: totalHeld,
            total_classes_attended: totalAttended,
            overall_percentage: overallPercentage,
            all_subjects: allSubjects,
            subjects_below_75: subjectsBelow75
        };
    }

    throw new AppError('Invalid user role', 403);
};

module.exports = {
    getDashboardStats
};

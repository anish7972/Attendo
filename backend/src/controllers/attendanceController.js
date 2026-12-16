const attendanceService = require('../services/attendanceService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.getTeacherAssignments = asyncHandler(async (req, res) => {
    const assignments = await attendanceService.getTeacherAssignments(req.user.id);
    return sendSuccess(res, 200, 'Assignments fetched', assignments);
});

exports.getClassStudents = asyncHandler(async (req, res) => {
    const students = await attendanceService.getClassStudents(req.params.class_id, req.query.subject_id);
    return sendSuccess(res, 200, 'Students fetched', students);
});

exports.markAttendance = asyncHandler(async (req, res) => {
    await attendanceService.markAttendance(req.user.id, req.body);
    return sendSuccess(res, 201, 'Attendance marked successfully');
});

exports.updateAttendance = asyncHandler(async (req, res) => {
    await attendanceService.updateAttendance(req.body);
    return sendSuccess(res, 200, 'Attendance updated successfully');
});

exports.getAttendanceHistory = asyncHandler(async (req, res) => {
    const history = await attendanceService.getAttendanceHistory(req.query);
    return sendSuccess(res, 200, 'History fetched', history);
});

exports.getStudentReport = asyncHandler(async (req, res) => {
    const report = await attendanceService.getStudentReport(req.params.student_id, req.user);
    return sendSuccess(res, 200, 'Student report fetched', report);
});

exports.getSubjectReport = asyncHandler(async (req, res) => {
    const report = await attendanceService.getSubjectReport(req.params.subject_id, req.params.class_id);
    return sendSuccess(res, 200, 'Subject report fetched', report);
});

const assignmentService = require('../services/assignmentService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.assignTeacherSubject = asyncHandler(async (req, res) => {
    const data = await assignmentService.assignTeacherSubject(req.body);
    return sendSuccess(res, 201, 'Teacher assigned to subject', data);
});

exports.getTeacherAssignments = asyncHandler(async (req, res) => {
    const assignments = await assignmentService.listTeacherAssignments();
    return sendSuccess(res, 200, 'Teacher assignments fetched', assignments);
});

exports.updateTeacherSubject = asyncHandler(async (req, res) => {
    await assignmentService.updateTeacherSubject(req.params.id, req.body);
    return sendSuccess(res, 200, 'Assignment updated');
});

exports.removeTeacherSubject = asyncHandler(async (req, res) => {
    await assignmentService.removeTeacherSubject(req.params.id);
    return sendSuccess(res, 200, 'Assignment removed');
});

exports.assignStudentClass = asyncHandler(async (req, res) => {
    await assignmentService.assignStudentClass(req.body);
    return sendSuccess(res, 201, 'Student enrolled and subjects assigned');
});

exports.getStudentAssignments = asyncHandler(async (req, res) => {
    const assignments = await assignmentService.listStudentAssignments();
    return sendSuccess(res, 200, 'Student assignments fetched', assignments);
});

exports.updateStudentClass = asyncHandler(async (req, res) => {
    await assignmentService.updateStudentClass(req.params.student_id, req.params.class_id, req.body);
    return sendSuccess(res, 200, 'Student enrollment updated');
});

exports.removeStudentClass = asyncHandler(async (req, res) => {
    await assignmentService.removeStudentClass(req.params.student_id, req.params.class_id);
    return sendSuccess(res, 200, 'Student removed from class');
});

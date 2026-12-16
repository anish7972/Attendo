const teacherService = require('../services/teacherService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.getTeachers = asyncHandler(async (req, res) => {
    const teachers = await teacherService.listTeachers();
    return sendSuccess(res, 200, 'Teachers fetched', teachers);
});

exports.createTeacher = asyncHandler(async (req, res) => {
    const data = await teacherService.createTeacher(req.body);
    return sendSuccess(res, 201, 'Teacher created', data);
});

exports.updateTeacher = asyncHandler(async (req, res) => {
    await teacherService.updateTeacher(req.params.id, req.body);
    return sendSuccess(res, 200, 'Teacher updated');
});

exports.deleteTeacher = asyncHandler(async (req, res) => {
    await teacherService.deleteTeacher(req.params.id);
    return sendSuccess(res, 200, 'Teacher deleted');
});

const studentService = require('../services/studentService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.getStudents = asyncHandler(async (req, res) => {
    const students = await studentService.listStudents();
    return sendSuccess(res, 200, 'Students fetched', students);
});

exports.createStudent = asyncHandler(async (req, res) => {
    const data = await studentService.createStudent(req.body);
    return sendSuccess(res, 201, 'Student created', data);
});

exports.updateStudent = asyncHandler(async (req, res) => {
    await studentService.updateStudent(req.params.id, req.body);
    return sendSuccess(res, 200, 'Student updated');
});

exports.deleteStudent = asyncHandler(async (req, res) => {
    await studentService.deleteStudent(req.params.id);
    return sendSuccess(res, 200, 'Student deleted');
});

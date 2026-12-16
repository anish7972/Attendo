const courseService = require('../services/courseService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.getCourses = asyncHandler(async (req, res) => {
    const courses = await courseService.listCourses();
    return sendSuccess(res, 200, 'Courses fetched', courses);
});

exports.createCourse = asyncHandler(async (req, res) => {
    const data = await courseService.createCourse(req.body);
    return sendSuccess(res, 201, 'Course created', data);
});

exports.updateCourse = asyncHandler(async (req, res) => {
    await courseService.updateCourse(req.params.id, req.body);
    return sendSuccess(res, 200, 'Course updated');
});

exports.deleteCourse = asyncHandler(async (req, res) => {
    await courseService.deleteCourse(req.params.id);
    return sendSuccess(res, 200, 'Course deleted');
});

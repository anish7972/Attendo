const reportService = require('../services/reportService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.getStudentWise = asyncHandler(async (req, res) => {
    const results = await reportService.getStudentWise(req.query);
    return sendSuccess(res, 200, 'Student-wise report fetched', results);
});

exports.getSubjectWise = asyncHandler(async (req, res) => {
    const results = await reportService.getSubjectWise(req.query);
    return sendSuccess(res, 200, 'Subject-wise report fetched', results);
});

exports.getClassWise = asyncHandler(async (req, res) => {
    const results = await reportService.getClassWise(req.query);
    return sendSuccess(res, 200, 'Class-wise report fetched', results);
});

exports.getDateWise = asyncHandler(async (req, res) => {
    const results = await reportService.getDateWise(req.query);
    return sendSuccess(res, 200, 'Date-wise report fetched', results);
});

exports.getMonthly = asyncHandler(async (req, res) => {
    const results = await reportService.getMonthly(req.query);
    return sendSuccess(res, 200, 'Monthly report fetched', results);
});

exports.getLowAttendance = asyncHandler(async (req, res) => {
    const results = await reportService.getLowAttendance(req.query);
    return sendSuccess(res, 200, 'Low attendance report fetched', results);
});

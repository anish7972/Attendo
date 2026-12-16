const classService = require('../services/classService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.getClasses = asyncHandler(async (req, res) => {
    const classes = await classService.listClasses();
    return sendSuccess(res, 200, 'Classes fetched', classes);
});

exports.createClass = asyncHandler(async (req, res) => {
    const data = await classService.createClass(req.body);
    return sendSuccess(res, 201, 'Class created', data);
});

exports.updateClass = asyncHandler(async (req, res) => {
    await classService.updateClass(req.params.id, req.body);
    return sendSuccess(res, 200, 'Class updated');
});

exports.deleteClass = asyncHandler(async (req, res) => {
    await classService.deleteClass(req.params.id);
    return sendSuccess(res, 200, 'Class deleted');
});

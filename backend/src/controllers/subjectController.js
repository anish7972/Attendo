const subjectService = require('../services/subjectService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.getSubjects = asyncHandler(async (req, res) => {
    const subjects = await subjectService.listSubjects();
    return sendSuccess(res, 200, 'Subjects fetched', subjects);
});

exports.createSubject = asyncHandler(async (req, res) => {
    const data = await subjectService.createSubject(req.body);
    return sendSuccess(res, 201, 'Subject created', data);
});

exports.updateSubject = asyncHandler(async (req, res) => {
    await subjectService.updateSubject(req.params.id, req.body);
    return sendSuccess(res, 200, 'Subject updated');
});

exports.deleteSubject = asyncHandler(async (req, res) => {
    await subjectService.deleteSubject(req.params.id);
    return sendSuccess(res, 200, 'Subject deleted');
});

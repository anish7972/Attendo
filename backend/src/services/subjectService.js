const SubjectModel = require('../models/subjectModel');
const AppError = require('../utils/AppError');

const listSubjects = () => SubjectModel.findAll();

const createSubject = async (payload) => {
    const existing = await SubjectModel.findByCode(payload.subject_code);
    if (existing) {
        throw new AppError('Subject code exists', 400);
    }
    const id = await SubjectModel.create(payload);
    return { id };
};

const updateSubject = async (id, payload) => {
    const existing = await SubjectModel.findByCode(payload.subject_code, id);
    if (existing) {
        throw new AppError('Subject code exists', 400);
    }
    const affectedRows = await SubjectModel.updateById(id, payload);
    if (affectedRows === 0) {
        throw new AppError('Subject not found', 404);
    }
};

const deleteSubject = async (id) => {
    const affectedRows = await SubjectModel.deleteById(id);
    if (affectedRows === 0) {
        throw new AppError('Subject not found', 404);
    }
};

module.exports = {
    listSubjects,
    createSubject,
    updateSubject,
    deleteSubject
};

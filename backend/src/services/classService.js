const ClassModel = require('../models/classModel');
const AppError = require('../utils/AppError');

const listClasses = () => ClassModel.findAll();

const createClass = async (payload) => {
    const existing = await ClassModel.findDuplicate(payload);
    if (existing) {
        throw new AppError('Class already exists', 400);
    }
    const id = await ClassModel.create(payload);
    return { id };
};

const updateClass = async (id, payload) => {
    const existing = await ClassModel.findDuplicate(payload, id);
    if (existing) {
        throw new AppError('Class already exists', 400);
    }
    const affectedRows = await ClassModel.updateById(id, payload);
    if (affectedRows === 0) {
        throw new AppError('Class not found', 404);
    }
};

const deleteClass = async (id) => {
    const affectedRows = await ClassModel.deleteById(id);
    if (affectedRows === 0) {
        throw new AppError('Class not found', 404);
    }
};

module.exports = {
    listClasses,
    createClass,
    updateClass,
    deleteClass
};

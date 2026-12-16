const CourseModel = require('../models/courseModel');
const AppError = require('../utils/AppError');

const listCourses = () => CourseModel.findAll();

const createCourse = async (payload) => {
    const existing = await CourseModel.findByCode(payload.course_code);
    if (existing) {
        throw new AppError('Course code already exists', 400);
    }
    const id = await CourseModel.create(payload);
    return { id };
};

const updateCourse = async (id, payload) => {
    const existing = await CourseModel.findByCode(payload.course_code, id);
    if (existing) {
        throw new AppError('Course code already exists', 400);
    }
    const affectedRows = await CourseModel.updateById(id, payload);
    if (affectedRows === 0) {
        throw new AppError('Course not found', 404);
    }
};

const deleteCourse = async (id) => {
    const affectedRows = await CourseModel.deleteById(id);
    if (affectedRows === 0) {
        throw new AppError('Course not found', 404);
    }
};

module.exports = {
    listCourses,
    createCourse,
    updateCourse,
    deleteCourse
};

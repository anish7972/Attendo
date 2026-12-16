const AssignmentModel = require('../models/assignmentModel');
const AppError = require('../utils/AppError');

const assignTeacherSubject = async (payload) => {
    const existing = await AssignmentModel.findTeacherAssignment(payload);
    if (existing) {
        throw new AppError('Assignment already exists', 400);
    }
    const id = await AssignmentModel.createTeacherAssignment(payload);
    return { id };
};

const listTeacherAssignments = () => AssignmentModel.findAllTeacherAssignments();

const updateTeacherSubject = async (id, payload) => {
    const existing = await AssignmentModel.findTeacherAssignment(payload, id);
    if (existing) {
        throw new AppError('Assignment already exists', 400);
    }
    const affectedRows = await AssignmentModel.updateTeacherAssignment(id, payload);
    if (affectedRows === 0) {
        throw new AppError('Assignment not found', 404);
    }
};

const removeTeacherSubject = async (id) => {
    const affectedRows = await AssignmentModel.deleteTeacherAssignment(id);
    if (affectedRows === 0) {
        throw new AppError('Assignment not found', 404);
    }
};

const assignStudentClass = (payload) => AssignmentModel.enrollStudentInClassAndSubjects(payload);

const listStudentAssignments = () => AssignmentModel.findAllStudentAssignments();

const updateStudentClass = async (studentId, classId, payload) => {
    const affectedRows = await AssignmentModel.updateStudentAssignment(studentId, classId, payload);
    if (affectedRows === 0) {
        throw new AppError('Assignment not found', 404);
    }
};

const removeStudentClass = async (studentId, classId) => {
    const affectedRows = await AssignmentModel.deleteStudentAssignment(studentId, classId);
    if (affectedRows === 0) {
        throw new AppError('Assignment not found', 404);
    }
};

module.exports = {
    assignTeacherSubject,
    listTeacherAssignments,
    updateTeacherSubject,
    removeTeacherSubject,
    assignStudentClass,
    listStudentAssignments,
    updateStudentClass,
    removeStudentClass
};

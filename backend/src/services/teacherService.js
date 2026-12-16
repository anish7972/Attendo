const { pool } = require('../config/database');
const UserModel = require('../models/userModel');
const TeacherModel = require('../models/teacherModel');
const AppError = require('../utils/AppError');

const listTeachers = () => TeacherModel.findAll();

const createTeacher = async ({ username, password, employee_id, first_name, last_name, email }) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const existingEmp = await TeacherModel.findByEmployeeId(employee_id, connection);
        if (existingEmp) {
            throw new AppError('Employee ID already exists', 400);
        }

        const existingUser = await UserModel.findByUsername(username.trim());
        if (existingUser) {
            throw new AppError('Username already exists', 400);
        }

        const userId = await UserModel.createUser(username.trim(), password, 'teacher', connection);
        const teacherId = await TeacherModel.create(
            { user_id: userId, employee_id, first_name, last_name, email },
            connection
        );

        await connection.commit();
        return { id: teacherId };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const updateTeacher = async (id, { username, password, employee_id, first_name, last_name, email }) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const teacher = await TeacherModel.findById(id, connection);
        if (!teacher) {
            throw new AppError('Teacher not found', 404);
        }

        const existingEmp = await TeacherModel.findByEmployeeId(employee_id, connection, id);
        if (existingEmp) {
            throw new AppError('Employee ID already exists', 400);
        }

        const cleanUsername = username.trim();
        const existingUser = await UserModel.findByUsername(cleanUsername, connection);
        if (existingUser && existingUser.id !== teacher.user_id) {
            throw new AppError('Username already exists', 400);
        }

        await UserModel.updateUserCredentials(
            teacher.user_id,
            { username: cleanUsername, password: password || undefined },
            connection
        );
        await TeacherModel.updateById(
            id,
            { employee_id, first_name, last_name, email },
            connection
        );

        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const deleteTeacher = async (id) => {
    const teacher = await TeacherModel.findById(id);
    if (!teacher) {
        throw new AppError('Teacher not found', 404);
    }
    await UserModel.deleteUserById(teacher.user_id);
};

module.exports = {
    listTeachers,
    createTeacher,
    updateTeacher,
    deleteTeacher
};

const { pool } = require('../config/database');
const UserModel = require('../models/userModel');
const StudentModel = require('../models/studentModel');
const AppError = require('../utils/AppError');

const listStudents = () => StudentModel.findAll();

const createStudent = async ({ username, password, roll_number, first_name, last_name, email }) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const existingRoll = await StudentModel.findByRollNumber(roll_number, connection);
        if (existingRoll) {
            throw new AppError('Roll number already exists', 400);
        }

        const existingUser = await UserModel.findByUsername(username.trim());
        if (existingUser) {
            throw new AppError('Username already exists', 400);
        }

        const userId = await UserModel.createUser(username.trim(), password, 'student', connection);
        const studentId = await StudentModel.create(
            { user_id: userId, roll_number, first_name, last_name, email },
            connection
        );

        await connection.commit();
        return { id: studentId };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const updateStudent = async (id, { username, password, roll_number, first_name, last_name, email }) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const student = await StudentModel.findById(id, connection);
        if (!student) {
            throw new AppError('Student not found', 404);
        }

        const existingRoll = await StudentModel.findByRollNumber(roll_number, connection, id);
        if (existingRoll) {
            throw new AppError('Roll number already exists', 400);
        }

        const cleanUsername = username.trim();
        const existingUser = await UserModel.findByUsername(cleanUsername, connection);
        if (existingUser && existingUser.id !== student.user_id) {
            throw new AppError('Username already exists', 400);
        }

        await UserModel.updateUserCredentials(
            student.user_id,
            { username: cleanUsername, password: password || undefined },
            connection
        );
        await StudentModel.updateById(
            id,
            { roll_number, first_name, last_name, email },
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

const deleteStudent = async (id) => {
    const student = await StudentModel.findById(id);
    if (!student) {
        throw new AppError('Student not found', 404);
    }
    await UserModel.deleteUserById(student.user_id);
};

module.exports = {
    listStudents,
    createStudent,
    updateStudent,
    deleteStudent
};

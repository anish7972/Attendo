const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const UserModel = require('../models/userModel');
const TeacherModel = require('../models/teacherModel');
const AppError = require('../utils/AppError');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d'
    });
};

const registerUser = async ({ username, password, role }) => {
    const cleanUsername = username.trim();
    const existingUser = await UserModel.findByUsername(cleanUsername);
    if (existingUser) {
        throw new AppError('Username already exists', 400);
    }

    const userId = await UserModel.createUser(cleanUsername, password, role);
    return { id: userId, username: cleanUsername, role };
};

const authenticateUser = async ({ username, email, password }) => {
    const cleanIdentifier = (username || email || '').trim();
    const user = await UserModel.findByUsernameOrEmail(cleanIdentifier);
    if (!user) {
        throw new AppError('Invalid credentials', 401);
    }

    const isMatch = await UserModel.verifyPassword(password, user.password_hash);
    if (!isMatch) {
        throw new AppError('Invalid credentials', 401);
    }

    const token = generateToken(user.id, user.role);
    return {
        token,
        user: {
            id: user.id,
            username: user.username,
            role: user.role
        }
    };
};

const getUserProfile = async (userId) => {
    const user = await UserModel.findById(userId);
    if (!user) {
        throw new AppError('User not found', 404);
    }

    if (user.role === 'student') {
        const studentDetails = await UserModel.findStudentProfileByUserId(user.id);
        if (studentDetails) {
            user.student_details = studentDetails;
        }
    } else if (user.role === 'teacher') {
        const teacherDetails = await UserModel.findTeacherProfileByUserId(user.id);
        if (teacherDetails) {
            user.teacher_details = teacherDetails;
        }
    }

    return user;
};

const updateOwnProfile = async (userId, { username, email, current_password, new_password }) => {
    const cleanUsername = username.trim();
    const cleanEmail = typeof email === 'string' ? email.trim() : null;

    const existingUser = await UserModel.findById(userId);
    if (!existingUser) {
        throw new AppError('User not found', 404);
    }

    const fullUser = await UserModel.findByUsername(existingUser.username);
    if (!fullUser) {
        throw new AppError('User not found', 404);
    }

    const duplicateUsername = await UserModel.findByUsername(cleanUsername);
    if (duplicateUsername && duplicateUsername.id !== userId) {
        throw new AppError('Username already exists', 400);
    }

    if (new_password) {
        if (!current_password) {
            throw new AppError('Current password is required to set a new password', 400);
        }
        const isCurrentValid = await UserModel.verifyPassword(current_password, fullUser.password_hash);
        if (!isCurrentValid) {
            throw new AppError('Current password is incorrect', 401);
        }
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        await UserModel.updateUserCredentials(
            userId,
            { username: cleanUsername, password: new_password || undefined },
            connection
        );

        if (existingUser.role === 'teacher' && email !== undefined) {
            await TeacherModel.updateContactEmailByUserId(userId, cleanEmail, connection);
        }

        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }

    return getUserProfile(userId);
};

const resetTeacherPassword = async (authenticatedUserId, { employee_id, email, new_password }) => {
    const matched = await UserModel.findTeacherForPasswordReset({
        employee_id: employee_id.trim(),
        email: email.trim()
    });

    if (!matched || (authenticatedUserId && matched.user_id !== authenticatedUserId)) {
        throw new AppError('Employee ID and email do not match our records', 400);
    }

    await UserModel.updateUserCredentials(matched.user_id, {
        username: matched.username,
        password: new_password
    });

    return { username: matched.username };
};

const resetStudentPassword = async (authenticatedUserId, { roll_number, new_password }) => {
    const matched = await UserModel.findStudentForPasswordReset({
        roll_number: roll_number.trim(),
        userId: authenticatedUserId
    });

    if (!matched) {
        throw new AppError('Roll number does not match your student account', 400);
    }

    await UserModel.updateUserCredentials(matched.user_id, {
        username: matched.username,
        password: new_password
    });

    return { username: matched.username };
};

module.exports = {
    registerUser,
    authenticateUser,
    getUserProfile,
    updateOwnProfile,
    resetTeacherPassword,
    resetStudentPassword
};

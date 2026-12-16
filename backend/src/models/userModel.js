const bcrypt = require('bcrypt');
const { pool } = require('../config/database');

const findByUsername = async (username, connection = pool) => {
    const [rows] = await connection.execute('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0] || null;
};

const findByUsernameOrEmail = async (identifier, connection = pool) => {
    const [rows] = await connection.execute(
        `
        SELECT u.*
        FROM users u
        LEFT JOIN students s ON u.id = s.user_id
        LEFT JOIN teachers t ON u.id = t.user_id
        WHERE u.username = ?
           OR LOWER(s.email) = LOWER(?)
           OR LOWER(t.email) = LOWER(?)
        LIMIT 1
        `,
        [identifier, identifier, identifier]
    );
    return rows[0] || null;
};

const updateUserCredentials = async (userId, { username, password }, connection = pool) => {
    if (password) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        await connection.execute(
            'UPDATE users SET username = ?, password_hash = ? WHERE id = ?',
            [username, hashedPassword, userId]
        );
        return;
    }

    await connection.execute('UPDATE users SET username = ? WHERE id = ?', [username, userId]);
};

const findById = async (id) => {
    const [rows] = await pool.execute('SELECT id, username, role, created_at FROM users WHERE id = ?', [id]);
    return rows[0] || null;
};

const findStudentProfileByUserId = async (userId) => {
    const [rows] = await pool.execute(
        `
        SELECT s.roll_number, s.first_name, s.last_name, s.email,
               c.batch_year, c.semester, c.section,
               co.course_name, co.course_code
        FROM students s
        LEFT JOIN student_classes sc ON s.id = sc.student_id
        LEFT JOIN classes c ON sc.class_id = c.id
        LEFT JOIN courses co ON c.course_id = co.id
        WHERE s.user_id = ?
        `,
        [userId]
    );
    return rows[0] || null;
};

const findTeacherProfileByUserId = async (userId) => {
    const [rows] = await pool.execute(
        `
        SELECT t.id, t.employee_id, t.first_name, t.last_name, t.email
        FROM teachers t
        WHERE t.user_id = ?
        `,
        [userId]
    );
    return rows[0] || null;
};

const findTeacherForPasswordReset = async ({ employee_id, email }) => {
    const [rows] = await pool.execute(
        `
        SELECT u.id as user_id, u.username, t.id as teacher_id, t.employee_id, t.email
        FROM teachers t
        JOIN users u ON t.user_id = u.id
        WHERE t.employee_id = ? AND LOWER(t.email) = LOWER(?)
        LIMIT 1
        `,
        [employee_id, email]
    );
    return rows[0] || null;
};

const findStudentForPasswordReset = async ({ roll_number, userId }) => {
    const [rows] = await pool.execute(
        `
        SELECT u.id as user_id, u.username, s.id as student_id, s.roll_number, s.email
        FROM students s
        JOIN users u ON s.user_id = u.id
        WHERE s.roll_number = ? AND u.id = ?
        LIMIT 1
        `,
        [roll_number, userId]
    );
    return rows[0] || null;
};

const createUser = async (username, password, role, connection = pool) => {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await connection.execute(
        'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
        [username, hashedPassword, role]
    );
    return result.insertId;
};

const verifyPassword = async (password, hashedPassword) => {
    return bcrypt.compare(password, hashedPassword);
};

const deleteUserById = async (userId) => {
    const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [userId]);
    return result.affectedRows;
};

module.exports = {
    findByUsername,
    findByUsernameOrEmail,
    findById,
    findStudentProfileByUserId,
    findTeacherProfileByUserId,
    findTeacherForPasswordReset,
    findStudentForPasswordReset,
    createUser,
    updateUserCredentials,
    verifyPassword,
    deleteUserById
};

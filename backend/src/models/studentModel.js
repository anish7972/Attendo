const { pool } = require('../config/database');

const findAll = async () => {
    const [rows] = await pool.execute(
        'SELECT s.*, u.username, u.created_at FROM students s JOIN users u ON s.user_id = u.id'
    );
    return rows;
};

const findById = async (id, connection = pool) => {
    const [rows] = await connection.execute('SELECT id, user_id FROM students WHERE id = ?', [id]);
    return rows[0] || null;
};

const findByUserId = async (userId) => {
    const [rows] = await pool.execute('SELECT id, user_id FROM students WHERE user_id = ?', [userId]);
    return rows[0] || null;
};

const findByRollNumber = async (rollNumber, connection = pool, excludeId = null) => {
    const query = excludeId
        ? 'SELECT id FROM students WHERE roll_number = ? AND id != ?'
        : 'SELECT id FROM students WHERE roll_number = ?';
    const params = excludeId ? [rollNumber, excludeId] : [rollNumber];
    const [rows] = await connection.execute(query, params);
    return rows[0] || null;
};

const create = async ({ user_id, roll_number, first_name, last_name, email }, connection = pool) => {
    const [result] = await connection.execute(
        'INSERT INTO students (user_id, roll_number, first_name, last_name, email) VALUES (?, ?, ?, ?, ?)',
        [user_id, roll_number, first_name, last_name, email || null]
    );
    return result.insertId;
};

const updateById = async (id, { roll_number, first_name, last_name, email }, connection = pool) => {
    const [result] = await connection.execute(
        'UPDATE students SET roll_number = ?, first_name = ?, last_name = ?, email = ? WHERE id = ?',
        [roll_number, first_name, last_name, email || null, id]
    );
    return result.affectedRows;
};

module.exports = {
    findAll,
    findById,
    findByUserId,
    findByRollNumber,
    create,
    updateById
};

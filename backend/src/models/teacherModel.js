const { pool } = require('../config/database');

const findAll = async () => {
    const [rows] = await pool.execute(
        'SELECT t.*, u.username, u.created_at FROM teachers t JOIN users u ON t.user_id = u.id'
    );
    return rows;
};

const findById = async (id, connection = pool) => {
    const [rows] = await connection.execute('SELECT id, user_id FROM teachers WHERE id = ?', [id]);
    return rows[0] || null;
};

const findByUserId = async (userId) => {
    const [rows] = await pool.execute('SELECT id, user_id FROM teachers WHERE user_id = ?', [userId]);
    return rows[0] || null;
};

const updateContactEmailByUserId = async (userId, email, connection = pool) => {
    const [result] = await connection.execute(
        'UPDATE teachers SET email = ? WHERE user_id = ?',
        [email || null, userId]
    );
    return result.affectedRows;
};

const findByEmployeeId = async (employeeId, connection = pool, excludeId = null) => {
    const query = excludeId
        ? 'SELECT id FROM teachers WHERE employee_id = ? AND id != ?'
        : 'SELECT id FROM teachers WHERE employee_id = ?';
    const params = excludeId ? [employeeId, excludeId] : [employeeId];
    const [rows] = await connection.execute(query, params);
    return rows[0] || null;
};

const create = async ({ user_id, employee_id, first_name, last_name, email }, connection = pool) => {
    const [result] = await connection.execute(
        'INSERT INTO teachers (user_id, employee_id, first_name, last_name, email) VALUES (?, ?, ?, ?, ?)',
        [user_id, employee_id, first_name, last_name, email || null]
    );
    return result.insertId;
};

const updateById = async (id, { employee_id, first_name, last_name, email }, connection = pool) => {
    const [result] = await connection.execute(
        'UPDATE teachers SET employee_id = ?, first_name = ?, last_name = ?, email = ? WHERE id = ?',
        [employee_id, first_name, last_name, email || null, id]
    );
    return result.affectedRows;
};

module.exports = {
    findAll,
    findById,
    findByUserId,
    findByEmployeeId,
    create,
    updateById,
    updateContactEmailByUserId
};

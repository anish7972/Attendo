const { pool } = require('../config/database');

const findAll = async () => {
    const [rows] = await pool.execute('SELECT * FROM courses ORDER BY created_at DESC');
    return rows;
};

const findByCode = async (courseCode, excludeId = null) => {
    const query = excludeId
        ? 'SELECT id FROM courses WHERE course_code = ? AND id != ?'
        : 'SELECT id FROM courses WHERE course_code = ?';
    const params = excludeId ? [courseCode, excludeId] : [courseCode];
    const [rows] = await pool.execute(query, params);
    return rows[0] || null;
};

const create = async ({ course_code, course_name, description }) => {
    const [result] = await pool.execute(
        'INSERT INTO courses (course_code, course_name, description) VALUES (?, ?, ?)',
        [course_code, course_name, description || null]
    );
    return result.insertId;
};

const updateById = async (id, { course_code, course_name, description }) => {
    const [result] = await pool.execute(
        'UPDATE courses SET course_code = ?, course_name = ?, description = ? WHERE id = ?',
        [course_code, course_name, description || null, id]
    );
    return result.affectedRows;
};

const deleteById = async (id) => {
    const [result] = await pool.execute('DELETE FROM courses WHERE id = ?', [id]);
    return result.affectedRows;
};

module.exports = {
    findAll,
    findByCode,
    create,
    updateById,
    deleteById
};

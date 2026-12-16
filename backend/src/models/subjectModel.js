const { pool } = require('../config/database');

const findAll = async () => {
    const [rows] = await pool.execute(`
        SELECT s.*, c.course_name
        FROM subjects s
        JOIN courses c ON s.course_id = c.id
    `);
    return rows;
};

const findByCode = async (subjectCode, excludeId = null) => {
    const query = excludeId
        ? 'SELECT id FROM subjects WHERE subject_code = ? AND id != ?'
        : 'SELECT id FROM subjects WHERE subject_code = ?';
    const params = excludeId ? [subjectCode, excludeId] : [subjectCode];
    const [rows] = await pool.execute(query, params);
    return rows[0] || null;
};

const create = async ({ subject_code, subject_name, course_id, semester }) => {
    const [result] = await pool.execute(
        'INSERT INTO subjects (subject_code, subject_name, course_id, semester) VALUES (?, ?, ?, ?)',
        [subject_code, subject_name, course_id, semester]
    );
    return result.insertId;
};

const updateById = async (id, { subject_code, subject_name, course_id, semester }) => {
    const [result] = await pool.execute(
        'UPDATE subjects SET subject_code = ?, subject_name = ?, course_id = ?, semester = ? WHERE id = ?',
        [subject_code, subject_name, course_id, semester, id]
    );
    return result.affectedRows;
};

const deleteById = async (id) => {
    const [result] = await pool.execute('DELETE FROM subjects WHERE id = ?', [id]);
    return result.affectedRows;
};

module.exports = {
    findAll,
    findByCode,
    create,
    updateById,
    deleteById
};

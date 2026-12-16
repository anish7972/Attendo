const { pool } = require('../config/database');

const findAll = async () => {
    const [rows] = await pool.execute(`
        SELECT c.*, co.course_name
        FROM classes c
        JOIN courses co ON c.course_id = co.id
        ORDER BY c.batch_year DESC, c.semester ASC
    `);
    return rows;
};

const findDuplicate = async ({ course_id, semester, batch_year, section }, excludeId = null) => {
    const query = excludeId
        ? 'SELECT id FROM classes WHERE course_id = ? AND semester = ? AND batch_year = ? AND section = ? AND id != ?'
        : 'SELECT id FROM classes WHERE course_id = ? AND semester = ? AND batch_year = ? AND section = ?';
    const params = excludeId
        ? [course_id, semester, batch_year, section, excludeId]
        : [course_id, semester, batch_year, section];
    const [rows] = await pool.execute(query, params);
    return rows[0] || null;
};

const create = async ({ course_id, semester, batch_year, section }) => {
    const [result] = await pool.execute(
        'INSERT INTO classes (course_id, semester, batch_year, section) VALUES (?, ?, ?, ?)',
        [course_id, semester, batch_year, section]
    );
    return result.insertId;
};

const updateById = async (id, { course_id, semester, batch_year, section }) => {
    const [result] = await pool.execute(
        'UPDATE classes SET course_id = ?, semester = ?, batch_year = ?, section = ? WHERE id = ?',
        [course_id, semester, batch_year, section, id]
    );
    return result.affectedRows;
};

const deleteById = async (id) => {
    const [result] = await pool.execute('DELETE FROM classes WHERE id = ?', [id]);
    return result.affectedRows;
};

module.exports = {
    findAll,
    findDuplicate,
    create,
    updateById,
    deleteById
};

const bcrypt = require('bcrypt');
const { pool } = require('./src/config/database');

async function resetAdmin() {
    try {
        const password = await bcrypt.hash('Admin@123', 10);

        await pool.execute(
            `INSERT INTO users (username, password_hash, role)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE password_hash = ?, role = 'admin'`,
            ['admin1', password, 'admin', password]
        );

        console.log('Admin account configured successfully!');
    } catch (error) {
        console.error(error.message);
    } finally {
        await pool.end();
    }
}

resetAdmin();
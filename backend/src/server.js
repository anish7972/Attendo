const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = require('./app');
const { testConnection } = require('./config/database');

const PORT = process.env.PORT || 5001;

const startServer = async () => {
    try {
        await testConnection();
    } catch (error) {
        console.error('Error connecting to the database:', error.message);
    }

    app.listen(PORT, () => {
        console.log(`Attendo server is running on http://localhost:${PORT}`);
    });
};

startServer();

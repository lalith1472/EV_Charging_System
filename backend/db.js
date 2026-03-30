const mysql = require('mysql2/promise');
require('dotenv').config();

let pool;

async function initialize() {
    try {
        pool = mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
        
        // Test connection
        await pool.query('SELECT 1');
        console.log('Successfully connected to MySQL Database');
    } catch (err) {
        console.error('MySQL DB Connection Error:', err);
    }
}

async function close() {
    try {
        if (pool) {
            await pool.end();
            console.log('MySQL DB connection pool closed');
        }
    } catch (err) {
        console.error('Error closing local pool', err);
    }
}

// Helper to match the previous oracledb signature slightly
async function execute(sql, params = []) {
    try {
        const [rows] = await pool.execute(sql, params);
        return { rows }; // Return object with rows array to minimize route changes
    } catch (err) {
        console.error('SQL Execution Error:', err);
        throw err;
    }
}

module.exports = {
    initialize,
    close,
    execute
};

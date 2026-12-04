const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'school_db',
    ssl:
        process.env.DB_HOST &&
        process.env.DB_HOST !== '127.0.0.1' &&
        process.env.DB_HOST !== 'localhost'
            ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
            : undefined,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;

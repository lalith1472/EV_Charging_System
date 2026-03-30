const fs = require('fs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function run() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  });
  
  const sql = fs.readFileSync('../db/phase7_active_tracking.sql', 'utf8');
  await connection.query(sql);
  console.log("SQL executed successfully");
  await connection.end();
}
run().catch(console.error);

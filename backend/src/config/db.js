import 'dotenv/config';
import mysql from 'mysql2/promise';

const {
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_NAME
} = process.env;

export let pool;


// Ensure database and table exist, then create a pool.
 
export async function initDatabase() {
  // 1) Connect without DB and create DB if missing
  const rootConn = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    multipleStatements: true
  });

  await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`);
  await rootConn.end();
  console.log(` Database ensured: ${DB_NAME}`);

  // 2) Create pool to that DB
  pool = mysql.createPool({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true
  });

  // 3) Create table if not exists (with your exact schema)
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS subscriptions (
      subscription_id INT PRIMARY KEY AUTO_INCREMENT,
      user_email VARCHAR(255) NOT NULL,
      plan_name VARCHAR(255) NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      monthly_cost DECIMAL(10, 2) NOT NULL,
      status VARCHAR(50) NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT chk_dates CHECK (end_date >= start_date),
      CONSTRAINT chk_cost CHECK (monthly_cost >= 0),
      CONSTRAINT chk_status CHECK (status IN ('Active', 'Expired', 'Cancelled'))
    );
  `;
  // Note: MySQL versions before 8.0.16 may not enforce CHECK; we also validate in code.

  await pool.query(createTableSQL);
  console.log('✅ Table ensured: subscriptions');
}


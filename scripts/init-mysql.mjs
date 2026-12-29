// Run with Hostinger's Vantins environment already configured. No secrets are printed.
import { createPool } from 'mysql2/promise';
import { mysqlOptions, mysqlSchema } from '../src/payment/mysql.ts';
let pool;
try {
  const options = mysqlOptions(process.env);
  if (!options) throw new Error('MySQL environment variables are missing');
  pool = createPool(options);
  for (const statement of mysqlSchema) await pool.query(statement);
  for (const table of ['payments', 'stripe_events', 'payment_notifications']) {
    const [rows] = await pool.execute('SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?', [table]);
    if (rows.length !== 1) throw new Error('Expected table not found');
    console.log(`Verified table: ${table}`);
  }
} catch {
  console.error('MySQL initialization failed. Check Hostinger DB environment variables, database privileges and connectivity.');
  process.exitCode = 1;
} finally { if (pool) await pool.end(); }

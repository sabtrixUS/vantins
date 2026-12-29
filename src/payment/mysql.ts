import { createPool, type Pool, type PoolOptions, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';
import type { PaymentDB } from './postgres';

// Identifiers and notification ids are case-sensitive, as in PostgreSQL.
export const mysqlSchema = [
  `CREATE TABLE IF NOT EXISTS payments (
    id VARCHAR(36) PRIMARY KEY, request_id VARCHAR(36) NOT NULL UNIQUE, stripe_intent_id VARCHAR(255) UNIQUE,
    reference VARCHAR(80) NOT NULL, payment_type VARCHAR(80) NOT NULL, full_name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL, phone VARCHAR(30) NOT NULL, notes TEXT, amount_cents INT NOT NULL,
    fee_cents INT NOT NULL DEFAULT 0, total_cents INT NOT NULL,
    status VARCHAR(64) NOT NULL DEFAULT 'creating', consent_at VARCHAR(32) NOT NULL,
    created_at VARCHAR(32) NOT NULL, updated_at VARCHAR(32) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`,
  `CREATE TABLE IF NOT EXISTS stripe_events (
    id VARCHAR(255) PRIMARY KEY, payment_id VARCHAR(36) NOT NULL, type VARCHAR(100) NOT NULL, received_at VARCHAR(32) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`,
  `CREATE TABLE IF NOT EXISTS payment_notifications (
    id VARCHAR(400) PRIMARY KEY, payment_id VARCHAR(36) NOT NULL, kind VARCHAR(64) NOT NULL,
    recipient VARCHAR(254) NOT NULL, provider_id VARCHAR(255), sent_at VARCHAR(32),
    UNIQUE KEY idx_payment_notifications_key (payment_id, kind, recipient)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`,
];

type MysqlEnv = { [key: string]: string | undefined; DATABASE_URL?: string; DB_HOST?: string; DB_PORT?: string; DB_NAME?: string; DB_USER?: string; DB_PASSWORD?: string };
export function mysqlOptions(env: MysqlEnv): PoolOptions | undefined {
  let options: PoolOptions;
  if (env.DATABASE_URL) {
    const url = new URL(env.DATABASE_URL);
    if (url.protocol !== 'mysql:' && url.protocol !== 'mariadb:') return undefined;
    if (!url.hostname || !url.username || !url.pathname.slice(1)) throw new Error('Incomplete MySQL connection configuration');
    options = { uri: env.DATABASE_URL.replace(/^mariadb:/i, 'mysql:') };
  } else if (env.DB_HOST && env.DB_NAME && env.DB_USER && env.DB_PASSWORD !== undefined) {
    const port = Number(env.DB_PORT || '3306');
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid MySQL port');
    options = { host: env.DB_HOST, port, database: env.DB_NAME, user: env.DB_USER, password: env.DB_PASSWORD };
  } else return undefined;
  return { ...options, connectionLimit: 5, connectTimeout: 5000, charset: 'utf8mb4', multipleStatements: false };
}

let database: Pool | undefined;

export function mysqlAdapter(pool: Pick<Pool, 'query' | 'execute'>): PaymentDB {
  let initialized: Promise<void> | undefined;
  async function initialize() {
    initialized ??= (async () => { for (const sql of mysqlSchema) await pool.query(sql); })().catch(error => { initialized = undefined; throw error; });
    await initialized;
  }
  return { prepare(sql) {
    const ignoreDuplicate = /^\s*INSERT OR IGNORE INTO\s/i.test(sql);
    const statement = sql.replace(/^\s*INSERT OR IGNORE INTO\s/i, 'INSERT INTO ');
    return { bind(...values) {
      // Payment operations only bind scalar parameters. Never concatenate customer input into SQL.
      const params = values.map(value => {
        if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return value;
        throw new Error('Unsupported SQL parameter');
      });
      return {
        async first<T>() { await initialize(); const [rows] = await pool.execute<RowDataPacket[]>(statement, params); return (rows[0] as T | undefined) ?? null; },
        async run() {
          await initialize();
          try { const [result] = await pool.execute<ResultSetHeader>(statement, params); return { meta: { changes: result.affectedRows } }; }
          catch (error) {
            // Ignore only duplicate keys for idempotent events/notifications, never other database errors.
            if (ignoreDuplicate && (error as { code?: string })?.code === 'ER_DUP_ENTRY') return { meta: { changes: 0 } };
            throw error;
          }
        },
      };
    } };
  } };
}

let adapter: PaymentDB | undefined;
export function mysqlDB(options: PoolOptions): PaymentDB {
  database ??= createPool(options);
  adapter ??= mysqlAdapter(database);
  return adapter;
}

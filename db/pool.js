import pg from 'pg';

const { Pool } = pg;

const sslConfig =
  process.env.DATABASE_SSL === 'true'
    ? { rejectUnauthorized: false }
    : process.env.DATABASE_SSL === 'false'
      ? false
      : undefined;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ...(sslConfig !== undefined ? { ssl: sslConfig } : {}),
});

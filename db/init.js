import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './pool.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Ensures tables exist without dropping existing data, and seeds initial
 * sample data when the database is completely empty (unless AUTO_SEED=false).
 */
export async function ensureDatabaseSchema() {
  const initSql = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');
  await pool.query(initSql);

  if (process.env.AUTO_SEED === 'false') {
    return;
  }

  const [usersCount, eventsCount] = await Promise.all([
    pool.query('SELECT COUNT(*)::int AS count FROM users'),
    pool.query('SELECT COUNT(*)::int AS count FROM events'),
  ]);

  if (usersCount.rows[0].count === 0 && eventsCount.rows[0].count === 0) {
    const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
    await pool.query('BEGIN');
    try {
      await pool.query(seedSql);
      await pool.query('COMMIT');
      console.log('Seeded initial sample data into empty database');
    } catch (err) {
      await pool.query('ROLLBACK');
      throw err;
    }
  }
}

// Allow running directly: `npm run db:init`
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (fs.existsSync('.env')) {
    process.loadEnvFile('.env');
  }
  ensureDatabaseSchema()
    .then(() => {
      console.log('Database schema initialized');
      return pool.end();
    })
    .catch(async (err) => {
      console.error('Database initialization failed:', err.message);
      await pool.end();
      process.exit(1);
    });
}

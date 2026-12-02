import app from './app.js';
import { ensureDatabaseSchema } from './db/init.js';

const PORT = Number(process.env.PORT) || 3001;

async function start() {
  if (!process.env.JWT_SECRET) {
    console.error('Missing JWT_SECRET environment variable');
    process.exit(1);
  }
  if (!process.env.DATABASE_URL) {
    console.error('Missing DATABASE_URL environment variable');
    process.exit(1);
  }

  await ensureDatabaseSchema();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`API running on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

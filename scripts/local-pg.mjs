import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const dataDir = resolve(process.cwd(), 'data', 'pgdata');
mkdirSync(dataDir, { recursive: true });

const port = Number(process.env.PG_PORT || 5432);
const host = '127.0.0.1';

const db = await PGlite.create(dataDir);

// Ensure expected schema exists
await db.exec('CREATE SCHEMA IF NOT EXISTS public;');

const server = new PGLiteSocketServer({
  db,
  port,
  host,
});

await server.start();
console.log(`[local-pg] PostgreSQL (PGlite) listening on ${host}:${port} (data: ${dataDir})`);

const shutdown = async () => {
  console.log('\n[local-pg] Shutting down...');
  await server.stop();
  await db.close();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

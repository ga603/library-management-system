import { execSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import EmbeddedPostgres from 'embedded-postgres';

const PORT = 55440;

/**
 * Starts a temporary PostgreSQL server for the e2e tests and creates the
 * tables. The tests never use the database in .env.
 */
export default async function globalSetup() {
  const databaseDir = mkdtempSync(join(tmpdir(), 'library-e2e-'));
  const postgres = new EmbeddedPostgres({
    databaseDir,
    user: 'postgres',
    password: 'test',
    port: PORT,
    persistent: true, // global-teardown.mjs deletes the files
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    onLog: () => {},
  });
  await postgres.initialise();
  await postgres.start();
  globalThis.testPostgres = { postgres, databaseDir };
  await postgres.createDatabase('library_test');

  // These override the values in .env.
  process.env.DATABASE_URL = `postgresql://postgres:test@localhost:${PORT}/library_test`;
  process.env.JWT_SECRET = 'e2e-test-secret';
  execSync('npx prisma migrate deploy', { stdio: 'pipe' });
}

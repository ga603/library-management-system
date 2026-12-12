import { rmSync } from 'node:fs';

export default async function globalTeardown() {
  const { postgres, databaseDir } = globalThis.testPostgres;
  await postgres.stop();
  try {
    rmSync(databaseDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  } catch {
    // Windows can keep the files locked for a moment. They are in the
    // system's temporary folder, so leaving them there is harmless.
  }
}

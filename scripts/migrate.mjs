import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

// Minimal forward-only migration runner. Applies every .sql file in
// db/migrations in filename order, once, tracked in schema_migrations.
// Each file is already wrapped in its own BEGIN/COMMIT.

const here = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(here, '..', 'db', 'migrations');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is not set. Nothing to migrate.');
  process.exit(1);
}

const client = new pg.Client({
  connectionString,
  ssl: process.env.PGSSL === 'disable' ? undefined : { rejectUnauthorized: false }
});

await client.connect();

await client.query(`
  CREATE TABLE IF NOT EXISTS schema_migrations (
    filename   TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`);

const applied = new Set(
  (await client.query('SELECT filename FROM schema_migrations')).rows.map((r) => r.filename)
);

const files = (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort();

let count = 0;
for (const file of files) {
  if (applied.has(file)) {
    console.log(`skip  ${file}`);
    continue;
  }
  const sql = await readFile(join(migrationsDir, file), 'utf8');
  console.log(`apply ${file}`);
  try {
    await client.query(sql);
    await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
    count += 1;
  } catch (err) {
    console.error(`FAILED ${file}: ${err.message}`);
    await client.end();
    process.exit(1);
  }
}

console.log(`\n${count} migration(s) applied, ${files.length - count} already current.`);
await client.end();

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function inspectPool(url, enabled = true) {
  return spawnSync(process.execPath, ['--input-type=module', '-e', [
    "import { pool } from './src/db/pool.js';",
    "import pg from 'pg';",
    'const client = new pg.Client(pool.options);',
    'console.log(client.ssl?.rejectUnauthorized === true);'
  ].join('\n')], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env: { ...process.env, DB_SSL: String(enabled), DATABASE_URL: url, PGSSLMODE: '', PERSIST_READINGS: 'false' },
    encoding: 'utf8'
  });
}

test('DB_SSL verifies certificates in both configuration formats', () => {
  for (const url of ['', 'postgresql://localhost/demo']) {
    const result = inspectPool(url);
    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), 'true');
  }
  assert.equal(inspectPool('', false).stdout.trim(), 'false');
});

test('a URL cannot silently disable certificate verification', () => {
  for (const query of ['sslmode=disable', 'ssl=no-verify', 'sslmode=no-verify', 'sslrootcert=test']) {
    const result = inspectPool('postgresql://localhost/demo?' + query);
    assert.notEqual(result.status, 0);
    assert.ok(result.stderr.includes('Remove SSL options'));
  }
});

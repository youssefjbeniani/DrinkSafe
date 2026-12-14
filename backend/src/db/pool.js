import pg from 'pg';
import { env } from '../config/env.js';

const { Pool } = pg;

// node-postgres lets connection string parameters override the ssl object.
if (env.databaseSsl && env.databaseUrl) {
  const url = new URL(env.databaseUrl);
  for (const key of url.searchParams.keys()) {
    if (/^(ssl|sslmode|sslcert|sslkey|sslrootcert)$/i.test(key)) {
      throw new Error('Remove SSL options from DATABASE_URL when DB_SSL=true.');
    }
  }
}

const ssl = env.databaseSsl ? { rejectUnauthorized: true } : undefined;
const poolConfig = env.databaseUrl
  ? {
      connectionString: env.databaseUrl,
      ssl
    }
  : {
      host: env.databaseHost,
      port: env.databasePort,
      database: env.databaseName,
      user: env.databaseUser,
      password: env.databasePassword,
      ssl
    };

export const pool = new Pool(poolConfig);

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error.', error.code);
});

import pg from 'pg';

const { Pool } = pg;

export function createPool(databaseUrl) {
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to connect to PostgreSQL.');
  }
  return new Pool({ connectionString: databaseUrl });
}

/**
 * Runs a callback inside an explicit PostgreSQL transaction, committing or rolling back cleanly.
 */
export async function withTransaction(pool, work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

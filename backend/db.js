import 'dotenv/config';
import { Pool } from 'pg';

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not defined in the environment variables.');
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

pool.on('error', (error) => console.error('Postgres pool error:', error.message));

export default pool;


// SOME NOTES:
// pool.query() returns a promise. (has to await)
// pool.query().rows is an array of JS objects, each a row.

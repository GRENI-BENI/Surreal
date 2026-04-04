import { db } from './instance';
import { runSeed } from './seed';
import dotenv from 'dotenv';
dotenv.config();


export async function connectDB() {
  const url = process.env.DB_URL || 'http://surrealdb:8000/rpc';
  const user = process.env.DB_USER || 'root';
  const pass = process.env.DB_PASS || 'root';
  const ns = process.env.DB_NS || 'test';
  const dbName = process.env.DB_DB || 'test';

  try {
    await db.connect(url);
    console.log('📡 Connected to server');

    await db.signin({
      username: String(user),
      password: String(pass),
    });

    await db.query(`DEFINE NAMESPACE IF NOT EXISTS ${ns};`);
    await db.use({ namespace: ns });

    await db.query(`DEFINE DATABASE IF NOT EXISTS ${dbName};`);
    await db.use({ namespace: ns, database: dbName });

    console.log('✅ Connected to SurrealDB');
    await runSeed();

  } catch (err: any) {
    console.error('❌ DB ERROR:', err.message || err);
    if (err.details) console.error('Details:', err.details);
    process.exit(1);
  }
}
export { db };
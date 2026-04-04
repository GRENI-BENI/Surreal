import { Surreal } from 'surrealdb';
import dotenv from 'dotenv';
dotenv.config();

export const db = new Surreal();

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
    console.log('🔑 Signed in successfully');

    await db.use({
      namespace: String(ns),
      database: String(dbName),
    });

    console.log('✅ Connected to SurrealDB');
  } catch (err: any) {
    // Детальніший лог помилки
    console.error('❌ DB ERROR:', err.message || err);
    if (err.details) console.error('Details:', err.details);
    process.exit(1);
  }
}
import { Surreal } from 'surrealdb';
import dotenv from 'dotenv';
dotenv.config();

export const db = new Surreal();

export async function connectDB() {
  try {
    const url = process.env.SURREAL_URL || 'ws://127.0.0.1:8000/rpc';
    await db.connect(url);
    await db.signin({
      username: process.env.SURREAL_USER || 'root',
      password: process.env.SURREAL_PASSWORD || 'root',
    });
    await db.use({
      namespace: process.env.SURREAL_NS || 'recipe_platform',
      database: process.env.SURREAL_DB || 'recipe_platform',
    });
    console.log('Connected to SurrealDB');
  } catch (err) {
    console.error('Failed to connect to SurrealDB', err);
    process.exit(1);
  }
}

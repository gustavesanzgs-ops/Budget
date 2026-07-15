import { createClient } from '@libsql/client';
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(__dirname, 'schema.sql');

const url = process.env.TURSO_DATABASE_URL || `file:${path.join(__dirname, '..', '..', 'data', 'budget.db')}`;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (url.startsWith('file:')) {
  fs.mkdirSync(path.dirname(url.slice('file:'.length)), { recursive: true });
}

const db = createClient(authToken ? { url, authToken } : { url });

const schema = fs.readFileSync(schemaPath, 'utf-8');
await db.executeMultiple(schema);

const transactionColumns = (await db.execute(`PRAGMA table_info(transactions)`)).rows.map((c) => c.name);
if (!transactionColumns.includes('is_transfer')) {
  await db.execute(`ALTER TABLE transactions ADD COLUMN is_transfer INTEGER NOT NULL DEFAULT 0`);
}
if (!transactionColumns.includes('transfer_group_id')) {
  await db.execute(`ALTER TABLE transactions ADD COLUMN transfer_group_id TEXT`);
}

export default db;

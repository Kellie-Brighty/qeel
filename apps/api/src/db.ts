import postgres from 'postgres';
import { DATABASE_URL } from './env.js';

export const sql = DATABASE_URL ? postgres(DATABASE_URL) : null;

export async function migrate() {
  if (!sql) return;
  await sql`
    CREATE TABLE IF NOT EXISTS alert_subscriptions (
      id SERIAL PRIMARY KEY,
      account_address TEXT NOT NULL,
      chain TEXT NOT NULL,
      contact_type TEXT NOT NULL CHECK (contact_type IN ('email', 'push')),
      contact_value TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (account_address, chain, contact_type, contact_value)
    )
  `;
}

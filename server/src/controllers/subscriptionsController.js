import db from '../db/connection.js';
import { toLocalDateString } from '../utils/date.js';

export async function listSubscriptions(req, res) {
  const subs = (
    await db.execute(
      `SELECT s.*, a.name AS account_name, b.name AS bank_name, b.color AS bank_color,
        c.name AS category_name, c.color AS category_color
       FROM subscriptions s
       JOIN accounts a ON a.id = s.account_id
       JOIN banks b ON b.id = a.bank_id
       LEFT JOIN categories c ON c.id = s.category_id
       ORDER BY s.status, s.next_due_date`
    )
  ).rows;
  res.json(subs);
}

export async function createSubscription(req, res) {
  const { name, amount, frequency, next_due_date, account_id, category_id, last_verified_at } = req.body;
  if (!name || !amount || !account_id) {
    return res.status(400).json({ error: 'name, amount et account_id sont requis' });
  }
  const info = await db.execute({
    sql: `INSERT INTO subscriptions (name, amount, frequency, next_due_date, account_id, category_id, last_verified_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    args: [
      name,
      amount,
      frequency || 'monthly',
      next_due_date || null,
      account_id,
      category_id || null,
      last_verified_at || toLocalDateString(new Date()),
    ],
  });
  res
    .status(201)
    .json(
      (await db.execute({ sql: `SELECT * FROM subscriptions WHERE id = ?`, args: [info.lastInsertRowid] })).rows[0]
    );
}

export async function updateSubscription(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM subscriptions WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Abonnement introuvable' });
  const { name, amount, frequency, next_due_date, account_id, category_id, last_verified_at, status } = req.body;
  await db.execute({
    sql: `UPDATE subscriptions SET name = ?, amount = ?, frequency = ?, next_due_date = ?, account_id = ?,
      category_id = ?, last_verified_at = ?, status = ? WHERE id = ?`,
    args: [
      name ?? existing.name,
      amount ?? existing.amount,
      frequency ?? existing.frequency,
      next_due_date ?? existing.next_due_date,
      account_id ?? existing.account_id,
      category_id !== undefined ? category_id : existing.category_id,
      last_verified_at ?? existing.last_verified_at,
      status ?? existing.status,
      id,
    ],
  });
  res.json((await db.execute({ sql: `SELECT * FROM subscriptions WHERE id = ?`, args: [id] })).rows[0]);
}

export async function deleteSubscription(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM subscriptions WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Abonnement introuvable' });
  await db.execute({ sql: `DELETE FROM subscriptions WHERE id = ?`, args: [id] });
  res.status(204).end();
}

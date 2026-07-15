import db from '../db/connection.js';

export async function listGoals(req, res) {
  res.json(
    (
      await db.execute(
        `SELECT g.*, a.name AS account_name FROM savings_goals g
         LEFT JOIN accounts a ON a.id = g.account_id ORDER BY g.created_at DESC`
      )
    ).rows
  );
}

export async function createGoal(req, res) {
  const { name, target_amount, current_amount, target_date, account_id, color } = req.body;
  if (!name || !target_amount) return res.status(400).json({ error: 'name et target_amount sont requis' });
  const info = await db.execute({
    sql: `INSERT INTO savings_goals (name, target_amount, current_amount, target_date, account_id, color)
       VALUES (?, ?, ?, ?, ?, ?)`,
    args: [
      name,
      target_amount,
      current_amount || 0,
      target_date || null,
      account_id || null,
      color || '#22c55e',
    ],
  });
  res
    .status(201)
    .json(
      (await db.execute({ sql: `SELECT * FROM savings_goals WHERE id = ?`, args: [info.lastInsertRowid] })).rows[0]
    );
}

export async function updateGoal(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM savings_goals WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Objectif introuvable' });
  const { name, target_amount, current_amount, target_date, account_id, color } = req.body;
  await db.execute({
    sql: `UPDATE savings_goals SET name = ?, target_amount = ?, current_amount = ?, target_date = ?, account_id = ?, color = ? WHERE id = ?`,
    args: [
      name ?? existing.name,
      target_amount ?? existing.target_amount,
      current_amount ?? existing.current_amount,
      target_date ?? existing.target_date,
      account_id !== undefined ? account_id : existing.account_id,
      color ?? existing.color,
      id,
    ],
  });
  res.json((await db.execute({ sql: `SELECT * FROM savings_goals WHERE id = ?`, args: [id] })).rows[0]);
}

export async function deleteGoal(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM savings_goals WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Objectif introuvable' });
  await db.execute({ sql: `DELETE FROM savings_goals WHERE id = ?`, args: [id] });
  res.status(204).end();
}

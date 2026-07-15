import db from '../db/connection.js';

export async function listBanks(req, res) {
  const banks = (await db.execute(`SELECT * FROM banks ORDER BY name`)).rows;
  const withBalance = await Promise.all(
    banks.map(async (b) => {
      const row = (
        await db.execute({
          sql: `
            SELECT a.bank_id, COALESCE(SUM(a.initial_balance), 0) + COALESCE((
              SELECT SUM(t.amount) FROM transactions t
              JOIN accounts a2 ON a2.id = t.account_id
              WHERE a2.bank_id = a.bank_id
            ), 0) AS balance
            FROM accounts a WHERE a.bank_id = ? GROUP BY a.bank_id
          `,
          args: [b.id],
        })
      ).rows[0];
      return { ...b, balance: row ? row.balance : 0 };
    })
  );
  res.json(withBalance);
}

export async function createBank(req, res) {
  const { name, color, icon } = req.body;
  if (!name) return res.status(400).json({ error: 'Le nom est requis' });
  const info = await db.execute({
    sql: `INSERT INTO banks (name, color, icon) VALUES (?, ?, ?)`,
    args: [name, color || '#6366f1', icon || 'landmark'],
  });
  const bank = (
    await db.execute({ sql: `SELECT * FROM banks WHERE id = ?`, args: [info.lastInsertRowid] })
  ).rows[0];
  res.status(201).json(bank);
}

export async function updateBank(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM banks WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Banque introuvable' });
  const { name, color, icon } = req.body;
  await db.execute({
    sql: `UPDATE banks SET name = ?, color = ?, icon = ? WHERE id = ?`,
    args: [name ?? existing.name, color ?? existing.color, icon ?? existing.icon, id],
  });
  res.json((await db.execute({ sql: `SELECT * FROM banks WHERE id = ?`, args: [id] })).rows[0]);
}

export async function deleteBank(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM banks WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Banque introuvable' });
  await db.execute({ sql: `DELETE FROM banks WHERE id = ?`, args: [id] });
  res.status(204).end();
}

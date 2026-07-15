import db from '../db/connection.js';

const balanceSubquery = `COALESCE((SELECT SUM(t.amount) FROM transactions t WHERE t.account_id = accounts.id), 0)`;

export async function listAccounts(req, res) {
  const { bank_id } = req.query;
  let query = `
    SELECT accounts.*, banks.name AS bank_name, banks.color AS bank_color,
      accounts.initial_balance + ${balanceSubquery} AS balance
    FROM accounts JOIN banks ON banks.id = accounts.bank_id
  `;
  const params = [];
  if (bank_id) {
    query += ` WHERE accounts.bank_id = ?`;
    params.push(bank_id);
  }
  query += ` ORDER BY banks.name, accounts.name`;
  res.json((await db.execute({ sql: query, args: params })).rows);
}

export async function getAccount(req, res) {
  const account = (
    await db.execute({
      sql: `SELECT accounts.*, banks.name AS bank_name, banks.color AS bank_color,
        accounts.initial_balance + ${balanceSubquery} AS balance
       FROM accounts JOIN banks ON banks.id = accounts.bank_id
       WHERE accounts.id = ?`,
      args: [req.params.id],
    })
  ).rows[0];
  if (!account) return res.status(404).json({ error: 'Compte introuvable' });
  res.json(account);
}

export async function createAccount(req, res) {
  const { bank_id, name, type, initial_balance } = req.body;
  if (!bank_id || !name) return res.status(400).json({ error: 'bank_id et name sont requis' });
  const info = await db.execute({
    sql: `INSERT INTO accounts (bank_id, name, type, initial_balance) VALUES (?, ?, ?, ?)`,
    args: [bank_id, name, type || 'checking', initial_balance || 0],
  });
  res
    .status(201)
    .json((await db.execute({ sql: `SELECT * FROM accounts WHERE id = ?`, args: [info.lastInsertRowid] })).rows[0]);
}

export async function updateAccount(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM accounts WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Compte introuvable' });
  const { name, type, initial_balance, bank_id } = req.body;
  await db.execute({
    sql: `UPDATE accounts SET name = ?, type = ?, initial_balance = ?, bank_id = ? WHERE id = ?`,
    args: [
      name ?? existing.name,
      type ?? existing.type,
      initial_balance ?? existing.initial_balance,
      bank_id ?? existing.bank_id,
      id,
    ],
  });
  res.json((await db.execute({ sql: `SELECT * FROM accounts WHERE id = ?`, args: [id] })).rows[0]);
}

export async function deleteAccount(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM accounts WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Compte introuvable' });
  await db.execute({ sql: `DELETE FROM accounts WHERE id = ?`, args: [id] });
  res.status(204).end();
}

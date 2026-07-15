import { randomUUID } from 'node:crypto';
import db from '../db/connection.js';
import { parse } from 'csv-parse/sync';
import { guessCategoryId, categorizeUncategorized } from '../services/categorization.js';
import { detectRecurringTransactions } from '../services/recurrenceDetector.js';

export async function listTransactions(req, res) {
  const { account_id, category_id, bank_id, from, to, search, uncategorized, limit, offset } = req.query;
  let query = `
    SELECT t.*, a.name AS account_name, a.bank_id, b.name AS bank_name, b.color AS bank_color,
      c.name AS category_name, c.color AS category_color, c.icon AS category_icon
    FROM transactions t
    JOIN accounts a ON a.id = t.account_id
    JOIN banks b ON b.id = a.bank_id
    LEFT JOIN categories c ON c.id = t.category_id
    WHERE 1=1
  `;
  const params = [];
  if (account_id) {
    query += ` AND t.account_id = ?`;
    params.push(account_id);
  }
  if (bank_id) {
    query += ` AND a.bank_id = ?`;
    params.push(bank_id);
  }
  if (category_id) {
    query += ` AND t.category_id = ?`;
    params.push(category_id);
  }
  if (uncategorized === 'true') {
    query += ` AND t.category_id IS NULL`;
  }
  if (from) {
    query += ` AND t.date >= ?`;
    params.push(from);
  }
  if (to) {
    query += ` AND t.date <= ?`;
    params.push(to);
  }
  if (search) {
    query += ` AND t.label LIKE ?`;
    params.push(`%${search}%`);
  }
  query += ` ORDER BY t.date DESC, t.id DESC`;
  if (limit) {
    query += ` LIMIT ?`;
    params.push(Number(limit));
    if (offset) {
      query += ` OFFSET ?`;
      params.push(Number(offset));
    }
  }
  res.json((await db.execute({ sql: query, args: params })).rows);
}

export async function createTransaction(req, res) {
  const { account_id, date, label, amount, category_id, notes, is_transfer } = req.body;
  if (!account_id || !date || !label || amount === undefined) {
    return res.status(400).json({ error: 'account_id, date, label, amount sont requis' });
  }
  const finalCategoryId = category_id ?? (await guessCategoryId(label));
  const info = await db.execute({
    sql: `INSERT INTO transactions (account_id, date, label, amount, category_id, notes, is_transfer) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    args: [account_id, date, label, amount, finalCategoryId, notes || null, is_transfer ? 1 : 0],
  });
  res
    .status(201)
    .json(
      (await db.execute({ sql: `SELECT * FROM transactions WHERE id = ?`, args: [info.lastInsertRowid] })).rows[0]
    );
}

export async function updateTransaction(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM transactions WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Transaction introuvable' });
  const { account_id, date, label, amount, category_id, notes, is_transfer } = req.body;
  await db.execute({
    sql: `UPDATE transactions SET account_id = ?, date = ?, label = ?, amount = ?, category_id = ?, notes = ?, is_transfer = ? WHERE id = ?`,
    args: [
      account_id ?? existing.account_id,
      date ?? existing.date,
      label ?? existing.label,
      amount ?? existing.amount,
      category_id !== undefined ? category_id : existing.category_id,
      notes !== undefined ? notes : existing.notes,
      is_transfer !== undefined ? (is_transfer ? 1 : 0) : existing.is_transfer,
      id,
    ],
  });
  res.json((await db.execute({ sql: `SELECT * FROM transactions WHERE id = ?`, args: [id] })).rows[0]);
}

export async function deleteTransaction(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM transactions WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Transaction introuvable' });
  if (existing.transfer_group_id) {
    await db.execute({
      sql: `DELETE FROM transactions WHERE transfer_group_id = ?`,
      args: [existing.transfer_group_id],
    });
  } else {
    await db.execute({ sql: `DELETE FROM transactions WHERE id = ?`, args: [id] });
  }
  res.status(204).end();
}

export async function createTransfer(req, res) {
  const { from_account_id, to_account_id, amount, date, label, notes } = req.body;
  if (!from_account_id || !to_account_id || !amount || !date) {
    return res.status(400).json({ error: 'from_account_id, to_account_id, amount, date sont requis' });
  }
  if (String(from_account_id) === String(to_account_id)) {
    return res.status(400).json({ error: 'Les comptes source et destination doivent être différents' });
  }
  const absAmount = Math.abs(Number(amount));
  const groupId = randomUUID();

  const accounts = (
    await db.execute({ sql: `SELECT id, name FROM accounts WHERE id IN (?, ?)`, args: [from_account_id, to_account_id] })
  ).rows;
  const fromName = accounts.find((a) => String(a.id) === String(from_account_id))?.name || '';
  const toName = accounts.find((a) => String(a.id) === String(to_account_id))?.name || '';

  const insertSql = `INSERT INTO transactions (account_id, date, label, amount, category_id, notes, is_transfer, transfer_group_id) VALUES (?, ?, ?, ?, NULL, ?, 1, ?)`;

  const tx = await db.transaction('write');
  try {
    await tx.execute({
      sql: insertSql,
      args: [from_account_id, date, label || `Virement vers ${toName}`, -absAmount, notes || null, groupId],
    });
    await tx.execute({
      sql: insertSql,
      args: [to_account_id, date, label || `Virement depuis ${fromName}`, absAmount, notes || null, groupId],
    });
    await tx.commit();
  } catch (err) {
    await tx.rollback();
    throw err;
  }

  const legs = (
    await db.execute({ sql: `SELECT * FROM transactions WHERE transfer_group_id = ?`, args: [groupId] })
  ).rows;
  res.status(201).json({ transferGroupId: groupId, legs });
}

export async function bulkCategorize(req, res) {
  const count = await categorizeUncategorized();
  const recurring = await detectRecurringTransactions();
  res.json({ categorized: count, recurringFlagged: recurring });
}

export function previewImport(req, res) {
  if (!req.file) return res.status(400).json({ error: 'Fichier CSV requis' });
  const delimiter = req.body.delimiter || ',';
  const content = req.file.buffer.toString('utf-8');
  const records = parse(content, {
    columns: false,
    skip_empty_lines: true,
    delimiter,
    relax_column_count: true,
  });
  const headers = records[0] || [];
  const rows = records.slice(1, 11); // preview first 10 rows
  res.json({ headers, rows, totalRows: records.length - 1 });
}

export async function confirmImport(req, res) {
  if (!req.file) return res.status(400).json({ error: 'Fichier CSV requis' });
  const { account_id, mapping, delimiter, dateFormat, hasHeader, amountSign } = req.body;
  const parsedMapping = typeof mapping === 'string' ? JSON.parse(mapping) : mapping;
  if (!account_id || !parsedMapping) {
    return res.status(400).json({ error: 'account_id et mapping sont requis' });
  }

  const content = req.file.buffer.toString('utf-8');
  const records = parse(content, {
    columns: false,
    skip_empty_lines: true,
    delimiter: delimiter || ',',
    relax_column_count: true,
  });
  const dataRows = hasHeader === 'false' ? records : records.slice(1);

  const insertSql = `INSERT INTO transactions (account_id, date, label, amount, category_id, notes) VALUES (?, ?, ?, ?, ?, ?)`;

  let imported = 0;
  const tx = await db.transaction('write');
  try {
    for (const row of dataRows) {
      const rawDate = row[parsedMapping.date];
      const label = row[parsedMapping.label];
      let amount = parseFloat(String(row[parsedMapping.amount]).replace(',', '.').replace(/\s/g, ''));
      if (isNaN(amount) || !rawDate || !label) continue;

      if (parsedMapping.debitCredit === 'separate' && parsedMapping.debitColumn !== undefined) {
        const debit = parseFloat(String(row[parsedMapping.debitColumn]).replace(',', '.') || '0');
        const credit = parseFloat(String(row[parsedMapping.creditColumn]).replace(',', '.') || '0');
        amount = (credit || 0) - (debit || 0);
      } else if (amountSign === 'invert') {
        amount = -amount;
      }

      const date = normalizeDate(rawDate);
      const categoryId = await guessCategoryId(label);
      await tx.execute({ sql: insertSql, args: [account_id, date, label.trim(), amount, categoryId, null] });
      imported++;
    }
    await tx.commit();
  } catch (err) {
    await tx.rollback();
    throw err;
  }

  res.json({ imported });
}

function normalizeDate(raw) {
  const s = raw.trim();
  // already ISO
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  // dd/mm/yyyy or dd-mm-yyyy
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (m) {
    let [, d, mo, y] = m;
    if (y.length === 2) y = `20${y}`;
    return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return s;
}

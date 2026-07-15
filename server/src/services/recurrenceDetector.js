import db from '../db/connection.js';

function normalizeLabel(label) {
  return label
    .toLowerCase()
    .replace(/[0-9]/g, '')
    .replace(/[^a-z\s]/g, '')
    .trim();
}

// Groups expense transactions by account + normalized label. If a group appears
// in 3+ distinct months with a stable amount (within 8%), flags them as recurring.
export async function detectRecurringTransactions() {
  const rows = (
    await db.execute(`SELECT id, account_id, label, amount, date FROM transactions WHERE amount < 0`)
  ).rows;

  const groups = new Map();
  for (const row of rows) {
    const key = `${row.account_id}::${normalizeLabel(row.label)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }

  const tx = await db.transaction('write');
  let flagged = 0;
  try {
    await tx.execute(`UPDATE transactions SET is_recurring = 0`);
    for (const rows of groups.values()) {
      if (rows.length < 3) continue;
      const months = new Set(rows.map((r) => r.date.slice(0, 7)));
      if (months.size < 3) continue;
      const avg = rows.reduce((s, r) => s + Math.abs(r.amount), 0) / rows.length;
      const stable = rows.every((r) => Math.abs(Math.abs(r.amount) - avg) / avg < 0.08);
      if (!stable) continue;
      for (const r of rows) {
        await tx.execute({ sql: `UPDATE transactions SET is_recurring = 1 WHERE id = ?`, args: [r.id] });
        flagged++;
      }
    }
    await tx.commit();
  } catch (err) {
    await tx.rollback();
    throw err;
  }

  return flagged;
}

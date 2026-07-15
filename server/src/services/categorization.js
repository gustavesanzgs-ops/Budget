import db from '../db/connection.js';

let cachedRules = null;

export function invalidateRulesCache() {
  cachedRules = null;
}

async function getRules() {
  if (!cachedRules) {
    const rows = (
      await db.execute(`SELECT ck.keyword, ck.category_id
         FROM category_keywords ck`)
    ).rows;
    cachedRules = rows.map((r) => ({ ...r, keyword: r.keyword.toLowerCase() }));
  }
  return cachedRules;
}

export async function guessCategoryId(label) {
  const norm = label.toLowerCase();
  const rules = await getRules();
  const match = rules.find((r) => norm.includes(r.keyword));
  return match ? match.category_id : null;
}

export async function categorizeUncategorized() {
  const uncategorized = (
    await db.execute(`SELECT id, label FROM transactions WHERE category_id IS NULL`)
  ).rows;

  let count = 0;
  const tx = await db.transaction('write');
  try {
    for (const row of uncategorized) {
      const categoryId = await guessCategoryId(row.label);
      if (categoryId) {
        await tx.execute({ sql: `UPDATE transactions SET category_id = ? WHERE id = ?`, args: [categoryId, row.id] });
        count++;
      }
    }
    await tx.commit();
  } catch (err) {
    await tx.rollback();
    throw err;
  }
  return count;
}

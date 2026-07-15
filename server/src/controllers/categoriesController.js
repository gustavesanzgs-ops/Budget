import db from '../db/connection.js';
import { invalidateRulesCache } from '../services/categorization.js';

export async function listCategories(req, res) {
  const categories = (await db.execute(`SELECT * FROM categories ORDER BY type, name`)).rows;
  const withKeywords = await Promise.all(
    categories.map(async (c) => {
      const keywords = (
        await db.execute({ sql: `SELECT keyword FROM category_keywords WHERE category_id = ?`, args: [c.id] })
      ).rows.map((k) => k.keyword);
      return { ...c, keywords };
    })
  );
  res.json(withKeywords);
}

export async function createCategory(req, res) {
  const { name, icon, color, type, keywords } = req.body;
  if (!name) return res.status(400).json({ error: 'Le nom est requis' });
  const info = await db.execute({
    sql: `INSERT INTO categories (name, icon, color, type) VALUES (?, ?, ?, ?)`,
    args: [name, icon || 'tag', color || '#6366f1', type || 'expense'],
  });
  const categoryId = info.lastInsertRowid;
  if (Array.isArray(keywords)) {
    for (const kw of keywords) {
      await db.execute({
        sql: `INSERT INTO category_keywords (category_id, keyword) VALUES (?, ?)`,
        args: [categoryId, kw.toLowerCase().trim()],
      });
    }
  }
  invalidateRulesCache();
  res
    .status(201)
    .json((await db.execute({ sql: `SELECT * FROM categories WHERE id = ?`, args: [categoryId] })).rows[0]);
}

export async function updateCategory(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM categories WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Catégorie introuvable' });
  const { name, icon, color, type, keywords } = req.body;
  await db.execute({
    sql: `UPDATE categories SET name = ?, icon = ?, color = ?, type = ? WHERE id = ?`,
    args: [name ?? existing.name, icon ?? existing.icon, color ?? existing.color, type ?? existing.type, id],
  });
  if (Array.isArray(keywords)) {
    await db.execute({ sql: `DELETE FROM category_keywords WHERE category_id = ?`, args: [id] });
    for (const kw of keywords) {
      await db.execute({
        sql: `INSERT INTO category_keywords (category_id, keyword) VALUES (?, ?)`,
        args: [id, kw.toLowerCase().trim()],
      });
    }
  }
  invalidateRulesCache();
  res.json((await db.execute({ sql: `SELECT * FROM categories WHERE id = ?`, args: [id] })).rows[0]);
}

export async function deleteCategory(req, res) {
  const { id } = req.params;
  const existing = (await db.execute({ sql: `SELECT * FROM categories WHERE id = ?`, args: [id] })).rows[0];
  if (!existing) return res.status(404).json({ error: 'Catégorie introuvable' });
  await db.execute({ sql: `DELETE FROM categories WHERE id = ?`, args: [id] });
  invalidateRulesCache();
  res.status(204).end();
}

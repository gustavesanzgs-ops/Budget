import db from '../db/connection.js';
import { toLocalMonthString } from '../utils/date.js';

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function monthRange(month) {
  // month = 'YYYY-MM'
  const start = `${month}-01`;
  const [y, m] = month.split('-').map(Number);
  const endDate = new Date(y, m, 0).getDate();
  const end = `${month}-${String(endDate).padStart(2, '0')}`;
  return { start, end };
}

function currentMonth() {
  return toLocalMonthString(new Date());
}

function lastNMonths(n) {
  const months = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(toLocalMonthString(d));
  }
  return months;
}

export async function getSummary(month = currentMonth()) {
  const { start, end } = monthRange(month);

  const totals = (
    await db.execute({
      sql: `SELECT
        COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0) AS income,
        COALESCE(SUM(CASE WHEN amount < 0 THEN -amount ELSE 0 END), 0) AS expense
       FROM transactions WHERE date BETWEEN ? AND ? AND is_transfer = 0`,
      args: [start, end],
    })
  ).rows[0];

  const totalBalance = (
    await db.execute(
      `SELECT COALESCE(SUM(a.initial_balance), 0) + COALESCE((SELECT SUM(amount) FROM transactions), 0) AS balance
       FROM accounts a`
    )
  ).rows[0];

  const byBank = (
    await db.execute(
      `SELECT b.id, b.name, b.color,
        SUM(a.initial_balance) + COALESCE((
          SELECT SUM(t.amount) FROM transactions t JOIN accounts a2 ON a2.id = t.account_id WHERE a2.bank_id = b.id
        ), 0) AS balance
       FROM banks b JOIN accounts a ON a.bank_id = b.id
       GROUP BY b.id ORDER BY b.name`
    )
  ).rows;

  const byAccount = (
    await db.execute(
      `SELECT a.id, a.name, a.type, b.name AS bank_name, b.color AS bank_color,
        a.initial_balance + COALESCE((SELECT SUM(t.amount) FROM transactions t WHERE t.account_id = a.id), 0) AS balance
       FROM accounts a JOIN banks b ON b.id = a.bank_id
       ORDER BY b.name, a.name`
    )
  ).rows;

  return {
    month,
    income: round2(totals.income),
    expense: round2(totals.expense),
    net: round2(totals.income - totals.expense),
    totalBalance: round2(totalBalance.balance),
    byBank: byBank.map((b) => ({ ...b, balance: round2(b.balance) })),
    byAccount: byAccount.map((a) => ({ ...a, balance: round2(a.balance) })),
  };
}

export async function getCategoryBreakdown(month = currentMonth()) {
  const { start, end } = monthRange(month);
  const rows = (
    await db.execute({
      sql: `SELECT c.id, c.name, c.color, c.icon, SUM(-t.amount) AS total
       FROM transactions t JOIN categories c ON c.id = t.category_id
       WHERE t.date BETWEEN ? AND ? AND t.amount < 0 AND t.is_transfer = 0
       GROUP BY c.id ORDER BY total DESC`,
      args: [start, end],
    })
  ).rows;
  return rows.map((r) => ({ ...r, total: round2(r.total) }));
}

export async function getBalanceTrend(months = 6) {
  const monthList = lastNMonths(months);
  const baseBalance = (await db.execute(`SELECT COALESCE(SUM(initial_balance), 0) AS b FROM accounts`)).rows[0].b;

  const result = [];
  for (const month of monthList) {
    const { end } = monthRange(month);
    const delta = (
      await db.execute({ sql: `SELECT COALESCE(SUM(amount), 0) AS s FROM transactions WHERE date <= ?`, args: [end] })
    ).rows[0].s;
    result.push({ month, balance: round2(baseBalance + delta) });
  }
  return result;
}

export async function getMonthComparison(months = 6) {
  const monthList = lastNMonths(months);
  const rows = [];
  for (const month of monthList) {
    const { start, end } = monthRange(month);
    const totals = (
      await db.execute({
        sql: `SELECT
          COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0) AS income,
          COALESCE(SUM(CASE WHEN amount < 0 THEN -amount ELSE 0 END), 0) AS expense
         FROM transactions WHERE date BETWEEN ? AND ? AND is_transfer = 0`,
        args: [start, end],
      })
    ).rows[0];
    rows.push({
      month,
      income: round2(totals.income),
      expense: round2(totals.expense),
      net: round2(totals.income - totals.expense),
    });
  }
  return rows.map((row, i) => {
    const prev = rows[i - 1];
    const evolution = prev && prev.expense > 0 ? ((row.expense - prev.expense) / prev.expense) * 100 : null;
    return { ...row, evolutionPct: evolution === null ? null : round2(evolution) };
  });
}

export async function getTopExpenses(month = currentMonth(), limit = 5) {
  const { start, end } = monthRange(month);
  return (
    await db.execute({
      sql: `SELECT t.*, c.name AS category_name, c.color AS category_color, a.name AS account_name
       FROM transactions t
       LEFT JOIN categories c ON c.id = t.category_id
       JOIN accounts a ON a.id = t.account_id
       WHERE t.date BETWEEN ? AND ? AND t.amount < 0 AND t.is_transfer = 0
       ORDER BY t.amount ASC LIMIT ?`,
      args: [start, end, limit],
    })
  ).rows;
}

export async function getInsights() {
  const month = currentMonth();
  const insights = [];

  // 1. Anomalies de dépenses par catégorie (mois courant vs moyenne des 3 mois précédents)
  const prevMonths = lastNMonths(4).slice(0, 3);
  const currentBreakdown = await getCategoryBreakdown(month);
  for (const cat of currentBreakdown) {
    const prevTotals = [];
    for (const m of prevMonths) {
      const { start, end } = monthRange(m);
      const row = (
        await db.execute({
          sql: `SELECT COALESCE(SUM(-amount), 0) AS total FROM transactions
           WHERE category_id = ? AND date BETWEEN ? AND ? AND amount < 0 AND is_transfer = 0`,
          args: [cat.id, start, end],
        })
      ).rows[0];
      prevTotals.push(row.total);
    }
    const avgPrev = prevTotals.reduce((a, b) => a + b, 0) / prevTotals.length;
    if (avgPrev > 10 && cat.total > avgPrev * 1.2) {
      const pct = Math.round(((cat.total - avgPrev) / avgPrev) * 100);
      insights.push({
        type: 'anomaly',
        severity: pct > 50 ? 'high' : 'medium',
        message: `Tu as dépensé ${pct}% de plus en ${cat.name} ce mois-ci (${cat.total.toFixed(2)} € contre ${avgPrev.toFixed(2)} € en moyenne).`,
        categoryId: cat.id,
      });
    }
  }

  // 2. Abonnements peu vérifiés (> 90 jours)
  const staleSubs = (
    await db.execute(
      `SELECT * FROM subscriptions WHERE status = 'active' AND (last_verified_at IS NULL OR julianday('now') - julianday(last_verified_at) > 90)`
    )
  ).rows;
  for (const sub of staleSubs) {
    insights.push({
      type: 'stale_subscription',
      severity: 'medium',
      message: `L'abonnement "${sub.name}" (${sub.amount} €/${sub.frequency === 'monthly' ? 'mois' : sub.frequency === 'yearly' ? 'an' : 'semaine'}) n'a pas été vérifié depuis plus de 90 jours. Est-il toujours utile ?`,
      subscriptionId: sub.id,
    });
  }

  // 3. Doublons potentiels (plusieurs services du même type, ex: streaming vidéo)
  const SERVICE_GROUPS = [
    { label: 'streaming vidéo', keywords: ['netflix', 'disney', 'amazon prime', 'canal+', 'hbo', 'apple tv'] },
    { label: 'streaming musique', keywords: ['spotify', 'deezer', 'apple music', 'youtube music'] },
    { label: 'salle de sport', keywords: ['basic fit', 'fitness park', 'neoness', 'salle de sport'] },
  ];
  const activeSubs = (await db.execute(`SELECT * FROM subscriptions WHERE status = 'active'`)).rows;
  for (const group of SERVICE_GROUPS) {
    const matches = activeSubs.filter((s) =>
      group.keywords.some((kw) => s.name.toLowerCase().includes(kw))
    );
    if (matches.length > 1) {
      const total = matches.reduce((sum, s) => sum + s.amount, 0);
      insights.push({
        type: 'duplicate_subscription',
        severity: 'low',
        message: `Tu as ${matches.length} abonnements de ${group.label} actifs (${matches.map((m) => m.name).join(', ')}), pour ${round2(total)} €/mois cumulés. Un doublon possible ?`,
        subscriptionIds: matches.map((m) => m.id),
      });
    }
  }

  // 4. Reste à vivre = revenus du mois - abonnements (équivalent mensuel) - dépenses essentielles moyennes
  const summary = await getSummary(month);
  const monthlySubsCost = (await db.execute(`SELECT amount, frequency FROM subscriptions WHERE status = 'active'`)).rows.reduce(
    (sum, s) => {
      if (s.frequency === 'monthly') return sum + s.amount;
      if (s.frequency === 'yearly') return sum + s.amount / 12;
      if (s.frequency === 'weekly') return sum + s.amount * 4.33;
      return sum;
    },
    0
  );

  const essentialCategories = (
    await db.execute(`SELECT id FROM categories WHERE name IN ('Logement', 'Santé', 'Assurance')`)
  ).rows.map((c) => c.id);

  let essentialSpent = 0;
  if (essentialCategories.length) {
    const { start, end } = monthRange(month);
    const placeholders = essentialCategories.map(() => '?').join(',');
    const row = (
      await db.execute({
        sql: `SELECT COALESCE(SUM(-amount), 0) AS total FROM transactions
         WHERE category_id IN (${placeholders}) AND date BETWEEN ? AND ? AND amount < 0 AND is_transfer = 0`,
        args: [...essentialCategories, start, end],
      })
    ).rows[0];
    essentialSpent = row.total;
  }

  const resteAVivre = summary.income - monthlySubsCost - essentialSpent;

  return {
    insights,
    resteAVivre: {
      income: summary.income,
      fixedSubscriptions: round2(monthlySubsCost),
      essentialExpenses: round2(essentialSpent),
      remaining: round2(resteAVivre),
    },
  };
}

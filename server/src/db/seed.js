import { randomUUID } from 'node:crypto';
import db from './connection.js';
import { detectRecurringTransactions } from '../services/recurrenceDetector.js';
import { toLocalDateString } from '../utils/date.js';

function rand(min, max) {
  return Math.random() * (max - min) + min;
}
function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}
function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}
function fmtDate(d) {
  return toLocalDateString(d);
}

async function run(sql, args = []) {
  return db.execute({ sql, args });
}

console.log('Réinitialisation de la base...');
await db.executeMultiple(`
  DELETE FROM transactions;
  DELETE FROM subscriptions;
  DELETE FROM savings_goals;
  DELETE FROM category_keywords;
  DELETE FROM categories;
  DELETE FROM accounts;
  DELETE FROM banks;
  DELETE FROM sqlite_sequence;
`);

// ---------- Banks & accounts ----------
const banks = [
  { name: 'BNP Paribas', color: '#00915a', icon: 'landmark' },
  { name: 'Boursorama Banque', color: '#e2001a', icon: 'landmark' },
  { name: 'Revolut', color: '#0666eb', icon: 'wallet' },
];

const bankIds = [];
for (const b of banks) {
  const res = await run(`INSERT INTO banks (name, color, icon) VALUES (?, ?, ?)`, [b.name, b.color, b.icon]);
  bankIds.push(Number(res.lastInsertRowid));
}

async function insertAccount(bankId, name, type, initialBalance) {
  const res = await run(`INSERT INTO accounts (bank_id, name, type, initial_balance) VALUES (?, ?, ?, ?)`, [
    bankId,
    name,
    type,
    initialBalance,
  ]);
  return Number(res.lastInsertRowid);
}

const accounts = {
  bnpCourant: await insertAccount(bankIds[0], 'Compte courant', 'checking', 1800),
  bnpLivretA: await insertAccount(bankIds[0], 'Livret A', 'savings', 4200),
  boursoCourant: await insertAccount(bankIds[1], 'Compte courant', 'checking', 650),
  boursoLDDS: await insertAccount(bankIds[1], 'LDDS', 'savings', 1500),
  revolutCourant: await insertAccount(bankIds[2], 'Compte principal', 'card', 320),
};

// ---------- Categories ----------
const categories = [
  { name: 'Salaire', icon: 'wallet', color: '#22c55e', type: 'income', keywords: ['salaire', 'virement employeur', 'paie'] },
  { name: 'Remboursements', icon: 'rotate-ccw', color: '#84cc16', type: 'income', keywords: ['remboursement', 'cpam', 'mutuelle remb'] },
  { name: 'Alimentation', icon: 'shopping-cart', color: '#f59e0b', type: 'expense', keywords: ['carrefour', 'monoprix', 'leclerc', 'lidl', 'franprix', 'intermarche', 'casino', 'biocoop', 'naturalia'] },
  { name: 'Restaurants', icon: 'utensils', color: '#f97316', type: 'expense', keywords: ['restaurant', 'mcdonald', 'uber eats', 'deliveroo', 'brasserie', 'cafe', 'burger', 'sushi'] },
  { name: 'Transport', icon: 'car', color: '#3b82f6', type: 'expense', keywords: ['sncf', 'ratp', 'uber', 'blablacar', 'total energies', 'navigo', 'autoroute', 'essence'] },
  { name: 'Logement', icon: 'home', color: '#8b5cf6', type: 'expense', keywords: ['loyer', 'edf', 'engie', 'veolia', 'syndic', 'electricite'] },
  { name: 'Loisirs', icon: 'gamepad-2', color: '#ec4899', type: 'expense', keywords: ['cinema', 'fnac spectacles', 'steam', 'playstation', 'concert', 'theatre'] },
  { name: 'Abonnements', icon: 'repeat', color: '#06b6d4', type: 'expense', keywords: ['netflix', 'spotify', 'disney', 'basic fit', 'orange', 'free mobile', 'sfr', 'amazon prime', 'deezer', 'ovh'] },
  { name: 'Santé', icon: 'heart-pulse', color: '#ef4444', type: 'expense', keywords: ['pharmacie', 'medecin', 'dentiste', 'doctolib', 'opticien'] },
  { name: 'Assurance', icon: 'shield', color: '#64748b', type: 'expense', keywords: ['assurance', 'maif', 'macif', 'axa', 'matmut'] },
  { name: 'Shopping', icon: 'shirt', color: '#d946ef', type: 'expense', keywords: ['amazon', 'zara', 'decathlon', 'ikea', 'fnac', 'h&m', 'uniqlo'] },
  { name: 'Voyages', icon: 'plane', color: '#14b8a6', type: 'expense', keywords: ['airbnb', 'booking', 'air france', 'sncf connect', 'easyjet'] },
  { name: 'Autres', icon: 'more-horizontal', color: '#78716c', type: 'expense', keywords: ['divers', 'retrait especes', 'virement'] },
];

const categoryIds = {};
for (const cat of categories) {
  const res = await run(`INSERT INTO categories (name, icon, color, type, is_default) VALUES (?, ?, ?, ?, 1)`, [
    cat.name,
    cat.icon,
    cat.color,
    cat.type,
  ]);
  const id = Number(res.lastInsertRowid);
  categoryIds[cat.name] = id;
  for (const kw of cat.keywords) {
    await run(`INSERT INTO category_keywords (category_id, keyword) VALUES (?, ?)`, [id, kw]);
  }
}

// ---------- Transactions (6 months) ----------
async function insertTx(accountId, date, label, amount, categoryId, notes) {
  await run(`INSERT INTO transactions (account_id, date, label, amount, category_id, notes) VALUES (?, ?, ?, ?, ?, ?)`, [
    accountId,
    date,
    label,
    amount,
    categoryId,
    notes,
  ]);
}
async function insertTransferLeg(accountId, date, label, amount, transferGroupId) {
  await run(
    `INSERT INTO transactions (account_id, date, label, amount, category_id, notes, is_transfer, transfer_group_id) VALUES (?, ?, ?, ?, NULL, NULL, 1, ?)`,
    [accountId, date, label, amount, transferGroupId]
  );
}

const MONTHS = 6;
const today = new Date();
const startMonth = new Date(today.getFullYear(), today.getMonth() - (MONTHS - 1), 1);

const groceryMerchants = ['Carrefour City', 'Monoprix', 'Lidl', 'Franprix', 'Biocoop'];
const restaurantMerchants = ['Le Petit Bistrot', 'McDonald\'s', 'Uber Eats', 'Deliveroo', 'Sushi Shop', 'Brasserie du Coin'];
const transportMerchants = ['SNCF Connect', 'RATP Navigo', 'Uber', 'Total Energies Station'];
const shoppingMerchants = ['Amazon.fr', 'Zara', 'Decathlon', 'Ikea', 'Fnac'];
const leisureMerchants = ['Cinema Pathe', 'Steam Games', 'Fnac Spectacles', 'Concert Live Nation'];
const healthMerchants = ['Pharmacie du Centre', 'Cabinet Dentaire Martin', 'Doctolib - Dr Dupont'];

async function addMonthTransactions(monthIndex, date) {
  const account = accounts.bnpCourant;
  const secondaryAccount = accounts.boursoCourant;
  const revolutAccount = accounts.revolutCourant;

  // Salary - around the 28th
  const salaryDate = new Date(date.getFullYear(), date.getMonth(), 28);
  await insertTx(account, fmtDate(salaryDate), 'Virement Employeur SARL TechCorp', 2850 + randInt(-50, 100), categoryIds['Salaire'], null);

  // Rent - around the 3rd
  const rentDate = new Date(date.getFullYear(), date.getMonth(), 3);
  await insertTx(account, fmtDate(rentDate), 'Prelevement Loyer Appartement', -950, categoryIds['Logement'], null);

  // Utilities
  const edfDate = new Date(date.getFullYear(), date.getMonth(), 8);
  await insertTx(account, fmtDate(edfDate), 'Prelevement EDF Electricite', -(randInt(45, 85)), categoryIds['Logement'], null);

  // Insurance
  const insuranceDate = new Date(date.getFullYear(), date.getMonth(), 5);
  await insertTx(account, fmtDate(insuranceDate), 'Prelevement MAIF Assurance Habitation', -32.5, categoryIds['Assurance'], null);

  // Groceries - ~8 times per month
  for (let i = 0; i < randInt(6, 9); i++) {
    const d = new Date(date.getFullYear(), date.getMonth(), randInt(1, 28));
    await insertTx(
      account,
      fmtDate(d),
      `CB ${pick(groceryMerchants)}`,
      -(rand(15, 75)).toFixed(2) * 1,
      categoryIds['Alimentation'],
      null
    );
  }

  // Restaurants - variable per month, spike in the most recent month for anomaly detection
  const isLastMonth = monthIndex === MONTHS - 1;
  const restaurantCount = isLastMonth ? randInt(9, 12) : randInt(3, 6);
  for (let i = 0; i < restaurantCount; i++) {
    const d = new Date(date.getFullYear(), date.getMonth(), randInt(1, 28));
    await insertTx(
      account,
      fmtDate(d),
      `CB ${pick(restaurantMerchants)}`,
      -(rand(12, 55)).toFixed(2) * 1,
      categoryIds['Restaurants'],
      null
    );
  }

  // Transport
  for (let i = 0; i < randInt(2, 5); i++) {
    const d = new Date(date.getFullYear(), date.getMonth(), randInt(1, 28));
    await insertTx(
      secondaryAccount,
      fmtDate(d),
      `CB ${pick(transportMerchants)}`,
      -(rand(8, 60)).toFixed(2) * 1,
      categoryIds['Transport'],
      null
    );
  }

  // Shopping - occasional
  if (Math.random() > 0.3) {
    const d = new Date(date.getFullYear(), date.getMonth(), randInt(1, 28));
    await insertTx(
      revolutAccount,
      fmtDate(d),
      `CB ${pick(shoppingMerchants)}`,
      -(rand(25, 180)).toFixed(2) * 1,
      categoryIds['Shopping'],
      null
    );
  }

  // Leisure
  if (Math.random() > 0.4) {
    const d = new Date(date.getFullYear(), date.getMonth(), randInt(1, 28));
    await insertTx(
      revolutAccount,
      fmtDate(d),
      `CB ${pick(leisureMerchants)}`,
      -(rand(10, 60)).toFixed(2) * 1,
      categoryIds['Loisirs'],
      null
    );
  }

  // Health - occasional
  if (Math.random() > 0.5) {
    const d = new Date(date.getFullYear(), date.getMonth(), randInt(1, 28));
    const amount = -(rand(20, 90)).toFixed(2) * 1;
    await insertTx(secondaryAccount, fmtDate(d), pick(healthMerchants), amount, categoryIds['Santé'], null);
    // occasional reimbursement a few days later
    if (Math.random() > 0.4) {
      const rd = new Date(d.getFullYear(), d.getMonth(), d.getDate() + randInt(3, 10));
      await insertTx(secondaryAccount, fmtDate(rd), 'Remboursement CPAM', Math.abs(amount) * 0.7, categoryIds['Remboursements'], null);
    }
  }

  // Subscriptions charged monthly (also inserted as subscription records below)
  const subDate = new Date(date.getFullYear(), date.getMonth(), 15);
  await insertTx(account, fmtDate(subDate), 'NETFLIX.COM', -15.99, categoryIds['Abonnements'], null);
  await insertTx(account, fmtDate(subDate), 'SPOTIFY PREMIUM', -10.99, categoryIds['Abonnements'], null);
  await insertTx(secondaryAccount, fmtDate(subDate), 'BASIC FIT ABONNEMENT', -29.99, categoryIds['Abonnements'], null);
  await insertTx(account, fmtDate(subDate), 'FREE MOBILE', -19.99, categoryIds['Abonnements'], null);
  if (monthIndex >= 2) {
    // Disney+ added a couple months in, and possibly forgotten (duplicate streaming)
    await insertTx(account, fmtDate(subDate), 'DISNEY PLUS', -8.99, categoryIds['Abonnements'], null);
  }

  // Cash withdrawal occasionally
  if (Math.random() > 0.5) {
    const d = new Date(date.getFullYear(), date.getMonth(), randInt(1, 28));
    await insertTx(account, fmtDate(d), 'Retrait Especes DAB', -(randInt(20, 100)), categoryIds['Autres'], null);
  }

  // Savings transfer to Livret A (internal transfer, excluded from income/expense stats)
  const saveDate = new Date(date.getFullYear(), date.getMonth(), 29);
  const saveAmount = randInt(100, 300);
  const transferGroupId = randomUUID();
  await insertTransferLeg(account, fmtDate(saveDate), 'Virement vers Livret A', -saveAmount, transferGroupId);
  await insertTransferLeg(accounts.bnpLivretA, fmtDate(saveDate), 'Virement depuis Compte courant', saveAmount, transferGroupId);
}

for (let i = 0; i < MONTHS; i++) {
  const date = new Date(startMonth.getFullYear(), startMonth.getMonth() + i, 1);
  await addMonthTransactions(i, date);
}

// One-off travel expense two months ago
const travelDate = new Date(today.getFullYear(), today.getMonth() - 2, 14);
await insertTx(accounts.revolutCourant, fmtDate(travelDate), 'Airbnb Lisbonne', -420, categoryIds['Voyages'], null);
await insertTx(accounts.revolutCourant, fmtDate(travelDate), 'Air France Vol Lisbonne', -180, categoryIds['Voyages'], null);

// ---------- Subscriptions ----------
async function insertSub(name, amount, frequency, nextDueDate, accountId, categoryId, lastVerifiedAt) {
  await run(
    `INSERT INTO subscriptions (name, amount, frequency, next_due_date, account_id, category_id, last_verified_at, status)
   VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
    [name, amount, frequency, nextDueDate, accountId, categoryId, lastVerifiedAt]
  );
}

function nextMonthDate(day) {
  const d = new Date(today.getFullYear(), today.getMonth() + 1, day);
  return fmtDate(d);
}

await insertSub('Netflix', 15.99, 'monthly', nextMonthDate(15), accounts.bnpCourant, categoryIds['Abonnements'], fmtDate(new Date(today.getFullYear(), today.getMonth() - 1, 10)));
await insertSub('Spotify Premium', 10.99, 'monthly', nextMonthDate(15), accounts.bnpCourant, categoryIds['Abonnements'], fmtDate(new Date(today.getFullYear(), today.getMonth(), 2)));
await insertSub('Basic Fit', 29.99, 'monthly', nextMonthDate(15), accounts.boursoCourant, categoryIds['Abonnements'], fmtDate(new Date(today.getFullYear() - 1, today.getMonth(), 20)));
await insertSub('Free Mobile', 19.99, 'monthly', nextMonthDate(15), accounts.bnpCourant, categoryIds['Abonnements'], fmtDate(new Date(today.getFullYear(), today.getMonth() - 4, 5)));
await insertSub('Disney+', 8.99, 'monthly', nextMonthDate(15), accounts.bnpCourant, categoryIds['Abonnements'], fmtDate(new Date(today.getFullYear(), today.getMonth() - 5, 1)));
await insertSub('Amazon Prime', 69.9, 'yearly', fmtDate(new Date(today.getFullYear() + 1, 2, 1)), accounts.revolutCourant, categoryIds['Abonnements'], fmtDate(new Date(today.getFullYear(), today.getMonth() - 6, 1)));
await insertSub('MAIF Assurance Habitation', 32.5, 'monthly', nextMonthDate(5), accounts.bnpCourant, categoryIds['Assurance'], fmtDate(new Date(today.getFullYear(), today.getMonth() - 1, 5)));

// ---------- Savings goals ----------
async function insertGoal(name, targetAmount, currentAmount, targetDate, accountId, color) {
  await run(
    `INSERT INTO savings_goals (name, target_amount, current_amount, target_date, account_id, color) VALUES (?, ?, ?, ?, ?, ?)`,
    [name, targetAmount, currentAmount, targetDate, accountId, color]
  );
}

await insertGoal('Fonds d\'urgence', 6000, 4200, null, accounts.bnpLivretA, '#22c55e');
await insertGoal('Vacances été 2027', 2000, 850, fmtDate(new Date(today.getFullYear() + 1, 5, 1)), accounts.boursoLDDS, '#0ea5e9');
await insertGoal('Nouvel ordinateur', 1500, 1500, fmtDate(new Date(today.getFullYear(), today.getMonth() + 1, 1)), accounts.boursoLDDS, '#f59e0b');

// ---------- Recurrence detection ----------
const flagged = await detectRecurringTransactions();

console.log(`Base de données initialisée avec succès.`);
console.log(`- ${banks.length} banques`);
console.log(`- ${Object.keys(accounts).length} comptes`);
console.log(`- ${categories.length} catégories`);
console.log(`- ${flagged} transactions récurrentes détectées`);
console.log(`- 7 abonnements, 3 objectifs d'épargne`);

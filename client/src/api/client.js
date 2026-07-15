const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: options.body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    let message = `Erreur ${res.status}`;
    try {
      const data = await res.json();
      message = data.error || message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  if (res.status === 204) return null;
  return res.json();
}

function qs(params = {}) {
  const usable = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  if (!usable.length) return '';
  return '?' + new URLSearchParams(usable).toString();
}

export const api = {
  banks: {
    list: () => request('/banks'),
    create: (data) => request('/banks', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/banks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/banks/${id}`, { method: 'DELETE' }),
  },
  accounts: {
    list: (params) => request(`/accounts${qs(params)}`),
    get: (id) => request(`/accounts/${id}`),
    create: (data) => request('/accounts', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/accounts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/accounts/${id}`, { method: 'DELETE' }),
  },
  categories: {
    list: () => request('/categories'),
    create: (data) => request('/categories', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/categories/${id}`, { method: 'DELETE' }),
  },
  transactions: {
    list: (params) => request(`/transactions${qs(params)}`),
    create: (data) => request('/transactions', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/transactions/${id}`, { method: 'DELETE' }),
    categorize: () => request('/transactions/categorize', { method: 'POST' }),
    transfer: (data) => request('/transactions/transfer', { method: 'POST', body: JSON.stringify(data) }),
    previewImport: (formData) => request('/transactions/import/preview', { method: 'POST', body: formData }),
    confirmImport: (formData) => request('/transactions/import/confirm', { method: 'POST', body: formData }),
  },
  subscriptions: {
    list: () => request('/subscriptions'),
    create: (data) => request('/subscriptions', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/subscriptions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/subscriptions/${id}`, { method: 'DELETE' }),
  },
  goals: {
    list: () => request('/goals'),
    create: (data) => request('/goals', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/goals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/goals/${id}`, { method: 'DELETE' }),
  },
  dashboard: {
    summary: (month) => request(`/dashboard/summary${qs({ month })}`),
    categoryBreakdown: (month) => request(`/dashboard/category-breakdown${qs({ month })}`),
    balanceTrend: (months) => request(`/dashboard/balance-trend${qs({ months })}`),
    monthComparison: (months) => request(`/dashboard/month-comparison${qs({ months })}`),
    topExpenses: (month, limit) => request(`/dashboard/top-expenses${qs({ month, limit })}`),
  },
  insights: {
    get: () => request('/insights'),
  },
};

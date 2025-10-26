const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:4100';
export const STATIC_BASE = import.meta.env.VITE_STATIC_BASE || 'http://127.0.0.1:3000';

export function getToken() { return localStorage.getItem('admin_token') || ''; }
export function setToken(t) { if (t) localStorage.setItem('admin_token', t); else localStorage.removeItem('admin_token'); }

async function request(path, options = {}) {
  const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
  const token = getToken(); if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(API_BASE + path, Object.assign({}, options, { headers }));
  if (res.status === 401) {
    try { setToken(''); } catch {}
    const err = new Error('Unauthorized');
    err.status = 401;
    throw err;
  }
  if (!res.ok) throw new Error(await res.text());
  try { return await res.json(); } catch { return null; }
}

export const api = {
  login: (payload) => request('/api/admin/login', { method: 'POST', body: JSON.stringify(payload) }),
  stats: () => request('/api/admin/stats'),
  categories: (params = {}) => request('/api/categories?' + new URLSearchParams(params).toString()),
  createCategory: (payload) => request('/api/categories', { method: 'POST', body: JSON.stringify(payload) }),
  deleteCategory: (id) => request('/api/categories/' + id, { method: 'DELETE' }),

  products: (params = {}) => request('/api/products?' + new URLSearchParams(params).toString()),
  product: (id) => request('/api/products/' + id),
  createProduct: (payload) => request('/api/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) => request('/api/products/' + id, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id) => request('/api/products/' + id, { method: 'DELETE' }),

  users: () => request('/api/admin/users'),
  deleteUser: (id) => request('/api/admin/users/' + id, { method: 'DELETE' }),

  upload: async (file) => {
    const form = new FormData(); form.append('file', file);
    const res = await fetch(API_BASE + '/api/upload', { method: 'POST', headers: { 'Authorization': 'Bearer ' + getToken() }, body: form });
    if (!res.ok) throw new Error(await res.text());
    return await res.json();
  }
};

export function resolveImageUrl(u) {
  if (!u) return '';
  try {
    if (/^https?:\/\//i.test(u)) {
      const url = new URL(u);
      if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') {
        return STATIC_BASE.replace(/\/$/, '') + url.pathname;
      }
      return u;
    }
  } catch {}
  const path = ('' + u).replace(/^\//, '');
  return STATIC_BASE.replace(/\/$/, '') + '/' + path;
}



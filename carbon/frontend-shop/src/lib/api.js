const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:4100';
export const STATIC_BASE = import.meta.env.VITE_STATIC_BASE || 'http://127.0.0.1:3000';

export function getToken() {
  return localStorage.getItem('token') || '';
}

export function setToken(t) {
  if (t) localStorage.setItem('token', t); else localStorage.removeItem('token');
}

async function request(path, options = {}) {
  const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(API_BASE + path, Object.assign({}, options, { headers }));
  if (!res.ok) throw new Error(await res.text());
  try { return await res.json(); } catch { return null; }
}

export const api = {
  categories: () => request('/api/categories'),
  products: (params = {}) => request('/api/products?' + new URLSearchParams(params).toString()),
  product: (id) => request('/api/products/' + id),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  cart: () => request('/api/cart'),
  addToCart: (payload) => request('/api/cart/add', { method: 'POST', body: JSON.stringify(payload) }),
  removeFromCart: (payload) => request('/api/cart/remove', { method: 'POST', body: JSON.stringify(payload) }),
  createOrder: (payload) => request('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  orders: () => request('/api/orders')
};

export const FIXED_CATEGORIES = [
  { id: 1, slug: 'deals', name: '今日特惠' },
  { id: 2, slug: 'hot', name: '畅销热卖' },
  { id: 3, slug: 'fashion', name: '潮流服饰' },
  { id: 4, slug: 'shoes', name: '时尚鞋靴' },
  { id: 5, slug: 'outdoors', name: '运动户外' },
  { id: 6, slug: 'beauty', name: '美容护肤' },
  { id: 7, slug: 'health', name: '营养保健' },
  { id: 8, slug: 'digital', name: '电子数码' }
];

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



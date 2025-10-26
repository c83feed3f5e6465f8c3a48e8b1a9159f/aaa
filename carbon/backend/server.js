const Koa = require('koa');
const Router = require('koa-router');
const json = require('koa-json');
const cors = require('@koa/cors');
const { koaBody } = require('koa-body');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const config = require('./config');
const db = require('./db');
const { authRequired } = require('./middleware/auth');

const app = new Koa();
app.use(cors({
  origin: ctx => ctx.get('Origin') || '*',
  allowMethods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowHeaders: ['Content-Type','Authorization','Accept']
}));
// Extra CORS safety for some browsers
app.use(async (ctx, next) => {
  const origin = ctx.get('Origin') || '*';
  ctx.set('Access-Control-Allow-Origin', origin);
  ctx.set('Vary', 'Origin');
  ctx.set('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  ctx.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
  if (ctx.method === 'OPTIONS') { ctx.status = 204; return; }
  await next();
});
app.use(json());
app.use(koaBody({ multipart: true, formidable: { maxFileSize: 20 * 1024 * 1024 } }));

const router = new Router({ prefix: '/api' });

// Basic error and request logger (dev-friendly)
app.use(async (ctx, next) => {
  const start = Date.now();
  try {
    await next();
  } catch (e) {
    console.error('Unhandled error:', e);
    ctx.status = 500;
    ctx.body = { message: 'server error' };
  } finally {
    const ms = Date.now() - start;
    if (ctx.path.includes('/admin/login')) {
      console.log(`[${new Date().toISOString()}] ${ctx.method} ${ctx.path} -> ${ctx.status} (${ms}ms)`);
    }
  }
});

// Helpers
function signToken(payload) {
  return jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
}

function md5(input) {
  return crypto.createHash('md5').update(String(input)).digest('hex');
}

// Auth - shopper
router.post('/auth/register', async ctx => {
  const { email, password, name } = ctx.request.body || {};
  if (!email || !password) {
    ctx.status = 400; ctx.body = { message: 'email and password required' }; return;
  }
  const existing = await db.query('SELECT id FROM shoppers WHERE email=? LIMIT 1', [email]);
  if (existing.length) { ctx.status = 400; ctx.body = { message: 'email exists' }; return; }
  const hashed = md5(password);
  const result = await db.query('INSERT INTO shoppers (email, password_hash, name) VALUES (?,?,?)', [email, hashed, name || '']);
  ctx.body = { id: result.insertId };
});

router.post('/auth/login', async ctx => {
  const { email, password } = ctx.request.body || {};
  const users = await db.query('SELECT id, password_hash, name FROM shoppers WHERE email=? LIMIT 1', [email]);
  if (!users.length) { ctx.status = 400; ctx.body = { message: 'invalid credentials' }; return; }
  const user = users[0];
  const ok = md5(password) === user.password_hash;
  if (!ok) { ctx.status = 400; ctx.body = { message: 'invalid credentials' }; return; }
  const token = signToken({ id: user.id, role: 'shopper' });
  ctx.body = { token, user: { id: user.id, name: user.name, email } };
});

// Auth - admin
router.post('/admin/login', async ctx => {
  try {
    const { username, password } = ctx.request.body || {};
    if (!username || !password) { ctx.status = 400; ctx.body = { message: 'username and password required' }; return; }
    const rows = await db.query('SELECT id, password_hash, nickname FROM admins WHERE username=? ORDER BY id DESC LIMIT 1', [username]);
    if (!rows.length) {
      console.warn('Admin login: user not found:', username);
      ctx.status = 400; ctx.body = process.env.NODE_ENV === 'production' ? { message: 'invalid credentials' } : { message: 'invalid credentials', code: 'USER_NOT_FOUND' }; return;
    }
    const admin = rows[0];
    const ok = md5(password) === admin.password_hash;
    if (!ok) {
      console.warn('Admin login: password mismatch for', username);
      ctx.status = 400; ctx.body = process.env.NODE_ENV === 'production' ? { message: 'invalid credentials' } : { message: 'invalid credentials', code: 'PASSWORD_MISMATCH' }; return;
    }
    const token = signToken({ id: admin.id, role: 'admin' });
    ctx.body = { token, admin: { id: admin.id, username, nickname: admin.nickname } };
  } catch (e) {
    console.error('Admin login error:', e);
    ctx.status = 500; ctx.body = { message: 'server error' };
  }
});

// Categories
router.get('/categories', async ctx => {
  const { q, type } = ctx.query || {};
  const where = [];
  const params = [];
  if (type) { where.push('type = ?'); params.push(type); }
  if (q) { where.push('name LIKE ?'); params.push('%' + q + '%'); }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const rows = await db.query(`SELECT id, name, slug, type FROM categories ${whereSql} ORDER BY id ASC`, params);
  ctx.body = rows;
});

router.post('/categories', authRequired(['admin']), async ctx => {
  const { name, slug } = ctx.request.body || {};
  if (!name) { ctx.status = 400; ctx.body = { message: 'name required' }; return; }
  const dup = await db.query('SELECT id FROM categories WHERE name=? LIMIT 1', [name]);
  if (dup.length) { ctx.status = 400; ctx.body = { message: 'category exists' }; return; }
  const result = await db.query('INSERT INTO categories (name, slug, type) VALUES (?,?,?)', [name, slug || null, 'custom']);
  ctx.body = { id: result.insertId };
});

router.delete('/categories/:id', authRequired(['admin']), async ctx => {
  const { id } = ctx.params;
  const result = await db.query('DELETE FROM categories WHERE id=? AND type="custom"', [id]);
  if (result && result.affectedRows === 0) {
    ctx.status = 400;
    ctx.body = { message: 'cannot delete fixed or non-existent category' };
    return;
  }
  ctx.body = { success: true };
});

// Products
router.get('/products', async ctx => {
  const { q, categoryId, minPrice, maxPrice, brand, page = 1, pageSize = 20 } = ctx.query;
  const where = [];
  const params = [];
  if (q) { where.push('(p.name LIKE ? OR p.description LIKE ?)'); params.push('%'+q+'%','%'+q+'%'); }
  if (brand) { where.push('p.brand=?'); params.push(brand); }
  if (minPrice) { where.push('p.price>=?'); params.push(Number(minPrice)); }
  if (maxPrice) { where.push('p.price<=?'); params.push(Number(maxPrice)); }
  if (categoryId) {
    where.push('EXISTS (SELECT 1 FROM product_categories pc WHERE pc.product_id=p.id AND pc.category_id=?)');
    params.push(Number(categoryId));
  }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const offset = (Number(page)-1) * Number(pageSize);
  const rows = await db.query(
    `SELECT p.* FROM products p ${whereSql} ORDER BY p.id DESC LIMIT ?, ?`,
    params.concat([offset, Number(pageSize)])
  );
  ctx.body = rows;
});

router.get('/products/:id', async ctx => {
  const { id } = ctx.params;
  const rows = await db.query('SELECT * FROM products WHERE id=?', [id]);
  if (!rows.length) { ctx.status = 404; ctx.body = { message: 'not found' }; return; }
  const categories = await db.query('SELECT c.* FROM product_categories pc JOIN categories c ON c.id=pc.category_id WHERE pc.product_id=?', [id]);
  ctx.body = { ...rows[0], categories };
});

router.post('/products', authRequired(['admin']), async ctx => {
  const { name, description, price, stock, brand, imageUrl, categoryIds = [] } = ctx.request.body || {};
  if (!name) { ctx.status = 400; ctx.body = { message: 'name required' }; return; }
  const result = await db.query('INSERT INTO products (name, description, price, stock, brand, image_url) VALUES (?,?,?,?,?,?)', [name, description||'', Number(price)||0, Number(stock)||0, brand||'', imageUrl||'']);
  const productId = result.insertId;
  if (Array.isArray(categoryIds)) {
    for (const cid of categoryIds) {
      await db.query('INSERT INTO product_categories (product_id, category_id) VALUES (?,?)', [productId, cid]);
    }
  }
  ctx.body = { id: productId };
});

router.put('/products/:id', authRequired(['admin']), async ctx => {
  const { id } = ctx.params;
  const { name, description, price, stock, brand, imageUrl, categoryIds } = ctx.request.body || {};
  await db.query('UPDATE products SET name=?, description=?, price=?, stock=?, brand=?, image_url=? WHERE id=?', [name, description, Number(price), Number(stock), brand, imageUrl, id]);
  if (Array.isArray(categoryIds)) {
    await db.query('DELETE FROM product_categories WHERE product_id=?', [id]);
    for (const cid of categoryIds) {
      await db.query('INSERT INTO product_categories (product_id, category_id) VALUES (?,?)', [id, cid]);
    }
  }
  ctx.body = { success: true };
});

router.delete('/products/:id', authRequired(['admin']), async ctx => {
  const { id } = ctx.params;
  await db.query('DELETE FROM product_categories WHERE product_id=?', [id]);
  await db.query('DELETE FROM products WHERE id=?', [id]);
  ctx.body = { success: true };
});

// Cart
router.get('/cart', authRequired(['shopper']), async ctx => {
  const userId = ctx.state.user.id;
  const items = await db.query(
    `SELECT ci.id, ci.quantity, p.id AS productId, p.name, p.price, p.image_url
     FROM cart_items ci JOIN products p ON p.id=ci.product_id
     WHERE ci.user_id=? ORDER BY ci.id DESC`, [userId]
  );
  ctx.body = items;
});

router.post('/cart/add', authRequired(['shopper']), async ctx => {
  const userId = ctx.state.user.id;
  const { productId, quantity } = ctx.request.body || {};
  const rows = await db.query('SELECT id, quantity FROM cart_items WHERE user_id=? AND product_id=?', [userId, productId]);
  if (rows.length) {
    await db.query('UPDATE cart_items SET quantity=? WHERE id=?', [rows[0].quantity + (Number(quantity)||1), rows[0].id]);
  } else {
    await db.query('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?,?,?)', [userId, productId, Number(quantity)||1]);
  }
  ctx.body = { success: true };
});

router.post('/cart/remove', authRequired(['shopper']), async ctx => {
  const userId = ctx.state.user.id;
  const { productId } = ctx.request.body || {};
  await db.query('DELETE FROM cart_items WHERE user_id=? AND product_id=?', [userId, productId]);
  ctx.body = { success: true };
});

// Orders
router.post('/orders', authRequired(['shopper']), async ctx => {
  const userId = ctx.state.user.id;
  const { address } = ctx.request.body || {};
  const items = await db.query('SELECT product_id, quantity FROM cart_items WHERE user_id=?', [userId]);
  if (!items.length) { ctx.status = 400; ctx.body = { message: 'cart empty' }; return; }
  const products = await db.query('SELECT id, price, stock FROM products WHERE id IN (' + items.map(i=>i.product_id).join(',') + ')');
  let total = 0;
  for (const it of items) {
    const p = products.find(pp=>pp.id===it.product_id);
    if (!p || p.stock < it.quantity) { ctx.status = 400; ctx.body = { message: 'stock not enough' }; return; }
    total += p.price * it.quantity;
  }
  const orderRes = await db.query('INSERT INTO orders (user_id, address, total_amount, status) VALUES (?,?,?,?)', [userId, address||'', total, 'PLACED']);
  const orderId = orderRes.insertId;
  for (const it of items) {
    const p = products.find(pp=>pp.id===it.product_id);
    await db.query('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?,?,?,?)', [orderId, it.product_id, it.quantity, p.price]);
    await db.query('UPDATE products SET stock=stock-? WHERE id=?', [it.quantity, it.product_id]);
  }
  await db.query('DELETE FROM cart_items WHERE user_id=?', [userId]);
  ctx.body = { id: orderId };
});

router.get('/orders', authRequired(['shopper']), async ctx => {
  const userId = ctx.state.user.id;
  const orders = await db.query('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC', [userId]);
  for (const o of orders) {
    o.items = await db.query('SELECT oi.*, p.name, p.image_url FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=?', [o.id]);
  }
  ctx.body = orders;
});

// Admin: basic stats
router.get('/admin/stats', authRequired(['admin']), async ctx => {
  const [{ cnt: productCount }] = await db.query('SELECT COUNT(*) as cnt FROM products');
  const [{ cnt: userCount }] = await db.query('SELECT COUNT(*) as cnt FROM shoppers');
  const [{ sum: totalSales }] = await db.query('SELECT IFNULL(SUM(total_amount),0) as sum FROM orders');
  ctx.body = { productCount, userCount, totalSales };
});

// Admin: user management
router.get('/admin/users', authRequired(['admin']), async ctx => {
  const rows = await db.query('SELECT id, email, name, created_at FROM shoppers ORDER BY id DESC');
  ctx.body = rows;
});

router.delete('/admin/users/:id', authRequired(['admin']), async ctx => {
  const { id } = ctx.params;
  await db.query('DELETE FROM shoppers WHERE id=?', [id]);
  ctx.body = { success: true };
});

// Upload
router.post('/upload', authRequired(['admin']), async ctx => {
  const file = ctx.request.files && (ctx.request.files.file || ctx.request.files.image);
  if (!file) { ctx.status = 400; ctx.body = { message: 'file required' }; return; }
  const originalName = Array.isArray(file) ? file[0].originalFilename : file.originalFilename;
  const filePath = Array.isArray(file) ? file[0].filepath : file.filepath;
  const ext = path.extname(originalName || '').toLowerCase();
  const filename = uuidv4().replace(/-/g,'') + ext;
  const destPath = path.join(config.upload.staticPath, filename);
  await fs.promises.copyFile(filePath, destPath);
  const url = config.upload.staticBaseUrl.replace(/\/$/, '') + '/' + filename;
  ctx.body = { url, filename };
});

app.use(router.routes()).use(router.allowedMethods());

app.listen(config.server.port, () => {
  console.log('API server listening on ' + config.server.port);
  // Seed default admin if not exists
  (async () => {
    try {
      const hash = md5('admin123');
      const upd = await db.query('UPDATE admins SET password_hash=?, nickname=? WHERE username=?', [hash, '超级管理员', 'admin']);
      if (!upd.affectedRows) {
        await db.query('INSERT INTO admins (username, password_hash, nickname) VALUES (?,?,?)', ['admin', hash, '超级管理员']);
      }
      const check = await db.query('SELECT id, username FROM admins WHERE username="admin"');
      console.log('Ensured default admin: admin / admin123, rows:', check.length);
    } catch (e) { console.error('Admin seed error:', e.message); }
  })();
});



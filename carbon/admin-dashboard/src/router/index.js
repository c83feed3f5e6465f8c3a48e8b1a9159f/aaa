import { createRouter, createWebHistory } from 'vue-router';
import Login from '../views/Login.vue';
import Layout from '../views/Layout.vue';
import Products from '../views/Products.vue';
import Categories from '../views/Categories.vue';
import Users from '../views/Users.vue';

const routes = [
  { path: '/login', component: Login, meta: { public: true } },
  { path: '/', component: Layout, children: [
    { path: '', redirect: '/products' },
    { path: 'products', component: Products, meta: { requiresAuth: true } },
    { path: 'categories', component: Categories, meta: { requiresAuth: true } },
    { path: 'users', component: Users, meta: { requiresAuth: true } }
  ] }
];

const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('admin_token') || '';
  if (to.meta.public) {
    if (token && to.path === '/login') next('/'); else next();
    return;
  }
  if (!token) next('/login'); else next();
});

export default router;



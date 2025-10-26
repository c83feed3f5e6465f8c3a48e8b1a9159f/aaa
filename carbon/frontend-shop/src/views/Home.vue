<template>
  <div>
    <div class="page">
      <van-search v-model="keyword" placeholder="搜索" @search="goSearch" />

      <van-swipe :autoplay="4000" class="banner">
        <van-swipe-item v-for="(src, idx) in banners" :key="idx">
          <img :src="src" class="banner-img" />
        </van-swipe-item>
      </van-swipe>

      <van-grid :column-num="4">
      <van-grid-item v-for="c in categories" :key="c.id" :text="c.name" @click="goCategory(c)">
        <template #icon>
          <component :is="c.icon" style="font-size:22px" />
        </template>
      </van-grid-item>
      </van-grid>

    <!-- 自定义分类快捷区：左一固定为“今日特惠”，其余为自定义分类前若干个 -->
    <div style="display:flex;gap:20px;padding:12px 0 0;align-items:center" class="page">
      <div class="quick-tag" @click="goFixedDeals">今日特惠</div>
      <div v-for="c in customShort" :key="c.id" class="quick-tag" @click="goCategory(c)">{{ c.name }}</div>
    </div>

    <div class="product-grid page">
      <div v-for="p in products" :key="p.id" class="card" @click="toDetail(p.id)">
        <img :src="resolveImageUrl(p.image_url) || placeholder" class="cover" />
        <div class="info">
          <div class="title">{{ p.name }}</div>
          <div class="price">￥{{ p.price }}</div>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api, FIXED_CATEGORIES, resolveImageUrl } from '../lib/api';
import { AppstoreOutlined, FireOutlined, SkinOutlined, ShoppingOutlined, DribbbleOutlined, SmileOutlined, MedicineBoxOutlined, MobileOutlined } from '@ant-design/icons-vue';

const keyword = ref('');
const categories = ref(FIXED_CATEGORIES.map((c, idx) => ({
  ...c,
  icon: [AppstoreOutlined, FireOutlined, SkinOutlined, ShoppingOutlined, DribbbleOutlined, SmileOutlined, MedicineBoxOutlined, MobileOutlined][idx]
})));
const products = ref([]);
const placeholder = 'https://via.placeholder.com/600x400?text=Product';
const customShort = ref([]);
const dealsId = ref(1);
const STATIC_BASE = import.meta.env.VITE_STATIC_BASE || 'http://127.0.0.1:3000';
const banners = ref([
  `${STATIC_BASE}/lb1.jpg`,
  `${STATIC_BASE}/lb2.jpg`,
  `${STATIC_BASE}/lb3.jpg`
]);

function goSearch() {
  window.location.href = '/products?q=' + encodeURIComponent(keyword.value);
}
function goCategory(c) { window.location.href = '/products?categoryId=' + c.id; }
function toDetail(id) { window.location.href = '/products/' + id; }
function goFixedDeals(){ window.location.href = '/products?categoryId=' + dealsId.value; }

onMounted(async () => {
  products.value = await api.products({ pageSize: 10 }).catch(()=>[]);
  const allCats = await api.categories().catch(()=>[]);
  customShort.value = (allCats || []).filter(c => c.type === 'custom').slice(0, 3);
  const deals = (allCats || []).find(c => c.slug === 'deals' || c.name === '今日特惠' || (c.type==='fixed' && c.id === 1));
  if (deals) dealsId.value = deals.id;
});
</script>

<style scoped>
.quick-tag {
  background: #fff;
  border-radius: 16px;
  padding: 6px 12px;
  border: 1px solid #f0f0f0;
  font-size: 14px;
}
.page { max-width: 1200px; margin: 0 auto; }
.banner { width: 100%; aspect-ratio: 21 / 9; border-radius: 8px; overflow: hidden; }
.banner-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.product-grid {
  padding: 12px 0 80px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}
.card { background: #fff; border-radius: 8px; overflow: hidden; }
.cover { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; display: block; }
.info { padding: 8px; }
.title { font-size: 12px; line-height: 1.4; height: 34px; overflow: hidden; }
.price { color: #ee0a24; font-weight: 600; margin-top: 4px; }

@media (min-width: 1024px) {
  .product-grid { grid-template-columns: repeat(4, 1fr); }
}
</style>



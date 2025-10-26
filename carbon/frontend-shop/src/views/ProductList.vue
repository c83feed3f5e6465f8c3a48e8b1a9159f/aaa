<template>
  <div>
    <van-nav-bar :title="pageTitle" left-arrow @click-left="goBack" />
    <van-list :immediate-check="true" :loading="loading" :finished="finished" @load="onLoad">
      <div class="page">
        <div class="grid">
          <div v-for="p in list" :key="p.id" class="card" @click="toDetail(p.id)">
            <img :src="resolveImageUrl(p.image_url) || placeholder" class="cover" />
            <div class="info">
              <div class="title">{{ p.name }}</div>
              <div class="price">￥{{ p.price }}</div>
            </div>
          </div>
        </div>
      </div>
    </van-list>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { api, resolveImageUrl } from '../lib/api';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const list = ref([]);
const page = ref(1);
const loading = ref(false);
const finished = ref(false);
const placeholder = 'https://via.placeholder.com/600x400?text=Product';
const pageTitle = ref('商品列表');

async function onLoad() {
  loading.value = true;
  const params = Object.assign({}, route.query, { page: page.value, pageSize: 10 });
  const rows = await api.products(params).catch(()=>[]);
  if (!rows.length) finished.value = true; else {
    list.value = list.value.concat(rows);
    page.value += 1;
  }
  loading.value = false;
}

function toDetail(id) { window.location.href = '/products/' + id; }

// title by category
watch(() => route.query.categoryId, async (val) => {
  list.value = []; page.value = 1; finished.value = false; loading.value = false;
  if (val) {
    try {
      const cats = await api.categories();
      const target = (cats || []).find(c => String(c.id) === String(val));
      pageTitle.value = target ? target.name : '商品列表';
    } catch { pageTitle.value = '商品列表'; }
  } else pageTitle.value = '商品列表';
}, { immediate: true });

function goBack(){
  if (window.history.length > 1) router.back();
  else router.replace('/');
}
</script>

<style scoped>
.page { max-width: 1200px; margin: 0 auto; }
.grid { padding: 12px 0 80px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
.card { background: #fff; border-radius: 8px; overflow: hidden; }
.cover { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; display: block; }
.info { padding: 8px; }
.title { font-size: 12px; line-height: 1.4; height: 34px; overflow: hidden; }
.price { color: #ee0a24; font-weight: 600; margin-top: 4px; }
@media (min-width: 1024px) { .grid { grid-template-columns: repeat(4, 1fr); } }
</style>

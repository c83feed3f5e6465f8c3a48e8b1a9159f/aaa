<template>
  <div>
    <van-nav-bar title="商品详情" left-arrow @click-left="goBack" />
    <img :src="resolveImageUrl(product.image_url) || placeholder" style="width:100%;height:240px;object-fit:cover" />
    <div style="padding:12px">
      <div style="font-size:18px;font-weight:700">{{ product.name }}</div>
      <div style="color:#ee0a24;margin:6px 0">￥{{ product.price }}</div>
      <div style="color:#888">库存：{{ product.stock }}</div>
      <div style="margin-top:12px;white-space:pre-wrap">{{ product.description }}</div>
    </div>
    <div style="position:fixed;left:0;right:0;bottom:56px;padding:10px;background:#fff;border-top:1px solid #eee">
      <van-button type="danger" block @click="addToCart">加入购物车</van-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api, resolveImageUrl } from '../lib/api';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const product = ref({});
const placeholder = 'https://via.placeholder.com/600x400?text=Product';

onMounted(async () => {
  const id = route.params.id;
  product.value = await api.product(id).catch(()=>({}));
});

async function addToCart() {
  try { await api.addToCart({ productId: Number(route.params.id), quantity: 1 }); alert('已加入购物车'); }
  catch(e) { alert('请先登录'); window.location.href = '/login'; }
}

function goBack(){
  if (window.history.length > 1) router.back();
  else router.replace('/');
}
</script>



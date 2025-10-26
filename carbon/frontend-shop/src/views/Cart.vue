<template>
  <div>
    <van-nav-bar title="购物车" />
    <div class="page">
      <div v-if="items.length === 0" style="padding:16px;color:#888">购物车是空的</div>
      <div>
        <van-card
        v-for="it in items"
        :key="it.id"
        :title="it.name"
        :price="Number(it.price).toFixed(2)"
        :num="it.quantity"
          :thumb="resolveImageUrl(it.image_url) || placeholder"
      >
        <template #footer>
          <div style="width:100%;text-align:right">
            <van-button size="small" type="danger" plain @click.stop="remove(it.productId)">移除</van-button>
          </div>
        </template>
      </van-card>
      </div>
    </div>
    <div style="position:fixed;left:0;right:0;bottom:56px;padding:10px;background:#fff;border-top:1px solid #eee">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
        <div>合计：<span style="color:#ee0a24">￥{{ total }}</span></div>
      </div>
      <van-button type="primary" block :disabled="items.length===0" @click="toCheckout">去结算</van-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { api, resolveImageUrl } from '../lib/api';

const items = ref([]);
const placeholder = 'https://via.placeholder.com/200x200?text=IMG';
const total = computed(() => items.value.reduce((sum, it) => sum + Number(it.price) * it.quantity, 0).toFixed(2));

async function load() { items.value = await api.cart().catch(()=>[]); }
async function remove(pid) { await api.removeFromCart({ productId: pid }).catch(()=>{}); load(); }
function toCheckout() { window.location.href = '/checkout'; }

onMounted(load);
</script>

<style scoped>
.page { max-width: 1200px; margin: 0 auto; }
</style>



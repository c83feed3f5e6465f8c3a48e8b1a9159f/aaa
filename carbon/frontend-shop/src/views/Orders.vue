<template>
  <div>
    <van-nav-bar title="我的订单" />
    <div class="page">
      <div v-for="o in orders" :key="o.id" class="order-card">
        <div class="order-title">订单 #{{ o.id }} - {{ o.status }}</div>
        <div class="order-meta">金额：￥{{ o.total_amount }} | 下单时间：{{ o.created_at }}</div>
        <div>
          <div v-for="it in o.items" :key="it.id" class="order-item">
            <div class="item-name">{{ it.name }}</div>
            <div class="item-price">￥{{ it.price }} × {{ it.quantity }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../lib/api';

const orders = ref([]);
onMounted(async () => { orders.value = await api.orders().catch(()=>[]); });
</script>

<style scoped>
.page { max-width: 1200px; margin: 0 auto; }
.order-card { background:#fff;margin:10px;border-radius:8px;padding:10px }
.order-title { font-weight:600 }
.order-meta { color:#888;margin:6px 0 }
.order-item { display:flex;justify-content:space-between;padding:4px 0;border-top:1px solid #f5f5f5 }
.item-name {}
.item-price {}
</style>



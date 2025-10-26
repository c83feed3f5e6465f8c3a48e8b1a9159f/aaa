<template>
  <div>
    <van-nav-bar title="结算" left-arrow @click-left="goBack" />
    <div class="page" style="padding:12px 0 80px">
      <van-cell-group inset>
        <van-field v-model="address" label="收货地址" type="textarea" autosize placeholder="请填写详细地址" />
      </van-cell-group>
      <div style="margin-top:12px">
        <van-button type="primary" block @click="submit">确认下单</van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../lib/api';

const address = ref('');
const router = useRouter();

async function submit() {
  try {
    await api.createOrder({ address: address.value });
    alert('下单成功');
    window.location.href = '/orders';
  } catch (e) { alert('下单失败，请登录或检查购物车'); }
}

function goBack(){
  if (window.history.length > 1) router.back();
  else router.replace('/');
}
</script>

<style scoped>
.page { max-width: 1200px; margin: 0 auto; }
</style>



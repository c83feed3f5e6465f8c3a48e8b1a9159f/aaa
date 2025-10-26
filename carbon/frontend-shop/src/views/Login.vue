<template>
  <div style="padding:16px 12px 80px">
    <van-form @submit="onSubmit">
      <van-cell-group inset>
        <van-field v-model="email" name="email" label="邮箱" placeholder="输入邮箱" type="email" />
        <van-field v-model="password" name="password" label="密码" placeholder="输入密码" type="password" />
      </van-cell-group>
      <div style="margin: 16px;">
        <van-button round block type="primary" native-type="submit">登录</van-button>
        <van-button round block style="margin-top:10px" @click="toRegister">注册</van-button>
      </div>
    </van-form>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { api, setToken } from '../lib/api';

const email = ref('');
const password = ref('');

async function onSubmit() {
  try {
    const res = await api.login({ email: email.value, password: password.value });
    setToken(res.token);
    try { localStorage.setItem('user', JSON.stringify(res.user || {})); } catch {}
    window.location.href = '/me';
  } catch (e) { alert('登录失败'); }
}
function toRegister() { window.location.href = '/register'; }
</script>



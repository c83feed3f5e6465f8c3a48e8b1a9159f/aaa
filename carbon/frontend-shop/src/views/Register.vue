<template>
  <div style="padding:16px 12px 80px">
    <van-form @submit="onSubmit">
      <van-cell-group inset>
        <van-field v-model="name" name="name" label="昵称" placeholder="输入昵称" />
        <van-field v-model="email" name="email" label="邮箱" placeholder="输入邮箱" type="email" />
        <van-field v-model="password" name="password" label="密码" placeholder="输入密码" type="password" />
      </van-cell-group>
      <div style="margin: 16px;">
        <van-button round block type="primary" native-type="submit">注册</van-button>
      </div>
    </van-form>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { api } from '../lib/api';

const name = ref('');
const email = ref('');
const password = ref('');

async function onSubmit() {
  try {
    await api.register({ name: name.value, email: email.value, password: password.value });
    alert('注册成功，请登录');
    window.location.href = '/login';
  } catch (e) { alert('注册失败'); }
}
</script>



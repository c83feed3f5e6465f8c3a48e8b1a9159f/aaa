<template>
  <div style="height:100vh;display:flex;align-items:center;justify-content:center;background:#f5f7fa">
    <el-card style="width:380px">
      <template #header>后台登录</template>
      <el-form :model="form" @keyup.enter="submit">
        <el-form-item label="用户名"><el-input v-model="form.username" /></el-form-item>
        <el-form-item label="密码"><el-input v-model="form.password" type="password" /></el-form-item>
        <el-form-item><el-button type="primary" style="width:100%" @click="submit">登录</el-button></el-form-item>
      </el-form>
    </el-card>
  </div>
  
</template>

<script setup>
import { reactive } from 'vue';
import { api, setToken } from '../lib/api';
import { useRouter } from 'vue-router';
const router = useRouter();

const form = reactive({ username: 'admin', password: 'admin123' });
async function submit() {
  try { const res = await api.login(form); setToken(res.token); router.replace('/'); }
  catch(e){ alert('登录失败'); }
}
</script>



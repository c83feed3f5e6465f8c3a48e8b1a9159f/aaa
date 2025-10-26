<template>
  <div>
    <van-nav-bar title="我的" />
    <!-- 顶部个人信息区 -->
    <div class="profile-head page">
      <UserOutlined style="font-size:44px;color:#666" />
      <div class="nickname">{{ displayName }}</div>
    </div>

    <div class="page" style="padding:16px 0 80px">
      <template v-if="loggedIn">
        <van-cell title="状态" value="已登录" />
        <van-cell title="操作">
          <template #value>
            <van-button size="small" type="danger" @click="logout">退出登录</van-button>
          </template>
        </van-cell>
      </template>
      <template v-else>
        <van-empty description="未登录">
          <van-button type="primary" style="margin-right:8px" @click="toLogin">登录</van-button>
          <van-button @click="toRegister">注册</van-button>
        </van-empty>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { getToken, setToken } from '../lib/api';
import { UserOutlined } from '@ant-design/icons-vue';

const loggedIn = computed(() => !!getToken());
const displayName = computed(() => {
  try {
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    return u.name || u.username || '游客';
  } catch { return '游客'; }
});
function toLogin(){ window.location.href = '/login'; }
function toRegister(){ window.location.href = '/register'; }
function logout(){ setToken(''); window.location.reload(); }
</script>

<style scoped>
.profile-head{ height:160px; background:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; border-bottom:1px solid #f0f0f0; }
.nickname{ margin-top:8px; font-weight:600; color:#333; }
.page { max-width: 1200px; margin: 0 auto; }
</style>



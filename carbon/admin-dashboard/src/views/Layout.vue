<template>
  <div style="display:flex;height:100vh">
    <div style="width:220px;background:#001529;color:#fff">
      <div style="height:60px;display:flex;align-items:center;justify-content:center;font-weight:700">管理后台</div>
      <el-menu router background-color="#001529" text-color="#fff" active-text-color="#ffd04b" style="border:none">
        <el-menu-item index="/products"><ShoppingOutlined style="margin-right:6px" />商品管理</el-menu-item>
        <el-menu-item index="/categories"><AppstoreOutlined style="margin-right:6px" />分类管理</el-menu-item>
        <el-menu-item index="/users"><UserOutlined style="margin-right:6px" />用户管理</el-menu-item>
      </el-menu>
    </div>
    <div style="flex:1;display:flex;flex-direction:column">
      <div style="height:60px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;border-bottom:1px solid #eee">
        <div>控制台</div>
        <div>
          <el-button size="small" @click="logout">退出</el-button>
        </div>
      </div>
      <div style="padding:16px;overflow:auto;flex:1"><router-view /></div>
    </div>
  </div>
</template>

<script setup>
import { setToken } from '../lib/api';
import { ShoppingOutlined, AppstoreOutlined, UserOutlined } from '@ant-design/icons-vue';
import { useRouter } from 'vue-router';
const router = useRouter();
function logout(){ setToken(''); router.replace('/login'); }
</script>



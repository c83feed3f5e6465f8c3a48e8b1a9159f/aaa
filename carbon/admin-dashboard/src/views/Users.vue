<template>
  <div>
    <el-table :data="list" border>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="昵称" />
      <el-table-column prop="email" label="邮箱" />
      <el-table-column prop="created_at" label="注册时间" />
      <el-table-column label="操作" width="160">
        <template #default="{ row }">
          <el-button type="danger" size="small" @click="del(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../lib/api';

const list = ref([]);
async function load(){ list.value = await api.users().catch(()=>[]); }
async function del(id){ if (confirm('确认删除该用户?')) { await api.deleteUser(id); load(); } }
onMounted(load);
</script>



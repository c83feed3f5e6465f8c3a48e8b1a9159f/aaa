<template>
  <div>
    <div style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center">
      <div style="display:flex;gap:8px;align-items:center">
        <el-input v-model="q" placeholder="搜索自定义分类(模糊)" style="width:260px" @keyup.enter="search" />
        <el-button type="primary" @click="search">搜索</el-button>
      </div>
      <div>
        <el-button type="primary" @click="show=true">新增自定义分类</el-button>
      </div>
    </div>
    <el-table :data="list" border>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="名称" />
      <el-table-column label="类型" width="120">
        <template #default="{ row }">
          {{ row.type === 'fixed' ? '固定' : '自定义' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160">
        <template #default="{ row }">
          <el-button v-if="row.type==='custom'" size="small" type="danger" @click="del(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="show" title="新增分类" width="420px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称"><el-input v-model="form.name" placeholder="请输入分类名称" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="show=false">取消</el-button>
        <el-button type="primary" @click="add">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { api } from '../lib/api';

const list = ref([]);
const show = ref(false);
const form = reactive({ name: '' });
const q = ref('');

async function load(){ list.value = await api.categories({ type: 'custom', q: q.value || undefined }).catch(()=>[]); }
function search(){ load(); }
async function add(){
  if (!form.name) return;
  try {
    await api.createCategory({ name: form.name });
    form.name=''; show.value=false; load();
  } catch(e){
    if (e && e.status === 401) { alert('登录已失效，请重新登录'); location.href='/login'; return; }
    alert('保存失败：' + (e?.message || '')); 
  }
}
async function del(id){
  if (!confirm('删除该分类?')) return;
  try { await api.deleteCategory(id); load(); }
  catch(e){ if (e && e.status === 401) { alert('登录已失效，请重新登录'); location.href='/login'; } else alert('删除失败'); }
}

onMounted(load);
</script>



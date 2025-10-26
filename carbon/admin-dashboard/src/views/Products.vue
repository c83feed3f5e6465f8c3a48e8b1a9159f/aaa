<template>
  <div>
    <div style="display:flex;justify-content:space-between;margin-bottom:12px">
      <el-input v-model="q" placeholder="搜索商品" style="width:260px" @keyup.enter="load" />
      <div>
        <el-button type="primary" @click="openDialog()">新增商品</el-button>
      </div>
    </div>
    <el-table :data="list" border style="width:100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="名称" />
      <el-table-column prop="price" label="价格" width="100" />
      <el-table-column prop="stock" label="库存" width="100" />
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button size="small" @click="openDialog(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="del(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="show" :title="form.id ? '编辑商品' : '新增商品'" width="560px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="价格"><el-input v-model.number="form.price" /></el-form-item>
        <el-form-item label="库存"><el-input v-model.number="form.stock" /></el-form-item>
        <el-form-item label="品牌"><el-input v-model="form.brand" /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.categoryIds" multiple style="width:100%">
            <el-option v-for="c in categories" :key="c.id" :value="c.id" :label="c.name" />
          </el-select>
          <el-button text @click="toCategories">管理分类</el-button>
        </el-form-item>
        <el-form-item label="主图">
          <input type="file" @change="onFile" />
          <img v-if="form.imageUrl" :src="resolveImageUrl(form.imageUrl)" style="height:60px;margin-left:10px" />
        </el-form-item>
        <el-form-item label="描述"><el-input v-model="form.description" type="textarea" :rows="4" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="show=false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { api, resolveImageUrl } from '../lib/api';

const router = useRouter();
const list = ref([]);
const categories = ref([]);
const q = ref('');
const show = ref(false);
const form = reactive({ id: null, name: '', price: 0, stock: 0, brand: '', description: '', imageUrl: '', categoryIds: [] });

function toCategories(){ router.push('/categories'); }

async function load(){ list.value = await api.products({ q: q.value, pageSize: 50 }).catch(()=>[]); }
async function loadCategories(){ categories.value = await api.categories().catch(()=>[]); }

async function openDialog(row){
  if (row) {
    Object.assign(form, { id: row.id, name: row.name, price: row.price, stock: row.stock, brand: row.brand, description: row.description, imageUrl: row.image_url, categoryIds: [] });
    try {
      const detail = await api.product(row.id);
      form.categoryIds = Array.isArray(detail.categories) ? detail.categories.map(c => c.id) : [];
    } catch {}
  } else {
    Object.assign(form, { id: null, name: '', price: 0, stock: 0, brand: '', description: '', imageUrl: '', categoryIds: [] });
  }
  show.value = true;
}

async function onFile(e){
  const file = e.target.files[0]; if (!file) return;
  const res = await api.upload(file); form.imageUrl = res.url;
}

async function save(){
  const payload = { name: form.name, description: form.description, price: form.price, stock: form.stock, brand: form.brand, imageUrl: form.imageUrl, categoryIds: form.categoryIds };
  if (form.id) await api.updateProduct(form.id, payload); else await api.createProduct(payload);
  show.value = false; load();
}

async function del(id){ if (confirm('确认删除?')) { await api.deleteProduct(id); load(); } }

onMounted(()=>{ load(); loadCategories(); });
</script>



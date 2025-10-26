<template>
  <div class="chat-page">
    <van-nav-bar title="智能客服" />
    <div class="page">
      <div ref="listRef" class="chat-list">
        <div v-for="(m, i) in messages" :key="i" class="msg" :class="m.role">
          <div class="bubble">{{ m.text }}</div>
        </div>
      </div>
      <div class="chat-input">
        <van-field v-model="input" placeholder="请输入内容" @keyup.enter.native="send" />
        <van-button type="primary" @click="send">发送</van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onBeforeUnmount } from 'vue';

const messages = ref([]);
const input = ref('');
const listRef = ref(null);

function push(role, text) {
  messages.value.push({ role, text });
  nextTick(() => {
    if (listRef.value) listRef.value.scrollTop = listRef.value.scrollHeight;
  });
}

function send() {
  const t = input.value.trim();
  if (!t) return;
  push('user', t);
  input.value = '';
  // 假AI统一回复
  setTimeout(() => {
    push('ai', '抱歉，此功能正在开发中！');
  }, 300);
}

// 离开页面不保留任何记录（组件卸载即清空）
onBeforeUnmount(() => { messages.value = []; input.value = ''; });

onMounted(() => {
  push('ai', '您好，这里是智能客服，请输入您的问题。');
});
</script>

<style scoped>
.page { max-width: 1200px; margin: 0 auto; }
.chat-page { padding-bottom: 56px; }
.chat-list {
  height: calc(100vh - 56px - 56px - 64px);
  /* 视口 - tabbar - navbar - 预留 */
  overflow: auto;
  padding: 12px;
  box-sizing: border-box;
}
.msg { display: flex; margin: 10px 0; }
.msg.user { justify-content: flex-end; }
.msg.ai { justify-content: flex-start; }
.bubble {
  max-width: 70%;
  padding: 10px 12px;
  border-radius: 14px;
  line-height: 1.5;
  word-break: break-word;
}
.msg.user .bubble { background: #1989fa; color: #fff; border-top-right-radius: 4px; }
.msg.ai .bubble { background: #f5f5f5; color: #333; border-top-left-radius: 4px; }
.chat-input { display: flex; gap: 8px; padding: 10px 12px 20px; box-sizing: border-box; }
.chat-input :deep(.van-field) { flex: 1; background: #fff; border-radius: 8px; }
</style>



<template>
  <router-view />
  <div style="height: 56px"></div>
  <van-tabbar route>
    <van-tabbar-item replace to="/">
      首页
      <template #icon><HomeOutlined /></template>
    </van-tabbar-item>
    <van-tabbar-item replace to="/cart">
      购物车
      <template #icon><ShoppingCartOutlined /></template>
    </van-tabbar-item>
    <van-tabbar-item replace to="/chat">
      智聊
      <template #icon>
        <span v-html="chatSvg" />
      </template>
    </van-tabbar-item>
    <van-tabbar-item replace to="/orders">
      订单
      <template #icon><ProfileOutlined /></template>
    </van-tabbar-item>
    
    <van-tabbar-item replace to="/me">
      我的
      <template #icon><UserOutlined /></template>
    </van-tabbar-item>
  </van-tabbar>
  
</template>

<script setup>
import { Tabbar as VanTabbar, TabbarItem as VanTabbarItem } from 'vant';
import { HomeOutlined, ShoppingCartOutlined, ProfileOutlined, UserOutlined } from '@ant-design/icons-vue';
const chatSvg = '<svg t="1761473461558" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1785" width="22" height="22"><path d="M511.994264 511.994264m-511.994264 0a511.994264 511.994264 0 1 0 1023.988529 0 511.994264 511.994264 0 1 0-1023.988529 0Z" fill="#28176D" p-id="1786"></path><path d="M769.87841 652.183853h-53.444341V522.260992h53.444341zM789.528583 522.260992h-19.650173v129.922861h84.898383V522.260992h-65.24821z" fill="#F8C642" p-id="1787"></path><path d="M772.012054 782.095242h-55.577985V652.172382H772.012054z" fill="#F8C642" p-id="1788"></path><path d="M842.777913 782.095242h-72.910974V652.183853h84.886912v117.923981a11.99888 11.99888 0 0 1-11.975938 11.987408z" fill="#7B49B6" p-id="1789"></path><path d="M836.571992 522.260992H716.434069V392.338132h120.137923z" fill="#FC3A64" p-id="1790"></path><path d="M854.776793 522.260992h-65.24821V392.338132h65.24821z" fill="#FFFFFF" p-id="1791"></path><path d="M348.518131 692.73456l-20.18932 88.95919H169.211736l126.951818-522.14628h224.124391l120.447646 522.157751H483.316253l-20.533455-88.959189z m28.047095-122.48952h58.170477l-28.735367-127.640091z" fill="#F8C642" p-id="1792"></path><path d="M296.163554 259.54747l-22.896524 94.190059H542.014406l-21.726461-94.190059H296.163554z" fill="#7B49B6" p-id="1793"></path><path d="M220.625674 570.24504h214.1215l28.047095 122.48952H190.846427l29.779247-122.48952z" fill="#FC3A64" p-id="1794"></path><path d="M406.000336 442.604949h156.513112l29.435111 127.640091H434.747174l-28.746838-127.640091z" fill="#FFFFFF" p-id="1795"></path><path d="M718.556241 241.893286h134.098379v47.61697H718.556241z" fill="#FC3A64" p-id="1796"></path><path d="M718.556241 288.087826h134.098379v47.61697H718.556241z" fill="#FC3A64" p-id="1797"></path></svg>';
</script>

<style>
body { margin: 0; background: #f7f8fa; }
</style>



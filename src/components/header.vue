<template>
  <div class="com-header">
    <div class="header-left">
      <div class="header-left-main">
        <el-button @click="handleAside()">
          <Icon v-if="isCollapse" :iconHref="'#icon-zhankai'" />
          <Icon v-else :iconHref="'#icon-shousuo'" />
        </el-button>
        <Beadcrumb />
      </div>
    </div>
    <div class="header-right">
      <div class="header-box-right-span">
        <el-avatar v-if="currentUser.avatar" shape="square" :size="40" :src="squareUrl" />
        <span>{{ currentUser.realName }}</span>
      </div>
      <div class="dropdown-content">
        <div class="dropdown-content-item"><router-link class="itemLink" to="/user/center">个人中心</router-link></div>
        <div class="dropdown-content-item" @click="logout()">安全退出</div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, watch, computed } from 'vue';
import { useRouter } from 'vue-router';
import store from '@/store'
import { getServerUrl } from "@/util/request";
import requestUtil from '@/util/request'
import { ElMessage } from 'element-plus'
import Beadcrumb from './HeaderBeadcrumb.vue';
import Icon from '@/components/Icon.vue'

let currentUser = ref(store.getters.GET_USERINFO);

let squareUrl = ref(getServerUrl() + 'image/userAvatar/' + currentUser.value.img)

let flag = ref(0);

const router = useRouter();

const isCollapse = computed(() => store.state.isCollapse);

const handleAside = () => {
  store.commit('collapseChange')
}

const logout = async () => {
  // let result = await requestUtil.post("/do/logout");
  // if (result.data.code == 200) {
  //   store.dispatch('logout')
  //   ElMessage.success("退出成功!");
  // }

  store.dispatch('logout')
}

</script>
<style>
.com-header {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.header-left-main {
  display: flex;
  align-items: center;
  justify-content: space-evenly;
}

.header-right {
  display: flex;
  align-items: center;
  justify-content: center;
  right: 10%;
  gap: 10px;
  position: relative;
}

.header-box-right-span {
  display: flex;
  align-items: center;
  justify-content: center;
}

.dropdown-content {
  opacity: 0; /* 初始不透明度为0，实现隐藏效果 */
  visibility: hidden; /* 隐藏下拉菜单 */
  max-height: 0; /* 初始最大高度为0，用于过渡动画 */
  /* display: none; */
  top: 100%;
  z-index: 10;
  position: absolute;
  background-color: #f9f9f9;
  min-width: 160px;
  box-shadow: 0px 8px 16px 0px rgba(0, 0, 0, 0.2);
  /* 添加过渡效果 */
  transition: all 0.5s ease-in-out, transform 0.5s ease-in-out;
}

.itemLink {
  display: flex;
  align-items: center;
  height: 100%;
  width: 100%;
  color: #000;
  text-decoration: none;
}

.itemLink:hover {
  color: white;
}

/* 下拉菜单的链接 */
.dropdown-content .dropdown-content-item {
  padding: 12px 16px;
  letter-spacing: 0.5em;
  text-decoration: none;
  display: block;
}

/* 鼠标移上去后修改下拉菜单链接颜色 */
.dropdown-content .dropdown-content-item:hover {
  background-color: rgb(83, 150, 227);
  color: #fff;
  letter-spacing: 0.5em;
  cursor: pointer;
}

/* 在鼠标移上去后显示下拉菜单 */
.header-right:hover .dropdown-content {
  display: block;
  opacity: 1; /* 显示时变为完全不透明 */
  visibility: visible; /* 显示下拉菜单 */
  max-height: 500px; /* 设置一个足够大的max-height以确保内容能完全显示，具体值可根据内容调整 */
}
</style>
<template>
  <header class="front-header">
      <div class="header__inner fixed-header" :class="{ 'sticky-header': isSticky }">
          <div class="header__main">
              <div class="container-fluid">
                  <div class="container-front-row">
                      <div class="container-front-col-12">
                          <div class="header__main-inner">
                              <div class="header__main-left">
                                  <div class="logo">
                                      <a href="index.html" class="logo--normal">
                                          <img src="assets/img/logo/logo.png" alt="Logo">
                                      </a>
                                  </div>
                              </div>
                              <div class="header__main-center">
                                  <div class="header_list_item">
                                    <span @click="handleRoute('/front/index')" >首页</span>
                                  </div>
                                  <div class="header_list_item">
                                    <span @click="handleRoute('/front/home')" >商城</span>
                                  </div>
                                  <div class="header_list_item">
                                    <span @click="handleRoute('/front/cart')" >购物车</span>
                                  </div>
                                  <div class="header_list_item">
                                    <span @click="handleRoute('/front/order')" >订单</span>
                                  </div>
                                  <div class="header_list_item">
                                    <span @click="handleRoute('/shop/register')" >商家入驻</span>
                                  </div>
                              </div>
                              <div class="header__main-right">
                                  <div class="header-toolbar-wrap">
                                      <div class="header-toolbar">
                                          <div class="header-toolbar__item header-toolbar--search-btn">
                                              <a href="#searchForm" class="header-toolbar__btn toolbar-btn">
                                                  <i class="la la-search"></i>
                                              </a>
                                          </div>
                                          <div v-if="currentUser == null" class="header-toolbar__item header-toolbar--minicart-btn">
                                              <a href="#miniCart" class="header-toolbar__btn toolbar-btn">
                                                  <i class="la la-shopping-cart"></i>
                                                  <span>登录</span>
                                              </a>
                                          </div>
                                          <div v-else class="header-toolbar__item header-toolbar--minicart-btn">
                                              <a href="#miniCart" class="header-toolbar__btn toolbar-btn">
                                                  <i class="la la-shopping-cart"></i>
                                                  <span @click="logout">退出</span>
                                              </a>
                                          </div>
                                          <div class="header-toolbar__item d-block d-lg-none">
                                              <a href="#offcanvasMenu" class="header-toolbar__btn toolbar-btn menu-btn">
                                                  <div class="hamburger-icon">
                                                      <span></span>
                                                      <span></span>
                                                      <span></span>
                                                      <span></span>
                                                      <span></span>
                                                      <span></span>
                                                  </div>
                                              </a>
                                          </div>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </div>
  </header>
        <!-- <div class="header-right">
      <div class="header-box-right-span">
        <el-avatar v-if="currentUser.avatar" shape="square" :size="40" :src="squareUrl" />
        <span>{{ currentUser.realName }}</span>
      </div>
      <div class="dropdown-content">
        <div class="dropdown-content-item"><router-link class="itemLink" to="/user/center">个人中心</router-link></div>
        <div class="dropdown-content-item" @click="logout()">安全退出</div>
      </div>
    </div> -->
</template>
<script setup>
import { ref, watch, computed, onMounted, onUnmounted } from 'vue';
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
const handleRoute = (path) => {
  router.push(path);
};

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

// --- header动态添加开始 ---
// 1. 定义响应式变量，控制是否添加 sticky 类
const isSticky = ref(false);

// 2. 定义滚动处理函数
const handleScroll = () => {
  // 当滚动超过 50px 时添加 sticky 类，你可以根据需求调整这个数值
  // 或者使用 document.querySelector('.front-header').offsetHeight 获取实际高度
  if (window.scrollY > 50) {
    isSticky.value = true;
  } else {
    isSticky.value = false;
  }
};

// 3. 生命周期钩子：挂载时添加监听
onMounted(() => {
  window.addEventListener('scroll', handleScroll);
  // 初始化检查一次，防止页面刷新时在滚动位置
  handleScroll();
});

// 4. 生命周期钩子：卸载时移除监听，防止内存泄漏
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
// --- header动态添加结束 ---

</script>
<style>
.front-header {
  display: block;
  box-sizing: border-box;
}

.container-fluid{
  padding-left: 120px;
  padding-right: 120px;
  margin-left: auto;
  margin-right: auto;
}

.container-front-row{
  display: -ms-flexbox;
  display: flex;
  -ms-flex-wrap: wrap;
  flex-wrap: wrap;
  margin-right: -15px;
  margin-left: -15px;
}

.container-front-col-12{
  -ms-flex: 0 0 100%;
  flex: 0 0 100%;
  max-width: 100%;
}

.header__inner {
  position: relative; 
  transition: all 0.8s ease-in-out;
}

.sticky-header .header__top {
  display: none; }

.sticky-header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 999;
  margin: 0;
  background-color: #ffffff;
  -webkit-animation: fadeInDown 0.8s ease-in-out;
  -moz-animation: fadeInDown 0.8s ease-in-out;
  -ms-animation: fadeInDown 0.8s ease-in-out;
  -o-animation: fadeInDown 0.8s ease-in-out;
  animation: fadeInDown 0.8s ease-in-out;
  -webkit-box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14);
  -moz-box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14);
  -ms-box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14);
  -o-box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14);
}

.header__main-inner{
  position: relative;
  display: -webkit-box;
  display: -webkit-flex;
  display: -moz-flex;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-align: center;
  -ms-flex-align: center;
  -webkit-align-items: center;
  -moz-align-items: center;
  align-items: center;
  padding-top: 25px;
  padding-bottom: 25px;
}

.header__main-left,.header__main-left {
  -webkit-flex-shrink: 0;
  -moz-flex-shrink: 0;
  -ms-flex-negative: 0;
  flex-shrink: 0;
  -webkit-flex-basis: 18%;
  -moz-flex-basis: 18%;
  -ms-flex-preferred-size: 18%;
  flex-basis: 18%;
}

.header__main-center {
  -webkit-box-flex: 1;
  -webkit-flex-grow: 1;
  -moz-flex-grow: 1;
  -ms-flex-positive: 1;
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: space-around;
}

.header_list_item{
  font-weight: 700;
  font-size: 24px;
  color: #292323;
  line-height: 1.18; 
}
@media (max-width: 61.94em) {
  .header_list_item {
    font-size: 20px;
    line-height: 1.25; } 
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
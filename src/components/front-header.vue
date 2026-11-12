<template>
  <header class="p5-header">
    <div class="p5-header__inner" :class="{ 'is-sticky': isSticky }">
      <a class="p5-brand" href="#/front/index" @click.prevent="handleRoute('/front/index')">
        <span class="p5-brand__badge">P5</span>
        <span class="p5-brand__meta">
          <span class="p5-brand__en">Phantom Shop</span>
          <span class="p5-brand__cn">心之怪盗团</span>
        </span>
      </a>

      <nav class="p5-nav">
        <div class="p5-nav__item" @click="handleRoute('/front/index')">
          <span>首页</span><span class="p5-nav__en">Home</span>
        </div>
        <div class="p5-nav__item" @click="handleRoute('/front/home')">
          <span>商城</span><span class="p5-nav__en">Shop</span>
        </div>
        <div class="p5-nav__item" @click="handleRoute('/front/cart')">
          <span>购物车</span><span class="p5-nav__en">Cart</span>
        </div>
        <div class="p5-nav__item" @click="handleRoute('/front/order')">
          <span>订单</span><span class="p5-nav__en">Order</span>
        </div>
        <div class="p5-nav__item" @click="handleRoute('/front/user')">
          <span>我的</span><span class="p5-nav__en">Account</span>
        </div>
        <div class="p5-nav__item" @click="handleRoute('/shop/register')">
          <span>商家入驻</span><span class="p5-nav__en">Join</span>
        </div>
      </nav>

      <div class="p5-header__tools">
        <span v-if="currentUser" class="p5-header__user" @click="handleRoute('/front/user')">{{ currentUser.realName }}</span>
        <button class="p5-header__tool" @click="handleRoute('/front/cart')">Cart</button>
        <button v-if="currentUser == null" class="p5-header__tool p5-header__tool--red">Log In</button>
        <button v-else class="p5-header__tool p5-header__tool--red" @click="logout">Log Out</button>
        <button class="p5-header__admin" @click="handleRoute({ name: '管理端' })">管理后台</button>
      </div>
    </div>
    <div class="p5-header__stripe"></div>
  </header>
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

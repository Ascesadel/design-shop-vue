<template>
  <div class="aside-con">
    <!-- 整体容器：Flex 横向排列 -->
    <div class="menu-layout">
       <!-- 左侧：一级菜单列表 -->
      <!-- <div class="level-1-menu">
        <div 
          v-for="menu in allMenus" 
          :key="menu.path"
          class="menu-item-l1"
          :class="{ 'is-active': activeLevel1Path === menu.path }"
          @click="handleLevel1Click(menu)"
        >
          <el-icon v-if="menu.icon">
            <svg class="icon" aria-hidden="true">
              <use v-bind:xlink:href="menu.icon"></use>
            </svg>
          </el-icon>
          <span class="aside-header-item">{{ menu.name }}</span>
        </div>
      </div> -->

      <!-- 右侧：二级菜单列表 (仅当选中项有子菜单时显示) -->
      <!-- <div class="level-2-menu" v-if="currentChildren && currentChildren.length > 0">
        <div 
          v-for="item in currentChildren" 
          :key="item.path"
          class="menu-item-l2"
          :class="{ 'is-active': editableTabsValue === item.path }"
          @click="openTab(item)"
        >
          <el-icon v-if="item.icon">
            <svg class="icon" aria-hidden="true">
              <use v-bind:xlink:href="item.icon"></use>
            </svg>
          </el-icon>
          <span class="aside-header-item-child">{{ item.name }}</span>
        </div>
      </div> -->

    </div>
    <el-menu active-text-color="#ffd04b" background-color="#003a6c " class="el-menu-vertical-demo" :default-active="editableTabsValue" text-color="#fff" :collapse="isCollapse" :router="true">
      <el-menu-item index="/dashboard">
        <Icon :iconHref="'#icon-shouye'" />
        <span class="aside-header-item">首页</span>
      </el-menu-item>

      <el-menu-item index="/sys/role">
        <span>系统-权限角色</span>
      </el-menu-item>

      <el-menu-item index="/sys/menu">
        <span>系统-路由菜单</span>
      </el-menu-item>

      <el-sub-menu index="/shop" >
        <template #title>店铺管理</template>
        <el-menu-item index="/shop/list">店铺列表</el-menu-item>
        <el-menu-item index="/shop/review">店铺审核</el-menu-item>
        <el-menu-item index="/shop/log">店铺日志</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="/goods" >
        <template #title>商品管理</template>
        <el-menu-item index="/goods/category">商品分类</el-menu-item>
        <el-menu-item index="/goods/template">商品规格</el-menu-item>
        <el-menu-item index="/goods/list">商品列表</el-menu-item>
        <el-menu-item index="/goods/review">商品审核</el-menu-item>
        <el-menu-item index="/goods/log">商品日志</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="/address" >
        <template #title>收货地址</template>
        <el-menu-item index="/address/list">地址列表</el-menu-item>
      </el-sub-menu>

      <div v-for="menu in menuList" :key="menu.path">
        <el-sub-menu :index="menu.path" v-if="menu.children && menu.children.length > 0 && menu.menuType !== 'C'">
          <template #title>
            <el-icon>
              <svg class="icon" aria-hidden="true">
                <use v-bind:xlink:href="menu.icon"></use>
              </svg>
            </el-icon>
            <span class="aside-header-item">{{ menu.name }}</span>
          </template>
          <el-menu-item :index="item.path" :key="item.path" v-for="item in menu.children" @click="openTab(item)">
            <el-icon>
              <svg class="icon" aria-hidden="true">
                <use v-bind:xlink:href="item.icon"></use>
              </svg>
            </el-icon>
            <span class="aside-header-item-child">{{ item.name }}</span>
          </el-menu-item>
        </el-sub-menu>

        <el-menu-item :index="menu.path" v-else-if="!menu.children || (menu.children.length === 0 && menu.menuType === 'C')" @click="openTab(menu)">
          <el-icon>
            <svg class="icon" aria-hidden="true">
              <use v-bind:xlink:href="menu.icon"></use>
            </svg>
          </el-icon>
          <span class="aside-header-item">{{ menu.name }}</span>
        </el-menu-item>
      </div>
    </el-menu>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue';
import store from '@/store';
import { useRouter } from "vue-router";
import Icon from '@/components/Icon.vue';
const activeIndex = ref();
const router = useRouter();

const isCollapse = computed(() => store.state.isCollapse);

const menuList = ref(store.getters.GET_MENULIST);

// function changeIndex(index) {
//   activeIndex.value = index;
//   store.commit('SET_INDICES', index);
// }

const openTab = (item) => {
  store.commit('ADD_TABS', item);
}

const editableTabsValue = ref(store.state.editableTabsValue)
const refreshTabs = () => {
  editableTabsValue.value = store.state.editableTabsValue;
}
watch(store.state, () => {
  refreshTabs();
}, { deep: true, immediate: true })

// watch(router.currentRoute, (oldIndex, NewIndex) => {
//   changeIndex(oldIndex.path);
// })

// onMounted(() => {
//   activeIndex.value = store.getters.GET_INDICES
// })
</script>
<style>
.aside-con {
  height: 100%;
  width: 100%;
  /* background-color: #003a6c; */
  box-sizing: inherit;
}
.aside-header-item {
  font-size: 1rem;
  letter-spacing: 0.25rem;
  font-weight: bold;
  font-style: normal;
}

.aside-header-item-child {
  font-size: 0.9rem;
  letter-spacing: 0.25rem;
  font-weight: bold;
  font-style: normal;
}

.el-menu-vertical-demo {
  height: 100%;
  overflow: auto;
}

.el-menu-vertical-demo:not(.el-menu--collapse) {
  width: 200px;
}

.el-menu--horizontal {
  --el-menu-horizontal-height: 100%;
}
</style>
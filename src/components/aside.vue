<template>
  <div class="aside-primary-sidebar">
    <div class="logo-box">
        <span>LOGO</span>
    </div>
    <div class="aside-menu-container">
        <div class="aside-menu-container-parent">
            <el-menu
                :default-active="activePrimaryIndex"
                :collapse="currentSubMenu.length > 0"
                class="primary-menu custom-width-menu"
                @select="handlePrimarySelect"
            >
                <el-menu-item
                v-for="item in menuDemoList"
                :key="item.index"
                :index="item.index"
                >
                <el-icon><component :is="item.icon" /></el-icon>
                <template #title>{{ item.title }}</template>
                </el-menu-item>
            </el-menu>
        </div>
        <div class="aside-menu-container-children secondary-sidebar" v-if="currentSubMenu.length > 0">
        <div class="sub-menu-header">
            {{ currentPrimaryTitle }}
        </div>
        <!-- 递归渲染子菜单组件 -->
            <div class="sub-menu-list">
            <template v-for="item in currentSubMenu" :key="item.index">
            <!-- 情况1: 有子菜单，渲染为折叠面板或嵌套列表 -->
            <div v-if="item.children && item.children.length > 0" class="sub-menu-group">
                <div 
                class="sub-menu-title" 
                @click="toggleExpand(item.index)"
                >
                <span>{{ item.title }}</span>
                <el-icon class="expand-icon" :class="{ 'is-expanded': expandedPaths.includes(item.index) }">
                    <ArrowRight />
                </el-icon>
                </div>
                <!-- 子菜单列表：直接遍历 children，不再递归调用组件 -->
                <div v-show="expandedPaths.includes(item.index)" class="sub-menu-children">
                <div 
                    v-for="child in item.children" 
                    :key="child.index"
                    class="sub-menu-item child-item"
                    :class="{ 'sub-menu-item-active': activeSubIndex === child.index }"
                    @click="handleItemClick(child.index)"
                >
                    <!-- 如果子项还有图标，也可以在这里显示 -->
                    <span>{{ child.title }}</span>
                </div>
                </div>
            </div>

            <!-- 情况2: 无子菜单，渲染为可点击链接 -->
            <div 
                v-else 
                class="sub-menu-item"
                :class="{ 'sub-menu-item-active': activeSubIndex === item.index }"
                @click="handleItemClick(item.index)"
            >
                {{ item.title }}
            </div>
            </template>
        </div>
        </div>
        
    </div>
        
  </div>    
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue';
import store from '@/store';
import { useRouter } from "vue-router";
import {
  ArrowRight, 
  HomeFilled, 
  Setting, 
  User, 
  Menu, 
  Document, 
  Odometer 
} from '@element-plus/icons-vue'
import Icon from '@/components/Icon.vue';
const activeIndex = ref();
const router = useRouter();

const menuDemoList = ref([
  {
    index: '/dashboard',
    title: '首页',
    // icon: '#icon-shouye' 
  },
  {
    index: '/sys/role',
    title: '系统-权限角色'
  },
  {
    index: '/sys/menu',
    title: '系统-路由菜单'
  },
  {
    index: '/shop',
    title: '店铺管理',
    children: [
      { index: '/shop/list', title: '店铺列表' },
      { index: '/shop/review', title: '店铺审核' },
      { index: '/shop/log', title: '店铺日志' }
    ]
  },
  {
    index: '/goods',
    title: '商品管理',
    children: [
      { index: '/goods/category', title: '商品分类' },
      { index: '/goods/template', title: '商品规格' },
      { index: '/goods/list', title: '商品列表' },
      { index: '/goods/review', title: '商品审核' },
      { index: '/goods/log', title: '商品日志' }
    ]
  },
  {
    index: '/address',
    title: '收货地址',
    children: [
      { index: '/address/list', title: '地址列表' }
    ]
  },
  {
    index: '/order',
    title: '订单管理',
    children: [
      { index: '/order/detail/list', title: '订单列表' }
    ]
  }
])

const menuHasChildren = ref(false)
const menuChildrenDemoList = ref([])

// const isCollapse = computed(() => store.state.isCollapse);

// const menuList = ref(store.getters.GET_MENULIST);

// function changeIndex(index) {
//   activeIndex.value = index;
//   store.commit('SET_INDICES', index);
// }

const openTab = (item) => {
  store.commit('ADD_TABS', item);
}

const handleMenuClick = (menuData) => {
  console.log('--- 点击菜单触发 ---')
  console.log('当前菜单完整数据:', menuData)
  if (menuData.children && menuData.children.length > 0) {
    console.log('这是一个父级菜单，包含子项:', menuData.children)
    menuHasChildren.value = true
    menuChildrenDemoList.value = menuData.children
  } else {
    console.log('这是一个叶子菜单，没有子项')
    menuHasChildren.value = false
    menuChildrenDemoList.value = []
  }
}

const editableTabsValue = ref(store.state.editableTabsValue)
const refreshTabs = () => {
  editableTabsValue.value = store.state.editableTabsValue;
}
watch(store.state, () => {
  refreshTabs();
}, { deep: true, immediate: true })


const activePrimaryIndex = ref('/dashboard')
const currentSubMenu = ref([])
const currentPrimaryTitle = ref('')

const activeSubIndex = ref('')

// 处理一级菜单点击
const handlePrimarySelect = (index, indexPath, item) => {
  activePrimaryIndex.value = index
  
  // 查找对应的菜单项
  const menuItem = menuDemoList.value.find(item => item.index === index);

  currentPrimaryTitle.value = menuItem.title;
  
  if (menuItem) {
    // 如果有子菜单，显示在右侧栏；如果没有，直接执行跳转逻辑
    if (menuItem.children && menuItem.children.length > 0) {
      currentSubMenu.value = menuItem.children
      handleNavigate(menuItem.children[0].index);
    } else {
      currentSubMenu.value = []
      handleNavigate(index)
    }
  }
}

// 统一的路由跳转处理（仅打印）
const handleNavigate = (path) => {
  console.log(`[Router Navigation] Jumping to path: ${path}`)
  // 在实际项目中，这里会调用 router.push(path)
  activeSubIndex.value = path;
  router.push(path);
}

// 记录当前层级中展开的路径
const expandedPaths = ref([])

const toggleExpand = (path) => {
  const index = expandedPaths.value.indexOf(path)
  if (index > -1) {
    expandedPaths.value.splice(index, 1)
  } else {
    expandedPaths.value.push(path)
  }
}

const handleItemClick = (path) => {
  handleNavigate(path)
}

const handleChildNavigate = (path) => {
  handleNavigate(path)
}

// watch(router.currentRoute, (oldIndex, NewIndex) => {
//   changeIndex(oldIndex.path);
// })

// onMounted(() => {
//   activeIndex.value = store.getters.GET_INDICES
// })
</script>
<style>
 .aside-primary-sidebar {
  height: 100%;
  background-color: #304156;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #e6e6e6;
}

.logo-box {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: bold;
  background-color: #263445;
}

.aside-menu-container{
  display: flex;
  flex: 1;
}

.aside-menu-container-children{
  width: 14rem;
}

.primary-menu {
  border-right: none;
  background-color: transparent;
}

/* .aside-menu-container-parent:has(.custom-width-menu:not(.el-menu--collapse)) {
  width: 14rem;
  transition: width 0.3s;
} */

.primary-menu .el-menu-item {
  color: #bfcbd9;
  height: 60px;
  line-height: 60px;
  margin: 0;
  padding: 0 !important;
  display: flex;
  justify-content: center;
  align-items: center;
}

.primary-menu .el-menu-item.is-active {
  color: #409EFF;
  background-color: rgba(64, 158, 255, 0.1);
}

.primary-menu .el-icon {
  font-size: 20px;
}

/* 中间二级菜单样式 */
.secondary-sidebar {
  background-color: #fff;
  border-right: 1px solid #e6e6e6;
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
}

.sub-menu-header {
  height: 60px;
  line-height: 60px;
  padding-left: 20px;
  font-weight: bold;
  color: #303133;
  border-bottom: 1px solid #ebeef5;
}

.sub-menu-list {
  padding: 10px 0;
}

.sub-menu-group {
  margin-bottom: 5px;
}

.sub-menu-title {
  padding: 12px 20px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #606266;
  font-size: 14px;
  transition: background-color 0.3s;
}

.sub-menu-title:hover {
  background-color: #f5f7fa;
  color: #409EFF;
}

.expand-icon {
  transition: transform 0.3s;
  font-size: 12px;
}

.expand-icon.is-expanded {
  transform: rotate(90deg);
}

.sub-menu-children {
  background-color: #fafafa;
  /* 缩进效果 */
  margin-left: 10px;
  border-left: 2px solid #ebeef5;
}

.sub-menu-item {
  padding: 10px 20px 10px 30px; /* 增加左内边距以体现层级 */
  cursor: pointer;
  color: #909399;
  font-size: 13px;
  transition: all 0.3s;
}

.sub-menu-item:hover {
  color: #409EFF;
  background-color: #ecf5ff;
}

.sub-menu-item-active{
  color: #409EFF;
  font-size: 16px;
  font-weight: bold;
}

</style>
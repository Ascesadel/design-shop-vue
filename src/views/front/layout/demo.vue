<template>
  <div class="zt-layout">
    <!-- 顶部全宽导航栏 -->
    <header class="zt-layout__header">
      <div class="zt-layout__header-left">
        <img class="zt-layout__logo" :src="logo" alt="logo" style="height: 24px" />
        <span class="zt-layout__title">{{ title }}</span>
      </div>
      <!-- 右侧用户操作区，可替换为你的自定义组件 -->
      <div class="zt-layout__header-right">
        <el-dropdown>
          <span class="el-dropdown-link">
            <el-icon><User /></span>
            {{ initialState?.currentUser?.name || '管理员' }}
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click.native="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>

    <div class="zt-layout__body">
      <!-- 左侧一级模块卡片导航 -->
      <aside class="zt-layout__left-menu">
        <div class="zt-layout__pfm-col">
          <div
            v-for="(item, index) in allMenus"
            v-if="item.name"
            :key="item.path || index"
            class="zt-layout__pfm-card"
            :class="{ 'zt-layout__pfm-card-active': menuIndex === index }"
            @click="getMenu(index, allMenus)"
          >
            <span class="zt-layout__pfm-card-icon">
              <component :is="item.icon" />
            </span>
            <div class="zt-layout__pfm-card-text">{{ item.name }}</div>
          </div>
        </div>
      </aside>

      <!-- 右侧内容区域 + 二级侧边栏菜单 -->
      <main class="zt-layout__contain">
        <el-container v-if="menus.length > 0">
          <el-aside width="200px" style="background: #ffffff">
            <el-menu
              :default-active="selectedKeys[0]"
              mode="inline"
              :router="false"
              @select="handleMenuSelect"
            >
              <el-menu-item
                v-for="item in menus"
                :key="item.path"
                :index="item.path"
              >
                <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
                <span>{{ item.name }}</span>
              </el-menu-item>
            </el-menu>
          </el-aside>
          <el-main class="zt-layout__page-content">
            <router-view />
          </el-main>
        </el-container>
        <div v-else class="zt-layout__page-content">
          <router-view />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { User } from '@element-plus/icons-vue'

// 组件 Props 定义
const props = defineProps({
  initialState: {
    type: Object,
    default: () => ({})
  },
  logo: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['logout'])

const router = useRouter()
const route = useRoute()

// 状态管理
const menus = ref([])
const allMenus = ref([])
const menuIndex = ref(0)
const bPath = ref('')
const selectedKeys = ref(['/'])

// 统一判断菜单是否需要在新窗口打开
function isBlankTarget(item) {
  const p = item.path || ''
  if (p.startsWith('http://') || p.startsWith('https://')) return true
  const q = item.query || ''
  if (q.includes('target=_blank')) return true
  return false
}

// 归一化处理跳转路径
function normalizeOpenPath(item) {
  const p = item.path || ''
  if (p.startsWith('http://') || p.startsWith('https://') || p.startsWith('/')) return p
  return '/' + p
}

// 根据下标获取菜单，navigate 控制是否自动跳转
const getMenu = (index, menuList, navigate = true) => {
  menuIndex.value = index
  const currentMenu = menuList[index]
  const bp = currentMenu.path || ''

  // 外链/新窗口菜单：新窗口打开
  if (isBlankTarget(currentMenu) && bp) {
    bPath.value = ''
    menus.value = []
    selectedKeys.value = ['/']
    if (navigate) window.open(normalizeOpenPath(currentMenu), '_blank')
    return
  }

  const ms = currentMenu.routes || []

  // 顶级页面菜单（无子路由，自身有 component）
  if (ms.length === 0 && currentMenu.component) {
    bPath.value = ''
    menus.value = []
    const fullPath = bp.startsWith('/') ? bp : '/' + bp
    selectedKeys.value = [fullPath]
    if (navigate) {
      router.push({ path: fullPath })
    }
    return
  }

  bPath.value = bp
  menus.value = ms

  if (!navigate) return

  // 有子菜单：跳转第一个非外链子页面
  if (bp && ms.length > 0 && ms[0]?.path) {
    const firstItem = ms[0]
    if (isBlankTarget(firstItem)) {
      selectedKeys.value = ['/']
    } else {
      selectedKeys.value = ['/' + ms[0]?.path]
      router.push({
        path: bp + '/' + ms[0]?.path
      })
    }
  } else {
    selectedKeys.value = ['/']
    router.push({ path: '/' })
  }
}

// 根据当前路径查找匹配的顶级菜单索引
const findMenuIndexByPath = (pathname, menuList) => {
  for (let i = 0; i < menuList.length; i++) {
    const item = menuList[i]
    if (!item.path || !item.name) continue
    if (isBlankTarget(item)) continue
    const topAbs = '/' + String(item.path).replace(/^\/+/, '')
    const routes = item.routes
    const matched = pathname === topAbs || pathname.startsWith(topAbs + '/')
    if (matched && ((routes && routes.length > 0) || (!routes && item.component))) {
      return i
    }
  }
  return 0
}

// 在子菜单树中找最深匹配的子项 key，用于详情页保持菜单高亮
const findDeepestChildKey = (pathname, routes, base) => {
  let best = ''
  const walk = (items, parentAbs) => {
    ;(items || []).forEach((item) => {
      const p = String(item.path || '')
      if (!p || p.startsWith('http://') || p.startsWith('https://')) return
      const abs = parentAbs + '/' + p.replace(/^\/+/, '')
      if (pathname === abs || pathname.startsWith(abs + '/')) {
        const key = '/' + abs.slice(base.length + 1)
        if (key.length > best.length) best = key
        walk(item.routes, abs)
      }
    })
  }
  walk(routes, base)
  return best
}

// 按当前路径同步菜单状态
const syncMenuByPath = (pathname, menuList) => {
  if (!menuList || menuList.length === 0) return
  const idx = findMenuIndexByPath(pathname, menuList)
  const currentTop = menuList[idx]
  if (!currentTop) return

  menuIndex.value = idx
  if (isBlankTarget(currentTop)) {
    bPath.value = ''
    menus.value = []
    selectedKeys.value = ['/']
    return
  }

  const topRoutes = currentTop.routes || []
  if (topRoutes.length === 0) {
    bPath.value = ''
    menus.value = []
    selectedKeys.value = [pathname]
    return
  }

  const base = '/' + String(currentTop.path || '').replace(/^\/+/, '')
  bPath.value = String(currentTop.path || '')
  menus.value = topRoutes

  const relative = pathname.startsWith(base + '/') ? pathname.slice(base.length + 1) : ''
  const prefixKey = findDeepestChildKey(pathname, topRoutes, base)
  selectedKeys.value = [prefixKey || (relative ? '/' + relative : '/')]
}

// 二级菜单点击事件
const handleMenuSelect = (index) => {
  const targetItem = menus.value.find(item => item.path === index)
  if (!targetItem) return

  if (isBlankTarget(targetItem) && targetItem.path) {
    window.open(normalizeOpenPath(targetItem), '_blank')
    return
  }

  const { path = '', query } = targetItem
  const qs = query && !query.includes('target=_blank') ? '?' + query : ''
  router.push({
    path: bPath.value + path + qs
  })
}

// 初始化加载菜单
onMounted(() => {
  if (!props.initialState?.currentUser?.userId) {
    menus.value = []
    return
  }
  
  // 这里替换为你的实际接口请求，获取动态菜单
  // getRoutersInfo().then(data => {
  //   allMenus.value = data
  //   syncMenuByPath(router.currentRoute.value.path, data)
  // })

  // 模拟静态菜单数据，实际项目替换为接口返回
  allMenus.value = [
    {
      name: '首页',
      path: '/home',
      icon: 'HomeFilled',
      routes: [
        { name: '工作台', path: 'dashboard' },
        { name: '数据分析', path: 'analysis' }
      ]
    },
    {
      name: '系统管理',
      path: '/system',
      icon: 'Setting',
      routes: [
        { name: '用户管理', path: 'user' },
        { name: '角色管理', path: 'role' },
        { name: '菜单管理', path: 'menu' }
      ]
    },
    {
      name: '监控大屏',
      path: '/bigscreen',
      query: 'target=_blank',
      icon: 'Monitor'
    }
  ]
  syncMenuByPath(router.currentRoute.value.path, allMenus.value)
})

// 
</script>

<style scoped>
.zt-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.zt-layout__header {
  height: 56px;
  background: #ffffff;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.zt-layout__header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.zt-layout__title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.zt-layout__header-right {
  display: flex;
  align-items: center;
}

.zt-layout__body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.zt-layout__left-menu {
  width: 80px;
  background: #fafafa;
  border-right: 1px solid #f0f0f0;
  padding: 16px 0;
}

.zt-layout__pfm-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}

.zt-layout__pfm-card {
  width: 64px;
  height: 72px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  cursor: pointer;
  color: #666;
  transition: all 0.3s;
}

.zt-layout__pfm-card:hover {
  background: #e6f7ff;
  color: #1890ff;
}

.zt-layout__pfm-card-active {
  background: #e6f7ff;
  color: #1890ff;
}

.zt-layout__pfm-card-icon {
  font-size: 20px;
  margin-bottom: 4px;
}

.zt-layout__pfm-card-text {
  font-size: 12px;
  line-height: 1.2;
}

.zt-layout__contain {
  flex: 1;
  overflow: hidden;
}

.zt-layout__page-content {
  padding: 12px;
  height: calc(100vh - 56px);
  overflow: auto;
  background: #f5f7fa;
}

.el-dropdown-link {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
}
</style>

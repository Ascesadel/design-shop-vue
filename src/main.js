import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// P5R 浅色主题样式（用户端）
import './styles/p5r/index.css'

import './assets/font/iconfont.css'
import './assets/font/iconfont.js'

// 路由守卫
// import '@/router/permission.js'

// 汉化
import zhCn from 'element-plus/es/locale/lang/zh-cn'

createApp(App).use(ElementPlus, {
    locale: zhCn,
}).use(store).use(router).mount('#app')

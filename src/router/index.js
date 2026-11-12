import { createRouter, createWebHashHistory } from 'vue-router';

import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
NProgress.configure({
  easing: 'ease', // 动画方式
  speed: 500, // 递增进度条的速度
  showSpinner: false, // 是否显示加载ico
  trickleSpeed: 200, // 自动递增间隔
  minimum: 0.3,// 初始化时的最小百分比,
})

const routes = [
  {
    path: '/',
    name: 'demo页',
    component: () => import('../views/login/index.vue')
  },
  {
    path: '/dashboard',
    name: '管理端',
    component: () => import('../views/manager/layout/index.vue'),
    redirect: '/home',
    children: [
      {
        path: '/home',
        name: '首页',
        component: () => import('../views/manager/home/index.vue')
      },
      {
        path: '/sys/role',
        name: 'sys role',
        component: () => import('../views/manager/sys/role/index.vue')
      },
      {
        path: '/sys/menu',
        name: 'sys menu',
        component: () => import('../views/manager/sys/menu/index.vue')
      },

      {
        path: '/shop/list',
        name: 'shop list',
        component: () => import('../views/manager/shop/list/index.vue')
      },
      {
        path: '/shop/review',
        name: 'shop review',
        component: () => import('../views/manager/shop/review/index.vue')
      },
      {
        path: '/shop/log',
        name: 'shop log',
        component: () => import('../views/manager/shop/log/index.vue')
      },

      {
        path: '/goods/category',
        name: 'goods category',
        component: () => import('../views/manager/goods/category/index.vue')
      },
      {
        path: '/goods/list',
        name: 'goods list',
        component: () => import('../views/manager/goods/list/index.vue')
      },
      {
        path: '/goods/add',
        name: 'goods add',
        component: () => import('../views/manager/goods/add/index.vue')
      },
      {
        path: '/goods/template',
        name: 'goods template',
        component: () => import('../views/manager/goods/template/index.vue')
      },
      {
        path: '/goods/review',
        name: 'goods review',
        component: () => import('../views/manager/goods/review/index.vue')
      },
      {
        path: '/goods/log',
        name: 'goods log',
        component: () => import('../views/manager/goods/log/index.vue')
      },

      {
        path: '/address/list',
        name: 'address list',
        component: () => import('../views/manager/address/list/index.vue')
      },

      {
        path: '/order/detail/list',
        name: 'order detail list',
        component: () => import('../views/manager/order/detailList/index.vue')
      },
    ]
  },
  {
    path: '/front/layout',
    name: '商城用户端',
    component: () => import('../views/front/layout/index.vue'),
    redirect: '/front/index',
    children: [
      {
        path: '/front/index',
        name: '商城首页',
        component: () => import('../views/front/index/index.vue')
      },
      {
        path: '/front/goods/search',
        name: '商品搜索',
        component: () => import('../views/front/goodsSearch/index.vue')
      },
      {
        path: '/front/goods/info',
        name: '商品详情',
        component: () => import('../views/front/goodsInfo/index.vue')
      },
      {
        path: '/front/goods/buy',
        name: '订单创建',
        component: () => import('../views/front/orderGenerate/index.vue')
      },
      {
        path: '/front/order/pay',
        name: '订单支付',
        component: () => import('../views/front/orderPay/index.vue')
      },
      {
        path: '/shop/register',
        name: '商家入驻',
        component: () => import('../views/front/shopRegister/index.vue')
      },
      {
        path: '/front/home',
        name: '商城商品',
        redirect: '/front/goods/search'
      },
      {
        path: '/front/user',
        name: '个人中心',
        component: () => import('../views/front/user/index.vue')
      },
      {
        path: '/front/order/pay/result',
        name: '支付结果',
        component: () => import('../views/front/payResult/index.vue')
      },
      {
        path: '/front/cart',
        name: '购物车',
        component: () => import('../views/front/cart/index.vue')
      },
      {
        path: '/front/order',
        name: '订单',
        component: () => import('../views/front/order/index.vue')
      }
    ]
  },
  {
    path: '/login',
    name: '登录',
    component: () => import('../views/login/index.vue')
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router

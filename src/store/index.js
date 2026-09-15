import { createStore } from 'vuex';
import router from '@/router';

export default createStore({
  state: {
    token: sessionStorage.getItem("token") || "",
    menuList: JSON.parse(sessionStorage.getItem("menuList")) || {},
    userInfo: JSON.parse(sessionStorage.getItem("userInfo")) || {},
    userBuyList: JSON.parse(sessionStorage.getItem("userBuyList")) || {},
    hasRoutes: false,
    isCollapse: false,
    editableTabsValue: '/index',
    editableTabs: [
      {
        title: '首页',
        name: '/index'
      }
    ],
  },
  getters: {
    GET_TOKEN: state => {
      return state.token;
    },
    GET_MENULIST: state => {
      return state.menuList;
    },
    GET_USERINFO: state => {
      return state.userInfo;
    },
    GET_ROUTES_STATE: state => {
      return state.hasRoutes;
    },
    GET_USER_BUY_LIST: state => {
      return state.userBuyList;
    },
  },
  mutations: {
    SET_TOKEN: (state, token) => {
      state.token = token;
      sessionStorage.setItem("token", token);
    },
    SET_MENULIST: (state, menuList) => {
      const menu = JSON.stringify(menuList);
      state.menuList = JSON.parse(menu);
      sessionStorage.setItem("menuList", menu);
    },
    SET_USERINFO: (state, userInfo) => {
      const user = JSON.stringify(userInfo);
      state.userInfo = JSON.parse(user);
      sessionStorage.setItem("userInfo", user);
    },
    SET_ROUTES_STATE: (state, hasRoutes) => {
      state.hasRoutes = hasRoutes
    },
    SET_USER_BUY_LIST: (state, list) => {
      const goodList = JSON.stringify(list);
      state.userBuyList = JSON.parse(goodList);
      sessionStorage.setItem("userBuyList", goodList);
    },
    collapseChange(state) {
      state.isCollapse = state.isCollapse ? false : true;
    },
    ADD_TABS: (state, tab) => {
      if (state.editableTabs.findIndex(e => e.name === tab.path) === -1) {
        state.editableTabs.push({
          title: tab.name,
          name: tab.path
        })
      }
      state.editableTabsValue = tab.path
    },
    RESET_TABS: (state) => {
      state.editableTabsValue = '/index',
        state.editableTabs = [
          {
            title: '首页',
            name: '/index'
          }
        ]
    },
    RESET_STATE(state) {
      state.token = '';
      state.menuList = {};
      state.userInfo = {};
      state.hasRoutes = false;
      state.editableTabsValue = '/index';
      state.editableTabs = [
        {
          title: '首页',
          name: '/index'
        }
      ];
    }
  },
  actions: {
    logout({ commit }) {
      window.sessionStorage.clear();
      commit('RESET_STATE');
      router.replace("/login")
    },
  },
  modules: {
  }
})

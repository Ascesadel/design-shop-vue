<template>
  <div class="user-center-container">
    <el-row :gutter="20">
      <el-col :span="10">
        <el-card class="box-card" style="background-color:transparent;">
          <template v-slot:header>
            <div class="clearfix">
              <span>个人信息</span>
            </div>
          </template>
          <div>
            <div class="text-center">
              <avatar :user="currentUser"></avatar>
            </div>
            <ul class="list-group list-group-striped">
              <li class="list-group-item">
                <el-icon><svg class="icon" aria-hidden="true">
                    <use xlink:href="#icon-yonghumingcheng"></use>
                  </svg></el-icon>&nbsp;&nbsp;用户名称
                <div class="pull-right">{{ currentUser.username }}</div>
              </li>
              <li class="list-group-item">
                <el-icon><svg class="icon" aria-hidden="true">
                    <use xlink:href="#icon-shoujihaoma12"></use>
                  </svg></el-icon>&nbsp;&nbsp;手机号码
                <div class="pull-right">{{ currentUser.phone }}
                </div>
              </li>
              <li class="list-group-item">
                <el-icon><svg class="icon" aria-hidden="true">
                    <use xlink:href="#icon-youxiang"></use>
                  </svg></el-icon>&nbsp;&nbsp;用户邮箱
                <div class="pull-right">{{ currentUser.email }}</div>
              </li>
              <li class="list-group-item">
                <el-icon><svg class="icon" aria-hidden="true">
                    <use xlink:href="#icon-jiaoseshouquan"></use>
                  </svg></el-icon>&nbsp;&nbsp;所属角色
                <div class="pull-right">{{ currentUser.roles }}</div>
              </li>
              <li class="list-group-item">
                <el-icon><svg class="icon" aria-hidden="true">
                    <use xlink:href="#icon-riqixuanze"></use>
                  </svg></el-icon>&nbsp;&nbsp;创建时间
                <div class="pull-right">
                  {{ formatDate(currentUser.createTime) }}</div>
              </li>
              <li class="list-group-item">
                <el-icon><svg class="icon" aria-hidden="true">
                    <use xlink:href="#icon-riqixuanze"></use>
                  </svg></el-icon>&nbsp;&nbsp;最近登录
                <div class="pull-right">
                  {{ formatDate(currentUser.lastLoginTime) }}</div>
              </li>
            </ul>
          </div>
        </el-card>
      </el-col>
      <el-col :span="14">
        <el-card style="background-color:transparent;">
          <template v-slot:header>
            <div class="clearfix">
              <span>基本资料</span>
            </div>
          </template>
          <el-tabs v-model="activeTab">
            <el-tab-pane label="基本资料" name="userinfo">
              <userInfo :user="currentUser"></userInfo>
            </el-tab-pane>
            <el-tab-pane label="修改密码" name="resetPwd">
              <resetPwd :user="currentUser"></resetPwd>
            </el-tab-pane>
            <el-tab-pane label="详细信息" name="info">
              <info></info>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
    </el-row>
  </div>

</template>
<script setup>
import avatar from './component/avatar.vue';
import userInfo from './component/userInfo.vue';
import resetPwd from './component/resetPwd.vue';
import info from './component/info.vue'
import { ref, onMounted } from 'vue'
import store from '@/store'
import { formatDate } from '@/util/formatDate.js'
const currentUser = ref(store.getters.GET_USERINFO);
const activeTab = ref("userinfo");
</script>
<style>
.list-group-striped > .list-group-item {
  border-left: 0;
  border-right: 0;
  border-radius: 0;
  padding-left: 0;
  padding-right: 0;
}

.list-group-item {
  border-bottom: 1px solid #e7eaec;
  border-top: 1px solid #e7eaec;
  margin-bottom: -1px;
  padding: 11px 0;
  font-size: 13px;
}

.pull-right {
  float: right !important;
}

.el-card.is-always-shadow {
  height: 100%;
}

.el-card is-always-shadow {
  height: 100%;
}

.icon {
  width: 1em;
  height: 1em;
  vertical-align: -0.15em;
  fill: currentColor;
  overflow: hidden;
}
</style>
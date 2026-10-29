<template>
  <div class="manage-layout-container">
    <el-container class="layout-container">
      <el-aside width="auto">
        <Aside />
      </el-aside>
      <el-container>
        <el-header style="border-bottom: 1px solid;">
          <Header />
        </el-header>
        <el-main class="layout-main-container">
          <router-view></router-view>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>
<script setup>
import Aside from '@/components/aside.vue';
import Header from '@/components/header.vue';

</script>
<style>
@import "@/style/common.css";
.manage-layout-container {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0;
  margin: 0;
  overscroll-behavior: none;
  color: inherit;
  box-sizing: border-box;
}

.layout-container {
  width: 100%;
  height: 100%;
  display: flex;
  position: relative;
}

.layout-main-container{
  display: flex;
  flex-direction: column;
  background-color: #f0f2f5;
}
</style>
<template>
  <div class="layout-idx">
    <el-container>
      <el-aside width="auto">
        <Aside />
      </el-aside>
      <el-container>
        <el-header style="border-bottom: 1px solid;">
          <Header />
        </el-header>
        <el-main style="background-color: #f0f2f5;">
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
.layout-idx {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
}

.el-container{
  height: 100%;
}
</style>
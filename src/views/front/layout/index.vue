<template>
  <div class="front-layout-idx p5-page p5-layout">
    <el-container>
      <Header />
      <el-main><router-view></router-view></el-main>
      <el-footer>
        <Footer />
      </el-footer>
    </el-container>
  </div>
</template>
<script setup>
import Header from '@/components/front-header.vue';
import Footer from '@/components/front-footer.vue';

</script>
<style>
@import "@/style/common.css";
.front-layout-idx {
  width: 100%;
  position: relative;
  height: 100%;
}

@media (max-width: 768px) {
  .layout-full-height {
    min-height: 100%; 
    height: auto;
  }
}
</style>
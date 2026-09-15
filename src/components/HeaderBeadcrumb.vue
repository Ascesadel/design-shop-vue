<template>
  <el-icon>
    <svg class="icon" aria-hidden="true">
      <use xlink:href="#icon-zhuye-"></use>
    </svg>
  </el-icon>
  <el-breadcrumb separator="/">
    <el-breadcrumb-item v-for="(item, index) in breadcrumbList" :key="index">
      <span class="root" v-if="parentName && index > 0 && item.name != parentName">
        {{ parentName }}&nbsp;&nbsp;/&nbsp;&nbsp;</span>
      <span class="leaf" v-if="(index == breadcrumbList.length - 1) && item.name != parentName">{{ item.name }}
      </span>
      <span class="root" v-else>{{ item.name }}</span>
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>
<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import store from "@/store";

const route = useRoute();
const breadcrumbList = ref([]);
const parentName = ref("")
const initBreadcrumbList = () => {
  breadcrumbList.value = route.matched;
  parentName.value = route.meta.parentName;
}
watch(route, () => {
  initBreadcrumbList();
}, { deep: true, immediate: true })
</script>
<style>
.leaf {
  cursor: text;
  color: #666;
  font-weight: 600;
}

.root {
  color: #666;
  font-weight: 600;
}

.icon {
  width: 1em;
  height: 1em;
  vertical-align: -0.15em;
  fill: currentColor;
  overflow: hidden;
}
</style>
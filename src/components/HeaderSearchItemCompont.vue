<template>
  <div class="search-item">
    <span v-if="label" class="search-item__label" :style="{ width: labelWidth }">
      {{ label }}<span v-if="colon" class="search-item__colon">：</span>
    </span>
    <div class="search-item__control" :style="{ width: controlWidth }">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** 左侧标签文本 */
  label: {
    type: String,
    default: ''
  },
  /** 标签宽度，默认自动适应文字；传入数字/字符串固定宽度，如 '80px' 或 80 */
  labelWidth: {
    type: [String, Number],
    default: 'auto'
  },
  /** 右侧控件宽度，默认 180px；传入数字/字符串自定义 */
  width: {
    type: [String, Number],
    default: 180
  },
  /** 是否显示冒号 */
  colon: {
    type: Boolean,
    default: true
  }
})

const controlWidth = computed(() => {
  const w = props.width
  if (typeof w === 'number') return `${w}px`
  return w
})
</script>

<style scoped>
.search-item {
  display: inline-flex;
  align-items: center;
  height: 32px;
  flex-shrink: 0;
  font-size: 14px;
  color: #303133;
}

.search-item__label {
  flex-shrink: 0;
  text-align: right;
  padding-right: 8px;
  color: #606266;
  line-height: 32px;
  white-space: nowrap;
}

.search-item__colon {
  margin-left: 2px;
}

.search-item__control {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
  height: 32px;
}

/* 容器内常见 Element Plus 控件撑满宽度 */
.search-item__control :deep(.el-input),
.search-item__control :deep(.el-select),
.search-item__control :deep(.el-date-editor),
.search-item__control :deep(.el-cascader),
.search-item__control :deep(.el-input-number) {
  width: 100%;
  max-width: 100%;
}
</style>
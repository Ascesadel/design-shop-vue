<template>
  <div class="search-form-container">
    <!-- 查询项容器：折叠高度 = 第一行真实高度（动态测量，不再写死） -->
    <div
      ref="searchItemsRef"
      class="search-items"
      :style="{ maxHeight: currentMaxHeight }"
    >
      <slot :formData="formData"></slot>
    </div>

    <!-- 操作按钮区域 -->
    <div class="search-actions">
      <el-button type="primary" :loading="loading" @click="handleQuery">
        <el-icon><Search /></el-icon>
        查询
      </el-button>
      <el-button @click="handleReset">
        <el-icon><Refresh /></el-icon>
        重置
      </el-button>
      <slot name="actions"></slot>
      <el-button v-if="showCollapseBtn" link type="primary" @click="toggleCollapse">
        {{ isCollapsed ? '展开' : '收起' }}
        <el-icon class="collapse-icon" :class="{ 'is-expanded': !isCollapsed }">
          <ArrowDown />
        </el-icon>
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { Search, Refresh, ArrowDown } from '@element-plus/icons-vue'

const props = defineProps({
  /** v-model 绑定的查询条件对象 */
  modelValue: {
    type: Object,
    default: () => ({})
  },
  /** 查询按钮的 loading 状态 */
  loading: {
    type: Boolean,
    default: false
  },
  /**
   * 折叠高度的兜底值（单位 px）。
   * 仅在首次渲染、尚未测量到插槽内容高度时使用，测量完成后自动以真实第一行高度为准。
   */
  collapsedHeight: {
    type: Number,
    default: 40
  },
  /** 重置后是否自动触发查询 */
  autoQueryAfterReset: {
    type: Boolean,
    default: true
  },
  /** 表单项标签宽度 */
  labelWidth: {
    type: String,
    default: '80px'
  }
})

const emit = defineEmits([
  'update:modelValue',
  'query',
  'reset',
  'expand',
  'collapse'
])

// 响应式表单数据，与父组件 v-model 同步
const formData = ref({ ...props.modelValue })

// 展开/收起状态，默认折叠
const isCollapsed = ref(true)
// 是否显示展开/收起按钮（内容超过一行时显示）
const showCollapseBtn = ref(false)
// 查询项容器引用
const searchItemsRef = ref(null)

// 第一行的真实高度 & 内容总高度（由 measure 动态计算）
const firstRowHeight = ref(props.collapsedHeight)
const contentHeight = ref(props.collapsedHeight)

// 折叠时限制为第一行高度，展开时限制为内容总高度
// 两者都是数字，max-height 才能平滑过渡（'none' 无法参与 transition）
const currentMaxHeight = computed(
  () => `${isCollapsed.value ? firstRowHeight.value : contentHeight.value}px`
)

// 保存初始值，用于重置
let initialFormData = null

// 监听 modelValue 变化，保持同步
watch(
  () => props.modelValue,
  (newVal) => {
    formData.value = { ...newVal }
    if (!initialFormData) {
      initialFormData = JSON.parse(JSON.stringify(newVal))
    }
    // 父组件外部改动数据后，插槽内容高度可能变化，重新测量
    nextTick(measure)
  },
  { deep: true }
)

// 监听 formData 变化，同步到父组件
watch(
  formData,
  (newVal) => {
    // 与父组件当前值比较，避免「子→父→子」来回赋值造成死循环
    if (JSON.stringify(newVal) !== JSON.stringify(props.modelValue)) {
      emit('update:modelValue', { ...newVal })
    }
  },
  { deep: true }
)

// 触发查询
const handleQuery = () => {
  emit('query', { ...formData.value })
}

// 重置表单
const handleReset = () => {
  if (initialFormData) {
    formData.value = JSON.parse(JSON.stringify(initialFormData))
  } else {
    Object.keys(formData.value).forEach((key) => {
      formData.value[key] = undefined
    })
  }
  emit('reset', { ...formData.value })
  if (props.autoQueryAfterReset) {
    nextTick(() => {
      emit('query', { ...formData.value })
    })
  }
}

// 切换展开/收起
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
  if (isCollapsed.value) {
    emit('collapse')
  } else {
    emit('expand')
  }
  nextTick(measure)
}

/**
 * 核心：测量第一行的真实高度，并判断是否需要「展开/收起」按钮
 *
 * 不再用写死的 40px 判断，而是：
 * 1. 以第一个元素的 offsetTop 作为第一行的基准线；
 * 2. 收集所有与基准线处于同一行的元素，取它们底部的最大值，得到第一行真实高度；
 * 3. 只要存在不在第一行的元素，就认为内容超过一行，显示按钮。
 *
 * 这样即使单个组件本身很高（比如带多行标签、多选标签换行），
 * 折叠时也会完整显示这一行，不会被裁掉一半。
 */
const measure = () => {
  const el = searchItemsRef.value
  if (!el) return

  const items = Array.from(el.children).filter((node) => node.nodeType === 1)
  if (!items.length) {
    showCollapseBtn.value = false
    firstRowHeight.value = props.collapsedHeight
    contentHeight.value = props.collapsedHeight
    return
  }

  const firstTop = items[0].offsetTop
  const firstRowItems = items.filter(
    (item) => Math.abs(item.offsetTop - firstTop) <= 1
  )
  const rowHeight =
    Math.max(...firstRowItems.map((item) => item.offsetTop + item.offsetHeight)) -
    firstTop

  const nextRowHeight = rowHeight > 0 ? rowHeight : props.collapsedHeight
  const nextContentHeight = el.scrollHeight

  // 仅在数值变化超过 1px 时才更新，避免与 ResizeObserver 互相触发形成抖动
  if (Math.abs(nextRowHeight - firstRowHeight.value) > 1) {
    firstRowHeight.value = nextRowHeight
  }
  if (Math.abs(nextContentHeight - contentHeight.value) > 1) {
    contentHeight.value = nextContentHeight
  }

  showCollapseBtn.value = items.some((item) => item.offsetTop - firstTop > 1)
}

// 容器尺寸变化监听
let resizeObserver = null
// 插槽内容增删监听（折叠状态下容器尺寸不变，ResizeObserver 不会触发，需靠它兜底）
let mutationObserver = null

onMounted(() => {
  // 保存初始值
  initialFormData = JSON.parse(JSON.stringify(props.modelValue))
  // 初始测量
  nextTick(measure)

  // 监听容器尺寸变化（窗口缩放、侧边栏收起等）
  if (window.ResizeObserver && searchItemsRef.value) {
    resizeObserver = new ResizeObserver(() => measure())
    resizeObserver.observe(searchItemsRef.value)
  }

  // 监听插槽内容的增删（动态显示/隐藏查询项）
  if (window.MutationObserver && searchItemsRef.value) {
    mutationObserver = new MutationObserver(() => nextTick(measure))
    mutationObserver.observe(searchItemsRef.value, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class']
    })
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  mutationObserver?.disconnect()
})
</script>

<style scoped>
.search-form-container {
  background: #fff;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1rem;
  display: flex;
  gap: 1rem;
  /* 顶部对齐，避免右侧按钮随左侧内容拉伸 */
  align-items: flex-start;
}

.search-items {
  flex: 1;
  /* 关键：允许自身被压缩，否则超长组件会把整个容器顶宽、顶高 */
  min-width: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
  display: flex;
  flex-wrap: wrap;
  /* 顶部对齐 + 行内容顶对齐，避免同一行元素被拉成等高而把行高撑大 */
  align-items: flex-start;
  align-content: flex-start;
  gap: 1rem 2rem;
  padding: 0.5rem 0;
}

/*
 * 插槽内直接子元素统一约束：
 * - min-width: 0 让内容过长的组件能够收缩换行，而不是撑破一行
 * - max-width: 100% 保证单个组件宽度不超过容器
 */
.search-items > :deep(*) {
  min-width: 0;
  max-width: 100%;
}

/* 表单项去掉默认下边距，行/列间距统一交给父级 gap，
   这样测量出的「第一行高度」就等于真实控件高度，不会被 margin 虚高 */
.search-items :deep(.el-form-item) {
  margin: 0 !important;
  min-width: 0;
  max-width: 100%;
}

/* 标签与内容允许收缩，长标签才会自动换行而不是撑宽整行 */
.search-items :deep(.el-form-item__content) {
  min-width: 0;
}

/* 常见的长控件限宽，单个组件就不会因宽度过大而独占整行或溢出 */
.search-items :deep(.el-input),
.search-items :deep(.el-select),
.search-items :deep(.el-cascader),
.search-items :deep(.el-autocomplete),
.search-items :deep(.el-date-editor),
.search-items :deep(.el-input-number),
.search-items :deep(.el-range-editor) {
  max-width: 100%;
}

.search-actions {
  flex-shrink: 0;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.collapse-icon {
  transition: transform 0.3s ease;
  margin-left: 2px;
}

.collapse-icon.is-expanded {
  transform: rotate(180deg);
}
</style>
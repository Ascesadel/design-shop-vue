<template>
  <div class="front-index-wrapper p5-page p5-home">
    <!-- 顶部：公告 + 搜索 + 主舞台 -->
    <section class="p5-hero">
      <div class="p5-hero__ticker">
        <span class="p5-hero__ticker-tag">NOTICE</span>
        <span class="p5-hero__ticker-text">专属福利限时领取，好货低价别错过</span>
        <span class="p5-hero__ticker-en">Take Your Time · Phantom Shop</span>
      </div>

      <div class="p5-search">
        <span class="p5-search__label">
          SEARCH
          <em>全站搜索</em>
        </span>
        <div class="p5-search__input">
          <el-input v-model="headerInput" placeholder="搜索商品 / 店铺 ..." class="p5-search__field" @keyup.enter="goSearch">
            <template #prepend>
              <div class="p5-search__pick" :class="{ 'is-open': pickOpen }">
                <button
                  type="button"
                  class="p5-search__pick-trigger"
                  aria-haspopup="listbox"
                  :aria-expanded="pickOpen ? 'true' : 'false'"
                  @click.stop="pickOpen = !pickOpen"
                >
                  <span class="p5-search__pick-text">{{ pickLabel }}</span>
                  <i class="p5-search__pick-caret" aria-hidden="true"></i>
                </button>
                <div v-if="pickOpen" class="p5-search__pick-menu" role="listbox">
                  <button
                    v-for="opt in pickOptions"
                    :key="opt.value"
                    type="button"
                    role="option"
                    class="p5-search__pick-option"
                    :class="{ 'is-active': headerInputSelect === opt.value }"
                    :aria-selected="headerInputSelect === opt.value ? 'true' : 'false'"
                    @click.stop="selectPick(opt.value)"
                  >
                    {{ opt.label }}
                  </button>
                </div>
              </div>
            </template>
            <template #suffix>
              <el-button @click="goSearch">搜索</el-button>
            </template>
          </el-input>
        </div>
        <span class="p5-search__hint">P5R LIGHT EDITION</span>
      </div>

      <div class="p5-hero__stage">
        <!-- 左侧分类 -->
        <aside class="p5-cats">
          <div class="p5-cats__head">
            <span class="p5-cats__head-en">CATEGORY</span>
            <span>商品分类</span>
          </div>
          <div class="p5-cats__list">
            <div v-for="item in categoryTreeList" :key="item.id" class="p5-cats__item">
              <div class="p5-cats__name" @click="goCategory(item, true)">
                {{ item.categoryName }}
                <i>›</i>
              </div>
              <div class="p5-cats__sub">
                <div
                  v-for="child in item.children"
                  :key="child.id"
                  class="p5-cats__sub-item"
                  @click="goCategory(child)"
                >
                  {{ child.categoryName }}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <!-- 中间轮播 -->
        <div class="p5-hero__carousel">
          <span class="p5-hero__carousel-badge">PHANTOM</span>
          <el-carousel height="420px" motion-blur>
            <el-carousel-item v-for="item in 4" :key="item">
              <div class="p5-slide">
                <span class="p5-slide__no">0{{ item }}</span>
                <span class="p5-slide__en">Phantom Shop Selection</span>
                <span class="p5-slide__cn">怪盗精选 · 第 {{ item }} 弹</span>
              </div>
            </el-carousel-item>
          </el-carousel>
        </div>

        <!-- 右侧推荐位 -->
        <aside class="p5-covers">
          <div class="p5-covers__head">PICK UP</div>
          <div class="p5-covers__grid">
            <div v-for="(item, idx) in categoryCoverList" :key="idx" class="p5-covers__card">
              <el-image v-if="item" :src="getServerUrl() + item" fit="cover">
                <template #error>
                  <div class="image-slot">
                    <img src="@/assets/logo.png" width="50" height="50" />
                  </div>
                </template>
              </el-image>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <!-- 专题区 -->
    <section class="p5-section">
      <div class="p5-section-head">
        <span class="p5-section-head__mark"></span>
        <div class="p5-section-head__text">
          <span class="p5-section-head__en">Featured Collection</span>
          <span class="p5-section-head__cn">怪盗精选</span>
        </div>
      </div>
      <div class="p5-feature-grid">
        <div v-for="o in 6" :key="o" class="p5-feature">
          <span class="p5-feature__no">0{{ o }}</span>
          <div class="p5-feature__media">
            <img src="@/assets/logo.png" alt="" />
          </div>
          <div class="p5-feature__meta">
            <span class="p5-feature__en">Collection</span>
            <span class="p5-feature__cn">专题 {{ o }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 商品墙 -->
    <section class="p5-section">
      <div class="p5-section-head">
        <span class="p5-section-head__mark"></span>
        <div class="p5-section-head__text">
          <span class="p5-section-head__en">All Goods</span>
          <span class="p5-section-head__cn">全部商品</span>
        </div>
      </div>
      <div class="p5-goods-grid">
        <el-skeleton v-for="item in goodsList" :key="item.id" :loading="goodsLoading" animated>
          <template #template>
            <el-skeleton-item variant="image" />
          </template>
          <template #default>
            <div class="p5-product" @click="getGoodsInfo(item.id)">
              <span class="p5-product__no">#{{ item.id }}</span>
              <div class="p5-product__media">
                <el-image v-if="item.imgUrl" :src="getServerUrl() + item.imgUrl" fit="cover">
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="125" height="125" />
                    </div>
                  </template>
                </el-image>
              </div>
              <div class="p5-product__body">
                <div class="p5-product__name">{{ item.goodName }}</div>
                <div class="p5-product__price">
                  <span v-if="item.underlinePrice" class="p5-product__old">￥{{ item.underlinePrice }}</span>
                  <span v-if="item.retailPrice" class="p5-product__now">￥{{ item.retailPrice }}</span>
                </div>
              </div>
              <span class="p5-product__cta">VIEW <i>›</i></span>
            </div>
          </template>
        </el-skeleton>
      </div>
    </section>
  </div>
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue';
import clickMusic from "@/assets/video/common_click.mp3";
import { ElMessage } from 'element-plus';
import store from '@/store';
import { useRouter } from "vue-router";
import Icon from '@/components/Icon.vue';

/**
 * 头部 输入框 绑定数据
 */
const headerInput = ref(null)

/**
 * 头部 输入框的选择（取值语义保持：'1' = 商品，'2' = 店铺）
 */
const headerInputSelect = ref('1')

/** 搜索类型下拉：选项列表、展开状态、当前文案 */
const pickOptions = [
  { label: '商品', value: '1' },
  { label: '店铺', value: '2' }
]
const pickOpen = ref(false)
const pickLabel = computed(() => {
  const hit = pickOptions.find(item => item.value === headerInputSelect.value)
  return hit ? hit.label : pickOptions[0].label
})

/** 选中类型：只更新原变量，搜索提交逻辑不变 */
const selectPick = (value) => {
  headerInputSelect.value = value
  pickOpen.value = false
}

/** 点击外部 / Esc 关闭下拉 */
const closePickOnOutside = () => { pickOpen.value = false }
const closePickOnEsc = (e) => {
  if (e.key === 'Escape') pickOpen.value = false
}

/**
 * 头部 分类树状菜单
 */
const categoryTreeList = ref()

const initCategoryTreeList = async () => {
  const res = await requestUtil.get("mall/category/get/tree/option/list");
  let data = res.data;
  if (data.code == 200) {
    categoryTreeList.value = data.data.list;
  } else {
    ElMessage.error(data.msg);
  }
}


/**
 * 头部 展示分类树状菜单图片
 */
const categoryCoverList = ref()

const initCategoryCoverList = async () => {
  const res = await requestUtil.get("mall/category/get/img/cover/list");
  let data = res.data;
  if (data.code == 200) {
    categoryCoverList.value = data.data.list;
  } else {
    ElMessage.error(data.msg);
  }
}



/** 路由 */
const router = useRouter()

/**
 * 顶部搜索：跳到商品列表页
 */
const goSearch = () => {
  const value = (headerInput.value || '').trim()
  router.push({
    path: '/front/goods/search',
    query: value ? { keyword: value } : {}
  })
}

/**
 * 分类跳转：父分类带 parentCategoryId，子分类带 categoryId
 */
const goCategory = (item, isParent = false) => {
  router.push({
    path: '/front/goods/search',
    query: isParent
      ? { parentCategoryId: String(item.id), categoryName: item.categoryName }
      : { categoryId: String(item.id), categoryName: item.categoryName }
  })
}


/** 点击 播放音乐并跳转  */
const handlePlayAndRouterPush = () => {
  /** 点击 播放的音频文件 */
const commonClickMusic = new Audio(clickMusic)
  
  // play() 返回一个 Promise，建议处理潜在的错误的（如自动播放策略拦截）
  commonClickMusic.play().then(() => {
    console.log('音频开始播放')
    
    // 2. 音频播放启动后，执行路由跳转
    // 注意：跳转发生后当前组件会被销毁，音频可能会中断。
    // 如果希望跳转后音乐继续播放，需要将音频逻辑提升到全局状态管理(Pinia/Vuex)或根组件中。
    // router.push('/target-page')
    
  }).catch(error => {
    console.error('音频播放失败:', error)
    // 即使播放失败，是否还要跳转？根据需求决定
    // router.push('/target-page')
  })
}


/**
 * 获取部分商品信息
 */

/** 商品 列表 */
const goodsList = ref([])
const total = ref(0)
const queryForm = ref({
  goodName: '',
  isDelete: '0',
  parentCategoryId: '',
  categoryId: '',
  isOnSale:'',
  auditStatus: '',
  pageNum: 1,
  pageSize: 18
})

/** 商品加载 */
const goodsLoading = ref(true)

const initGoodsList = async () => {
  try{
    goodsLoading.value = true;
    const res = await requestUtil.post("front/mall/goods/list",queryForm.value);
    let data = res.data;
    if (data.code == 200) {
        goodsList.value = res.data.data.list.records;
        total.value = res.data.data.list.total;
    } else {
        ElMessage.error(data.msg);
    }
  }catch(e){
    console.log(e)
    ElMessage.error("获取商品信息异常");
  }finally{
    goodsLoading.value = false;
  }

}


const getGoodsInfo = async (goodsId) => {
  router.push({
    path:'/front/goods/info',
    query:{
      id: goodsId
    }
  })
}


onMounted(() => {
    initGoodsList();
    initCategoryTreeList();
    initCategoryCoverList();
    document.addEventListener('click', closePickOnOutside);
    document.addEventListener('keydown', closePickOnEsc);
});

onBeforeUnmount(() => {
    document.removeEventListener('click', closePickOnOutside);
    document.removeEventListener('keydown', closePickOnEsc);
});

</script>

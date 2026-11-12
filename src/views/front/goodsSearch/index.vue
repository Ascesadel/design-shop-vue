<template>
  <div class="p5-page p5-glist">
    <!-- 标题 -->
    <section class="p5-glist__hero">
      <span class="p5-eyebrow">Search Results</span>
      <div class="p5-glist__hero-row">
        <h1 class="p5-title">
          <span class="p5-title__en">Phantom Search</span>
          <span class="p5-title__cn">{{ heroTitle }}</span>
        </h1>
        <span class="p5-glist__count"><b>{{ total }}</b> 件商品</span>
      </div>
      <p class="p5-glist__desc">
        从怪盗团的货架上翻找目标：支持关键词、分类与价格排序，选中合适的商品后到详情页查看参数。
      </p>
    </section>

    <!-- 搜索与排序 -->
    <section class="p5-glist__toolbar">
      <div class="p5-glist__search">
        <el-input
          v-model="keyword"
          placeholder="输入商品名称，回车搜索 ..."
          class="p5-glist__search-input"
          clearable
          @keyup.enter="goSearch"
        >
          <template #suffix>
            <el-button @click="goSearch">搜索</el-button>
          </template>
        </el-input>
      </div>
      <div class="p5-glist__sorts">
        <button
          v-for="sort in sortOptions"
          :key="sort.value"
          type="button"
          class="p5-glist__sort"
          :class="{ 'is-active': sortType === sort.value }"
          @click="selectSort(sort.value)"
        >
          {{ sort.label }}
        </button>
      </div>
    </section>

    <!-- 分类筛选 -->
    <section class="p5-glist__panel">
      <div class="p5-glist__panel-head">
        <span class="p5-glist__panel-title">CATEGORY · 分类筛选</span>
        <button
          type="button"
          class="p5-glist__reset"
          :disabled="!hasFilter"
          @click="resetFilter"
        >
          清除筛选
        </button>
      </div>
      <div class="p5-glist__cats">
        <div v-for="cat in categoryTreeList" :key="cat.id" class="p5-glist__cat">
          <button
            type="button"
            class="p5-glist__cat-name"
            :class="{ 'is-active': activeParentId === String(cat.id) }"
            @click="selectParentCategory(cat)"
          >
            {{ cat.categoryName }}
          </button>
          <div v-if="cat.children && cat.children.length" class="p5-glist__cat-subs">
            <button
              v-for="child in cat.children"
              :key="child.id"
              type="button"
              class="p5-glist__cat-sub"
              :class="{ 'is-active': activeCategoryId === String(child.id) }"
              @click="selectCategory(child)"
            >
              {{ child.categoryName }}
            </button>
          </div>
        </div>
        <div v-if="!categoryTreeList.length" class="p5-glist__cats-empty">分类加载中 / 暂无分类</div>
      </div>
    </section>

    <!-- 结果 -->
    <section class="p5-glist__results">
      <div v-if="loading" class="p5-glist__grid">
        <div v-for="n in 6" :key="n" class="p5-glist__sk">
          <el-skeleton animated>
            <template #template>
              <el-skeleton-item variant="image" class="p5-glist__sk-media" />
              <div class="p5-glist__sk-body">
                <el-skeleton-item variant="h3" style="width: 62%" />
                <el-skeleton-item variant="text" style="width: 32%" />
              </div>
            </template>
          </el-skeleton>
        </div>
      </div>

      <div v-else-if="!displayList.length" class="p5-glist__empty">
        <span class="p5-glist__empty-en">NO MATCHES IN THE METAVERSE</span>
        <p class="p5-glist__empty-cn">
          没有找到符合条件的商品{{ keyword ? `：${keyword}` : '' }}，换个关键词或清除筛选试试。
        </p>
        <button type="button" class="p5-btn p5-btn--ghost" @click="resetFilter">清除筛选</button>
      </div>

      <div v-else class="p5-glist__grid">
        <div
          v-for="item in displayList"
          :key="item.id"
          class="p5-product"
          @click="getGoodsInfo(item.id)"
        >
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
      </div>

      <div v-if="!loading && total > pageSize" class="p5-glist__pager">
        <el-pagination
          background
          layout="prev, pager, next, total"
          :total="total"
          :page-size="pageSize"
          :current-page="pageNum"
          @current-change="handlePageChange"
        />
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import requestUtil, { getServerUrl } from '@/util/request';

const route = useRoute();
const router = useRouter();

/** 商品列表 */
const goodsList = ref([]);
const total = ref(0);
const loading = ref(true);
const pageSize = 18;
const pageNum = ref(1);

/** 筛选条件 */
const keyword = ref('');
const activeCategoryId = ref('');
const activeParentId = ref('');
const activeCategoryName = ref('');
const sortType = ref('default');

const sortOptions = [
  { value: 'default', label: '综合' },
  { value: 'priceAsc', label: '价格 ↑' },
  { value: 'priceDesc', label: '价格 ↓' }
];

/** 分类树 */
const categoryTreeList = ref([]);

const hasFilter = computed(() => !!keyword.value || !!activeCategoryId.value || !!activeParentId.value);

const heroTitle = computed(() => {
  if (activeCategoryName.value) return activeCategoryName.value;
  if (keyword.value) return `“${keyword.value}” 的搜索结果`;
  return '全部商品';
});

/**
 * 价格排序：列表接口没有排序参数，这里对当前页结果做前端排序
 */
const displayList = computed(() => {
  const list = [...goodsList.value];
  if (sortType.value === 'priceAsc') {
    list.sort((a, b) => (Number(a.retailPrice) || 0) - (Number(b.retailPrice) || 0));
  } else if (sortType.value === 'priceDesc') {
    list.sort((a, b) => (Number(b.retailPrice) || 0) - (Number(a.retailPrice) || 0));
  }
  return list;
});

const initCategoryTreeList = async () => {
  try {
    const res = await requestUtil.get('mall/category/get/tree/option/list');
    const data = res.data;
    if (data.code == 200) {
      categoryTreeList.value = data.data.list || [];
    }
  } catch (e) {
    console.log(e);
    ElMessage.error('获取商品分类异常');
  }
};

const initGoodsList = async () => {
  try {
    loading.value = true;
    const res = await requestUtil.post('front/mall/goods/list', {
      goodName: keyword.value,
      isDelete: '0',
      parentCategoryId: activeParentId.value,
      categoryId: activeCategoryId.value,
      isOnSale: '',
      auditStatus: '',
      pageNum: pageNum.value,
      pageSize
    });
    const data = res.data;
    if (data.code == 200) {
      goodsList.value = (data.data.list && data.data.list.records) || [];
      total.value = (data.data.list && data.data.list.total) || 0;
    } else {
      ElMessage.error(data.msg);
    }
  } catch (e) {
    console.log(e);
    ElMessage.error('获取商品信息异常');
  } finally {
    loading.value = false;
  }
};

/** 把路由参数应用到筛选条件 */
const applyQuery = () => {
  keyword.value = route.query.keyword || route.query.goodName || '';
  activeCategoryId.value = route.query.categoryId || '';
  activeParentId.value = route.query.parentCategoryId || '';
  activeCategoryName.value = route.query.categoryName || '';
  sortType.value = route.query.sort || 'default';
  pageNum.value = Math.max(1, Number(route.query.pageNum) || 1);
};

const syncRoute = (query, resetPage = true) => {
  router.push({
    path: '/front/goods/search',
    query: {
      ...query,
      ...(resetPage ? {} : { pageNum: pageNum.value })
    }
  });
};

const goSearch = () => {
  const value = (keyword.value || '').trim();
  syncRoute({
    ...(value ? { keyword: value } : {}),
    ...(activeCategoryId.value ? { categoryId: activeCategoryId.value } : {}),
    ...(activeParentId.value ? { parentCategoryId: activeParentId.value } : {}),
    ...(activeCategoryName.value ? { categoryName: activeCategoryName.value } : {}),
    ...(sortType.value !== 'default' ? { sort: sortType.value } : {})
  });
};

const selectCategory = (child) => {
  syncRoute({
    categoryId: String(child.id),
    categoryName: child.categoryName,
    ...(keyword.value ? { keyword: keyword.value } : {})
  });
};

const selectParentCategory = (cat) => {
  syncRoute({
    parentCategoryId: String(cat.id),
    categoryName: cat.categoryName,
    ...(keyword.value ? { keyword: keyword.value } : {})
  });
};

const selectSort = (value) => {
  syncRoute({
    ...(keyword.value ? { keyword: keyword.value } : {}),
    ...(activeCategoryId.value ? { categoryId: activeCategoryId.value } : {}),
    ...(activeParentId.value ? { parentCategoryId: activeParentId.value } : {}),
    ...(activeCategoryName.value ? { categoryName: activeCategoryName.value } : {}),
    ...(value !== 'default' ? { sort: value } : {})
  });
};

const resetFilter = () => {
  router.push({ path: '/front/goods/search' });
};

const handlePageChange = (page) => {
  pageNum.value = page;
  syncRoute(
    {
      ...(keyword.value ? { keyword: keyword.value } : {}),
      ...(activeCategoryId.value ? { categoryId: activeCategoryId.value } : {}),
      ...(activeParentId.value ? { parentCategoryId: activeParentId.value } : {}),
      ...(activeCategoryName.value ? { categoryName: activeCategoryName.value } : {}),
      ...(sortType.value !== 'default' ? { sort: sortType.value } : {})
    },
    false
  );
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const getGoodsInfo = (goodsId) => {
  router.push({ path: '/front/goods/info', query: { id: goodsId } });
};

watch(
  () => route.query,
  () => {
    applyQuery();
    initGoodsList();
  }
);

onMounted(() => {
  applyQuery();
  initGoodsList();
  initCategoryTreeList();
});
</script>

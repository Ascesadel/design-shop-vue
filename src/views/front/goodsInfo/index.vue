<template>
  <div class="goods-info-container p5-page p5-goods">
    <el-skeleton class="p5-goods__skeleton" :loading="goodsInfoLoading" animated>
      <template #template>
        <div class="p5-goods__panel">
          <el-skeleton-item variant="image" style="width: 100%; height: 360px" />
          <div style="padding: 14px">
            <el-skeleton-item variant="h3" style="width: 50%" />
            <el-skeleton-item variant="text" style="margin-right: 16px" />
          </div>
        </div>
      </template>
      <template #default>
        <div class="p5-goods__panel">
          <div v-if="goodsInfoFlag" class="p5-goods__body">
            <!-- 商品头部：画廊 + 信息 -->
            <div class="p5-goods__head">
              <div class="p5-gallery">
                <div class="p5-gallery__main">
                  <span class="p5-gallery__tag">PHANTOM GOODS</span>
                  <el-image class="p5-gallery__img" :src="getServerUrl() + currentImgUrl" fit="cover">
                    <template #error>
                      <div class="image-slot">
                        <img src="@/assets/logo.png" width="125" height="125" />
                      </div>
                    </template>
                  </el-image>
                </div>

                <div class="p5-gallery__bar">
                  <span class="p5-gallery__bar-label">商品规格列表</span>
                  <span class="p5-gallery__bar-en">SKU GALLERY</span>
                </div>

                <div class="p5-gallery__strip" ref="carouselContainerRef">
                  <button class="p5-gallery__arrow" @click="scroll('prev')" :disabled="currentIndex === 0">
                    <Icon :iconHref="'#icon-zuobian'" />
                  </button>

                  <div class="p5-gallery__viewport" ref="viewportRef">
                    <div class="p5-gallery__track" :style="{ transform: `translateX(-${currentOffset}px)` }">
                      <div
                        v-for="(img, index) in goodsInfoVo.picUrlList"
                        :key="index"
                        class="p5-gallery__thumb"
                        @click="showStr(img)"
                      >
                        <img :src="getServerUrl() + img" class="p5-gallery__thumb-img" />
                      </div>
                    </div>
                  </div>

                  <button class="p5-gallery__arrow" @click="scroll('next')" :disabled="isAtEnd">
                    <Icon :iconHref="'#icon-youbian'" />
                  </button>
                </div>
              </div>

              <div class="p5-goods__info">
                <div class="p5-goods__title">
                  <span class="p5-goods__title-en">ITEM DETAIL</span>
                  <span class="p5-goods__name">{{ goodsInfoVo.goodName }}</span>
                </div>

                <div class="p5-goods__meta">
                  <span class="p5-meta"><em>SN</em>{{ goodsInfoVo.goodsSn }}</span>
                  <span class="p5-meta"><em>KEY</em>{{ goodsInfoVo.keywords }}</span>
                </div>

                <div class="p5-goods__sku-head">
                  选择规格
                  <span>SELECT SKU</span>
                </div>

                <div class="p5-sku-grid">
                  <div
                    v-for="item in goodsInfoVo.skuListVoList"
                    :key="item.id"
                    class="p5-sku"
                    :class="{ 'is-disabled': item.goodsNumber <= 0, 'is-selected': selectedSkuId == item.id }"
                    @click="handleSkuClick(item)"
                  >
                    <span class="p5-sku__flag">SELECTED</span>
                    <div class="p5-sku__media">
                      <el-image v-if="item.imgUrl" class="p5-sku__img" :src="getServerUrl() + item.imgUrl" fit="cover">
                        <template #error>
                          <div class="image-slot">
                            <img src="@/assets/logo.png" width="50" height="50" />
                          </div>
                        </template>
                      </el-image>
                      <div class="p5-sku__attr">{{ buildAttrStr(item.attributeList) }}</div>
                    </div>

                    <div class="p5-sku__price">
                      <span class="p5-sku__now">{{ item.retailPrice }}</span>
                      <span v-if="item.underlinePrice" class="p5-sku__old">¥{{ item.underlinePrice }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 操作条：有选中项时显示 -->
            <div v-if="selectedSkuId" class="p5-goods__actions">
              <div class="p5-goods__qty">
                <span>数量</span>
                <em>QTY</em>
                <el-input-number v-model="tempQuantity" :min="1" />
              </div>
              <div class="p5-goods__action-btns">
                <button class="p5-btn p5-btn--ghost p5-btn--sm p5-goods__action-btn" @click="handleAddToList">添加</button>
                <button class="p5-btn p5-btn--ink p5-btn--sm p5-goods__action-btn" @click="handleAddToCart">加入购物车</button>
                <button class="p5-btn p5-btn--sm p5-goods__action-btn" @click="handleGoodsBuy">购买</button>
              </div>
            </div>

            <!-- 已选清单 -->
            <div v-if="cartList.length > 0" class="p5-goods__selected">
              <div class="p5-section-head">
                <span class="p5-section-head__mark"></span>
                <div class="p5-section-head__text">
                  <span class="p5-section-head__en">Selected</span>
                  <span class="p5-section-head__cn">已选商品清单</span>
                </div>
              </div>

              <div class="p5-selected-list">
                <div
                  v-for="cartItem in cartList"
                  :key="cartItem.skuId"
                  class="p5-selected-item"
                  :class="{ 'is-current': cartItem.skuId === selectedSkuId }"
                >
                  <img :src="getServerUrl() + cartItem.imgUrl" class="p5-selected-item__img" />

                  <div class="p5-selected-item__info">
                    <span class="p5-selected-item__name">{{ cartItem.nameStr }}</span>
                    <span class="p5-selected-item__price">单价 ¥{{ cartItem.currentPrice }}</span>
                  </div>

                  <span class="p5-selected-item__qty">x {{ cartItem.quantity }}</span>
                  <span class="p5-selected-item__sum">¥{{ (cartItem.currentPrice * cartItem.quantity).toFixed(2) }}</span>
                  <button class="p5-selected-item__del" @click="removeCartItem(cartItem.skuId)">删除</button>
                </div>
              </div>

              <div class="p5-selected__total">
                总计金额
                <span>¥{{ totalPrice.toFixed(2) }}</span>
              </div>
            </div>

            <!-- 商品描述 -->
            <div class="p5-goods__desc">
              <div class="p5-section-head">
                <span class="p5-section-head__mark"></span>
                <div class="p5-section-head__text">
                  <span class="p5-section-head__en">Description</span>
                  <span class="p5-section-head__cn">商品信息介绍</span>
                </div>
              </div>
              <div class="p5-goods__desc-body" v-html="goodsInfoVo.goodsDesc"></div>
            </div>
          </div>

          <div v-else>
            <goodsError />
          </div>
        </div>
      </template>
    </el-skeleton>
  </div>
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, watch, onMounted, computed, onUnmounted, onBeforeUnmount, nextTick } from 'vue';
import store from '@/store';
import { useRoute } from "vue-router";
import { ElMessage } from 'element-plus';
import Icon from '@/components/Icon.vue';
import goodsError from '@/components/errorGood.vue';
import { useRouter } from 'vue-router'



const route = useRoute()

/** 商品id */
const goodsId = ref(null)

/** 商品信息 映射 */
const goodsInfoVo = ref({
  id:'',
  goodName:'',
  shopsId:'',
  goodsSn:'',
  imgUrl:'',
  goodsNumber:'',
  keywords:'',
  listPicUrl:'',
  picUrlList:[],
  goodsDesc:'',
  sales:'',
  skuListVoList:[]
})

/** 根据 url 获取商品id */
const initGoodsInfo = async () => {
  // goodsId.value = computed(() => route.query.id)
  const gid = route.query.id;
  // 获取商品信息
  try{
    goodsInfoLoading.value = true;
    const res = await requestUtil.get("front/mall/goods/build/info/"+ gid);
    let data = res.data;
    if (data.code == 200) {
        goodsInfoVo.value = res.data.data.vo;
        currentImgUrl.value = goodsInfoVo.value.imgUrl;
        goodsInfoFlag.value = true;
    } else {
        ElMessage.error(data.msg);
    }
  }catch(e){
    console.log(e)
    ElMessage.error("获取商品信息异常");
  }finally{
    goodsInfoLoading.value = false;
  }
}

/** 商品信息 加载动画 */
const goodsInfoLoading = ref(true)

/** 商品信息 是否存在 true 存在 false 不存在 展示card */
const goodsInfoFlag = ref(false)

/** 当前商品 封面展示 */
const currentImgUrl = ref(null)


/** 商品图片 放大 所需 */

/** 商品大图 下方的小图列表 */
// --- 2. 响应式状态 ---
const carouselContainerRef = ref(null); // 整个容器
const viewportRef = ref(null);          // 可视窗口

const currentIndex = ref(0);            // 当前展示的第一个图片索引
const containerWidth = ref(0);          // 容器可视宽度
const itemWidth = ref(0);               // 单个图片项宽度 (含间距)

// --- 3. 计算属性 ---
// 计算最大可滚动索引
const maxIndex = computed(() => {
  const listLength = goodsInfoVo.value.picUrlList ? goodsInfoVo.value.picUrlList.length : 0 ;
  if (!containerWidth.value || !itemWidth.value) return 0;
  const visibleCount = Math.floor(containerWidth.value / itemWidth.value);
  const max = listLength - visibleCount;
  return max > 0 ? max : 0;
});

// 判断是否到达末尾
const isAtEnd = computed(() => currentIndex.value >= maxIndex.value);

// 计算当前偏移量
const currentOffset = computed(() => {
  return currentIndex.value * itemWidth.value;
});

// --- 4. 核心逻辑 ---

const calculateDimensions = () => {
  console.log("  calculateDimensions  ")
  if (!viewportRef.value) return;
  
  // 1. 获取容器宽度
  containerWidth.value = viewportRef.value.offsetWidth;
  
  // 2. 获取单个 item 的宽度
  const firstItem = viewportRef.value.querySelector('.p5-gallery__thumb');

  if (firstItem) {
    const width = firstItem.offsetWidth;
    if (width > 0) {
      const style = window.getComputedStyle(firstItem);
      const marginLeft = parseFloat(style.marginLeft) || 0;
      const marginRight = parseFloat(style.marginRight) || 0;
      itemWidth.value = width + marginLeft + marginRight;
    }
  }

};

// 切换方法
const scroll = (direction) => {
  if (direction === 'prev') {
    if (currentIndex.value > 0) {
      currentIndex.value--;
    }
  } else {
    if (currentIndex.value < maxIndex.value) {
      currentIndex.value++;
    }
  }
};

// --- 5. 生命周期与监听 ---

// 【重要】监听数据变化，当图片列表加载完成后，重新计算尺寸
watch(() => goodsInfoVo.value.picUrlList, (newVal) => {
  if (newVal && newVal.length > 0) {
    nextTick(() => {
      calculateDimensions();
      console.log('数据加载完成，重新计算尺寸:', { 
          listLen: newVal.length, 
          itemW: itemWidth.value, 
          maxIdx: maxIndex.value 
        });
    });
  }
}, { deep: true });

onMounted(() => {

  // 1. 先监听窗口变化
  window.addEventListener('resize', handleResize);
  
  // 2. 初始化数据（异步）
  initGoodsInfo();
  
  // 3. 初始计算尺寸（此时可能为空，但 watch 会兜底）
  nextTick(() => {
    calculateDimensions();
  });
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize);

  goodsInfoVo.value.picUrlList = [];
});

const handleResize = () => {
  // 防抖处理可选，这里简单直接重新计算
  calculateDimensions();
  // 重置索引以防窗口变大后可见数量增加导致索引越界视觉错误
  if (currentIndex.value > maxIndex.value) {
    currentIndex.value = maxIndex.value;
  }
};

/**
 * 展示图片
 * @param showImg 展示的图片 
 */
function showStr (showImg){
  currentImgUrl.value = showImg;
}

/**
 * 属性列表拼接
 * @param arr 属性列表 
 */
const buildAttrStr = (arr) => arr.join(' ')

/**
 * 传递给后端的列表
 */
const cartList = ref([]);

// 2. 定义当前选中的 SKU ID (用于UI高亮显示)
const selectedSkuId = ref(null);

/**
 * 临时数量
 */
const tempQuantity = ref(1);

watch(selectedSkuId, (newId) => {
  if (!newId) {
    tempQuantity.value = 1;
    return;
  }
  
  // 查找是否已在购物车中
  const existingItem = cartList.value.find(item => item.skuId === newId);
  if (existingItem) {
    // 如果已在列表中，临时数量同步为列表中的数量
    tempQuantity.value = existingItem.quantity;
  } else {
    // 如果不在列表中，重置为 1
    tempQuantity.value = 1;
  }
});


// 4. 点击 SKU 项的处理函数
const handleSkuClick = (item) => {
  // 切换选中状态
  selectedSkuId.value = item.id;
  
  // 如果点击时该商品不在购物车列表中，则添加进去，默认数量为1
  const exists = cartList.value.find(cartItem => cartItem.skuId === item.id);
  if (!exists) {
    cartList.value.push({
      skuId: item.id,
      skuSn: item.skuSn,
      imgUrl: item.imgUrl,
      nameStr: goodsInfoVo.value.goodName + "(" + buildAttrStr(item.attributeList) + ")",
      quantity: 1,
      attributeList: item.attributeList,
      currentPrice: item.retailPrice,
      kind:'0',
      activitySn:''
    });
  }
};

// 3. 删除购物车中的某一项
const removeCartItem = (skuId) => {
  cartList.value = cartList.value.filter(item => item.skuId !== skuId);
  // 如果删除的是当前选中的项，重置选中状态
  if (selectedSkuId.value === skuId) {
    selectedSkuId.value = null;
  }
};

// 计算总价（可选）
const totalPrice = computed(() => {
  return cartList.value.reduce((sum, item) => sum + item.currentPrice * item.quantity, 0);
});


/**
 * 保留当前页面选中的 sku 列表
 */
const chooseSkuList = ref([]);

// 点击添加按钮：将临时数量固化到列表
const handleAddToList = () => {
  if (!selectedSkuId.value) return;

  const index = cartList.value.findIndex(item => item.skuId === selectedSkuId.value);
  
  if (index > -1) {
    // 已存在：更新数量
    cartList.value[index].quantity = tempQuantity.value;
  } else {
    // 不存在：新增
    const skuInfo = goodsInfoVo.value.skuListVoList.find(i => i.id === selectedSkuId.value);
    if (skuInfo) {
      cartList.value.push({
        skuId: skuInfo.id,
        skuSn: skuInfo.skuSn,
        imgUrl: skuInfo.imgUrl,
        quantity: tempQuantity.value,
        attributeList: skuInfo.attributeList,
        currentPrice: skuInfo.retailPrice,
        kind:'0',
        activitySn:''
      });
    }
  }
};

const router = useRouter()

const handleAddToCart = async () => {
  if (!selectedSkuId.value) {
    alert('请先选择一个规格');
    return;
  }
  // 获取商品信息
  try{
    const res = await requestUtil.post("front/demo/buy", cartList.value);
    let data = res.data;
    if (data.code == 200) {
        ElMessage.success(data.msg);
    } else {
        ElMessage.error(data.msg);
    }
  }catch(e){
    console.log(e)
    ElMessage.error("获取商品信息异常");
  }finally{
  }
}

/** 跳转购买商品 */
const handleGoodsBuy = async () => {
  // 获取商品信息
  try{
    // 获取当前存储
    let storeList = store.getters.GET_USER_BUY_LIST;
    const itemsToAdd = Array.isArray(cartList.value) ? cartList.value : [cartList.value];
    if (!itemsToAdd.length){
      console.log("choose none")
      return;
    }
    if(storeList.length){
      cartList.value.forEach(newItem => {
        // 查找是否已存在相同的 skuSn (可以根据业务需求增加 kind 等判断条件)
        const existingIndex = storeList.findIndex(item => item.skuSn === newItem.skuSn);
        if (existingIndex > -1) {
          // 【存在】：更新数量 (累加)
          storeList[existingIndex].quantity += newItem.quantity;
        } else {
          // 【不存在】：直接添加到列表
          // 使用展开运算符创建新对象，确保响应式追踪
          storeList.push({ ...newItem });
        }
      });
    }else{
      storeList = [...cartList.value]
    }
    // 更新存储
    store.commit('SET_USER_BUY_LIST', storeList);
    router.push('/front/goods/buy');
  }catch(e){
    console.log(e)
    ElMessage.error("保存商品信息异常");
  }
}


onUnmounted(() =>{
})

</script>

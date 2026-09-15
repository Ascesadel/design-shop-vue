<template>
    <div class="goods-info-container">
      <el-skeleton style="width: 100%" :loading="goodsInfoLoading" animated>
        <template #template>
          <el-skeleton-item variant="image" style="width: 240px; height: 240px" />
          <div style="padding: 14px">
            <el-skeleton-item variant="h3" style="width: 50%" />
            <el-skeleton-item variant="text" style="margin-right: 16px" />
          </div>
        </template>
        <template #default>
          <el-card :body-style="{ padding: '0px', marginBottom: '1px' }">
            <div v-if="goodsInfoFlag">
              <!-- 展示商品所有信息 开始 -->
              <div class="goods-info-container-show">
                <div class="goods-info-container-show-header">                  
                  <div class="goods-info-container-show-header-img-box">
                    <el-image class="header-img-box-img" :src="getServerUrl() + currentImgUrl" fit="cover" >
                      <template #error>
                          <div class="image-slot">
                          <img src="@/assets/logo.png" width="125" height="125" />
                          </div>
                      </template>
                    </el-image>

                    <el-divider content-position="left">商品规格列表</el-divider>


                    <div class="goods-info-container-show-header-image-carousel-container" ref="carouselContainerRef">
                      <!-- 左侧切换按钮 -->
                      <button class="nav-btn prev-btn" @click="scroll('prev')" :disabled="currentIndex === 0" :class="{ 'is-disabled': currentIndex === 0 }">
                        <Icon :iconHref="'#icon-zuobian'" />
                      </button>

                      <!-- 图片滚动视窗 -->
                      <div class="goods-info-container-show-header-carousel-viewport" ref="viewportRef">
                        <div class="goods-info-container-show-header-carousel-track" :style="{ transform: `translateX(-${currentOffset}px)` }">
                          <div v-for="(img, index) in goodsInfoVo.picUrlList" :key="index" class="goods-info-container-show-header-carousel-item" @click="showStr(img)">
                            <img :src="getServerUrl() + img" class="goods-info-container-show-header-carousel-img" />
                          </div>
                        </div>
                      </div>

                      <!-- 右侧切换按钮 -->
                      <button class="nav-btn next-btn"  @click="scroll('next')" :disabled="isAtEnd":class="{ 'is-disabled': isAtEnd }" >
                        <Icon :iconHref="'#icon-youbian'" />
                      </button>
                    </div>

                  </div>

                  

                  <div class="goods-info-container-show-header-info-box">
                    <el-card class="goods-info-container-show-header-info-box-top">
                      <div>{{ goodsInfoVo.goodName }}</div>
                      <div>{{ goodsInfoVo.goodsSn }}</div>
                      <div>{{ goodsInfoVo.keywords }}</div>
                    </el-card>
                    <div class="goods-info-container-show-header-info-box-sku">
                      <div v-for="item in goodsInfoVo.skuListVoList" :key="item.id" class="goods-info-container-show-header-info-box-sku-container" :class="{'sku-disabled': item.goodsNumber <= 0, 'sku-active': item.goodsNumber > 0, 'sku-in-cart': selectedSkuId == item.id }" @click="handleSkuClick(item)">
                        <div class="header-info-box-sku-container-info">
                          <el-image v-if="item.imgUrl" class="header-info-box-sku-container-info-img" :src="getServerUrl() + item.imgUrl" fit="cover" >
                            <template #error>
                                <div class="image-slot">
                                <img src="@/assets/logo.png" width="50" height="50" />
                                </div>
                            </template>
                          </el-image>
                          <div>{{ buildAttrStr(item.attributeList) }}</div>
                        </div>

                        <div class="header-info-box-sku-container-price">
                          <div>{{ item.retailPrice }}</div>
                          <div>{{ item.underlinePrice }}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <el-divider />

                <div class="goods-info-container-show-sku-list">


                <!-- 底部操作区域：只有当有选中项时才显示 -->
                <div v-if="selectedSkuId" class="sku-action-bar">
                  <div class="quantity-selector">
                    <span>数量：</span>
                    <!-- <button @click.stop="tempQuantity--" :disabled="tempQuantity <= 1">-</button>
                    <input type="number" v-model.number="tempQuantity" min="1" />
                    <button @click.stop="tempQuantity++">+</button> -->
                    <el-input-number v-model="tempQuantity" :min="1" />
                  </div>

                  <button class="add-btn" @click="handleAddToList">
                    添加
                  </button>
                  
                  <button class="add-btn" @click="handleAddToCart">
                    加入购物车
                  </button>

                  <button class="add-btn" @click="handleGoodsBuy">
                    购买
                  </button>
                </div>

                <div v-if="cartList.length > 0" class="selected-list-container">
                  <h3>已选商品清单</h3>
                  <div class="goods-sku-select-cart-list">
                    <div v-for="cartItem in cartList" :key="cartItem.skuId" class="goods-info-container-show-header-info-box-sku-container list-goods-sku-select-item" :class="{ 'is-current-selected': cartItem.skuId === selectedSkuId }">
                      <img :src="getServerUrl() + cartItem.imgUrl" class="header-info-box-sku-container-info-img" />
                      
                      <div class="cart-details">
                        <div>{{ cartItem.nameStr }}</div>
                        <div class="cart-price">单价: ¥{{ cartItem.currentPrice }}</div>
                      </div>

                      <div class="cart-qty">
                        x {{ cartItem.quantity }}
                      </div>

                      <div class="cart-subtotal">
                        ¥{{ (cartItem.currentPrice * cartItem.quantity).toFixed(2) }}
                      </div>

                      <button class="btn-del" @click="removeCartItem(cartItem.skuId)">
                        删除
                      </button>
                    </div>
                  </div>


                  <div class="total-bar">
                    总计金额: <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
                  </div>

                </div>



                </div>


                <el-divider content-position="left">商品信息介绍</el-divider>

                <div class="goods-info-container-show-info-desc">
                  <div v-html="goodsInfoVo.goodsDesc"></div>
                </div>
              </div>
              <!-- 展示商品所有信息 结束 -->
            </div>
            <div v-else>
              <goodsError />
            </div>
          </el-card>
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
  const firstItem = viewportRef.value.querySelector('.goods-info-container-show-header-carousel-item');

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

// 3. 定义当前选中 SKU 的数量控制器
// 使用 computed 实现双向绑定：
// - 获取时：如果当前选中的 SKU 在 cartList 中存在，返回其数量；否则默认为 1
// - 设置时：更新 cartList 中对应 SKU 的数量
// const currentQuantity = computed({
//   get() {
//     if (!selectedSkuId.value) return 1;
//     const found = cartList.value.find(item => item.skuId === selectedSkuId.value);
//     return found ? found.quantity : 1;
//   },
//   set(val) {
//     if (!selectedSkuId.value) return;
    
//     // 确保数量至少为 1
//     const newQty = Math.max(1, val);
    
//     const index = cartList.value.findIndex(item => item.skuId === selectedSkuId.value);
//     if (index > -1) {
//       // 如果已存在，更新数量
//       cartList.value[index].quantity = newQty;
//     } else {
//       // 理论上不会走到这里，因为通常先点击选中(get触发)，再修改数量(set触发)
//       // 但为了健壮性，如果直接修改数量而未点击选中，可以忽略或自动选中
//     }
//   }
// });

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

// // 5. 添加到购物车/确认按钮点击事件
// const handleAddToCart = () => {
//   if (!selectedSkuId.value) {
//     alert('请先选择一个规格');
//     return;
//   }
  
//   // 此时 cartList 中已经通过 currentQuantity 的 setter 实时更新了数量
//   // 这里可以执行提交到后端或父组件的操作
//   console.log('最终提交的数据:', cartList.value);
// };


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
  // goodsInfoVo.value = ref({
  //   id:'',
  //   goodName:'',
  //   shopsId:'',
  //   goodsSn:'',
  //   imgUrl:'',
  //   goodsNumber:'',
  //   keywords:'',
  //   listPicUrl:'',
  //   picUrlList:[],
  //   goodsDesc:'',
  //   sales:'',
  //   skuBuildVo:''
  // })
})

</script>
<style>
.goods-info-container{
    margin: 0 auto;
}


.goods-info-container-show{
  display: flex;
  flex-direction: column;
  padding: 1rem;
  gap: 10px;
}

.goods-info-container-show-header{
  display: flex;
  flex-direction: row;
  gap: 1rem;
  height: 100%;
}

.goods-info-container-show-header-img-box{
  flex: 1;
  display: flex;
  flex-direction: column;
}

.header-img-box-img {
  width: 100%;
  height: 100%;
  max-height: 558px;
  max-width: 992px;
  display: block;
}

.goods-info-container-show-header-info-box{
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 容器布局 */
.goods-info-container-show-header-image-carousel-container {
  position: relative;
  width: 100%;
  max-width: 1000px; /* 可根据需要调整最大宽度 */
  margin: 20px auto;
  display: flex;
  align-items: center;
  padding: 0 40px; /* 为按钮留出空间 */
  box-sizing: border-box;
}

/* 导航按钮 */
.nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.nav-btn:hover:not(.is-disabled) {
  background-color: rgba(0, 0, 0, 0.8);
  transform: translateY(-50%) scale(1.1);
}

.nav-btn.is-disabled {
  background-color: rgba(0, 0, 0, 0.1);
  color: #ccc;
  cursor: not-allowed;
}

.prev-btn { left: 0; }
.next-btn { right: 0; }

/* 可视窗口：隐藏溢出内容 */
.goods-info-container-show-header-carousel-viewport {
  width: 100%;
  overflow: hidden;
  border-radius: 8px;
}

/* 轨道：承载所有图片，负责移动 */
.goods-info-container-show-header-carousel-track {
  display: flex;
  transition: transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1); /* 平滑动画 */
  will-change: transform; /* 性能优化 */
}

/* 图片项 */
.goods-info-container-show-header-carousel-item {
  flex: 0 0 auto; /* 不收缩，不放大，自动基础大小 */
  width: 200px;   /* 固定宽度，或者使用 calc(100% / n) */
  margin-right: 15px; /* 间距 */
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  background: #f5f5f5;
}

.goods-info-container-show-header-carousel-item:last-child {
  margin-right: 0;
}

.goods-info-container-show-header-carousel-img {
  width: 100%;
  height: 120px;
  object-fit: cover;
  display: block;
}

.goods-info-container-show-header-info-box-sku{
  padding: 10px;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: repeat(2, 1fr); 
  gap: 12px;
  width: 100%;
  min-height: 550px;
  overflow-y: auto;
}

.goods-info-container-show-header-info-box-sku-container{
  display: flex;
  padding: 10px;
  background-color: #fff;
  border-radius: 8px;
  box-sizing: border-box;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border: 1px solid #ebeef5;
  overflow: hidden;
  transition: all 0.3s;
}


.sku-active:hover{
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

/* --- 关键：禁用状态的样式 --- */
.sku-disabled {
  opacity: 0.6;
  filter: grayscale(100%);
  cursor: not-allowed;
}

.sku-disabled:hover {
  box-shadow: none;
  transform: none;
  cursor: not-allowed;
}

.sku-in-cart{
  border: 1px solid #eb8722;
}


.header-info-box-sku-container-info{
  flex: 7;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.header-info-box-sku-container-info-img{
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  margin-right: 10px;
  flex-shrink: 0;
}

/* 价格容器整体布局 */
.header-info-box-sku-container-price {
  flex: 3;
  align-items: baseline; /* 基线对齐，让货币符号和数字底部对齐更美观 */
  gap: 8px; /* 元素之间的间距 */
  margin-top: 8px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  flex-direction: column;
  justify-content: end;
}

/* 1. 零售价/现价 (核心关注点) */
.header-info-box-sku-container-price div:nth-child(1) {
  color: #ff5000; /* 电商橙红色，刺激购买欲 */
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
}

/* 可选：如果 retailPrice 包含货币符号，建议单独处理，这里假设是纯数字或已格式化字符串 */
/* 如果 item.retailPrice 只是数字，你可以用 ::before 添加 ¥ 符号 */
.header-info-box-sku-container-price div:nth-child(1)::before {
  content: '¥';
  font-size: 14px;
  margin-right: 2px;
  font-weight: normal;
}


/* 3. 划线价/其他参考价 (最次要信息) */
.header-info-box-sku-container-price div:nth-child(2) {
  color: #bbb;
  font-size: 12px;
  text-decoration: line-through;
  line-height: 1;
  display: none; /* 如果 underlinePrice 为空或与 marketPrice 重复，建议隐藏 */
}


.goods-sku-select-cart-list{
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}



</style>
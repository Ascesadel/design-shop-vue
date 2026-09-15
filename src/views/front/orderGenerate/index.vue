<template>
    <!-- 确认购买商品界面 生成订单 -->
    <div class="front-buy-container">
    <header class="front-buy-header">
      <h1 class="glitch-text"  @click="handleDrawerValue">收货地址修改</h1>
    </header>

    <div>
      <el-select v-model="chooseAddressSn" style="max-width: 240px;" filterable remote reserve-keyword remote-show-suffix :remote-method="remoteMethod" :loading="loading" class="m-2" clearable placeholder="选择收货地址">
        <el-option v-for="item in addressList" :key="item.addressSn" :label="item.addressMemo" :value="item.addressSn" />
      </el-select>
    </div>
    <main class="front-buy-layout">
      <!-- 商品列表 -->
      <section class="product-list">
        <div v-for="item in buyList" :key="item.skuSn" class="front-buy-card">
          <div class="card-inner">
            <div class="card-inner-img">
              <img :src="getServerUrl() + item.imgUrl" class="card-img" />
            </div>
            <div class="card-info">
              <p class="card-info-name">{{ item.nameStr }}</p>
              <p class="card-info-price">单价: ¥ {{ item.currentPrice }}</p>
              <p class="card-info-num">数量: {{ item.quantity }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 结算侧边栏 -->
      <aside class="summary-panel">
        <div v-if="addressInfo">
          <el-divider content-position="left">收货地址信息</el-divider>
          <el-descriptions direction="vertical" :column="2" border>
            <el-descriptions-item label="收货人">{{ addressInfo.userName }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ addressInfo.mobile }}</el-descriptions-item>
            <el-descriptions-item label="省">{{ addressInfo.provinceName }}</el-descriptions-item>
            <el-descriptions-item label="市">{{ addressInfo.cityName }}</el-descriptions-item>
            <el-descriptions-item label="区" :span="2">{{ addressInfo.countyName }}</el-descriptions-item>
            <el-descriptions-item label="详细地址" :span="2">{{ addressInfo.detailInfo }}</el-descriptions-item>
            <el-descriptions-item label="地址备注" :span="2">
              {{ addressInfo.addressMemo }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        <button class="front-buy-btn checkout-btn" @click="initOrder">
          EXECUTE HEIST
        </button>
      </aside>
    </main>
  </div>

  <AddressDrawer v-model="addressDrawerVisible" :addressDrawerVisible="addressDrawerVisible" />

</template>

<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, computed, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';
import store from '@/store';
import AddressDrawer from './component/addressDrawer.vue';
import { useRouter } from 'vue-router'

const router = useRouter()


/**
 * 商品详情信息 打开 drawer
 */
const addressDrawerVisible = ref(false)

const handleDrawerValue = () => {
  addressDrawerVisible.value = true
}

const initOrder = async () => {
  try{
    const res = await requestUtil.post("mall/order/generate",buyList.value);
    let data = res.data;
    if (data.code == 200) {
      ElMessage.success("订单创建成功");
      store.commit('SET_USER_BUY_LIST', []);
      let orderId = data.data.orderSn;
      router.push({
        path: '/front/order/pay',
        query: {
          orderSn: orderId
        }
      })
    } else {
      ElMessage.error(data.msg);
    }
  }catch(e){
    console.log(e)
    ElMessage.error("获取收货地址信息异常");
  }finally{
    buyList.value = [];
  }
}


const loginCheck = () =>{
    let token = store.getters.GET_TOKEN;
    if(!token){
        console.log("当前未登录")
    }else{
        console.log("已经登录")
    }
}

const buyList = ref(null)

/**
 * 获取选择的商品
 */
const initGoodsBuySkuList = () =>{
  buyList.value = store.getters.GET_USER_BUY_LIST;
}


const addressList = ref(null)

/**
 * 获取当前用户的收货地址
 */
const initAddressList = async () => {
  try{
    const res = await requestUtil.get("mall/address/user/all/list");
    let data = res.data;
    if (data.code == 200) {
      addressList.value = data.data.list;
      list.value = [...addressList.value]
    } else {
      ElMessage.error(data.msg);
    }
  }catch(e){
    console.log(e)
    ElMessage.error("获取收货地址信息异常");
  }
}

// 控制加载动画
const loading = ref(false)
// 存储所有数据
const list = ref([])
// 搜索方法
const remoteMethod = (query) => {
  if (query) {
    loading.value = true
    setTimeout(() => {
      loading.value = false
      addressList.value = list.value.filter((item) => {
        return item.addressMemo.includes(query);
      })
    }, 200)
  } else {
    // 如果查询为空，则恢复所有数据
    addressList.value = [...list.value]
  }
}

const chooseAddressSn = ref(null)

watch(chooseAddressSn, (newVal, oldVal) => {
  if (newVal) {
    const index = addressList.value.findIndex(item => item.addressSn === newVal);
    addressInfo.value = addressList.value[index];

    // 遍历到
    if (!buyList.value || buyList.value.length === 0){
      return;
    } 
    buyList.value.forEach(item => {
      // 这一行代码同时实现了“追加”和“修改”：
      // 1. 如果 item 没有 addressSn，它会创建该属性并赋值（追加）
      // 2. 如果 item 已有 addressSn，它会更新该属性的值（修改）
      item.addressSn = newVal;
    });

  } else {
    console.log("none")
  }
})

const addressInfo = ref({
  addressSn: "",
  userName: "",
  addressMemo: "",
  mobile: "",
  provinceName: "",
  cityName: "",
  countyName: "",
  detailInfo: "",
  isDefault: ""
})

onMounted(() => {
    loginCheck();
    initGoodsBuySkuList();
    initAddressList();
});


</script>

<style scoped>
/* P5R 核心配色与变量 */
:root {
  --p5-red: #d90000;
  --p5-black: #1a1a1a;
  --p5-white: #ffffff;
  --p5-gray: #333333;
  --p5-shadow: rgba(217, 0, 0, 0.4);
}

/* 全局容器：保持背景干净，不设置全黑 */
.front-buy-container {
  background-color: #f5f5f5; /* 浅灰背景，突显卡片 */
  min-height: 100vh;
  padding: 40px;
  font-family: 'Helvetica Neue', Arial, sans-serif;
}

/* 卡片外层：作为定位基准，不设背景 */
.front-buy-card {
  position: relative;
  margin: 10px;
  padding: 5px; 
  transition: transform 0.3s ease;
  z-index: 1;
  height: 260px;
}

/* 卡片内层：真正的黑色背景区域 */
.card-inner {
  position: relative;
  background-color: #8d6d6d;
  border: 2px solid #1a1a1a;
  padding: 10px;
  z-index: 2;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0,0,0,0.3);
  display: flex;
  gap: 10px;
}

.card-inner-img{
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-info{
  flex: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.card-info-name,
.card-info-price,
.card-info-num{
  font-size: 24px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 2px;
  margin-top: 20px;
  text-align: center;
}

/* --- 核心：伪元素实现淡色四边形背景 --- */

/* 伪元素公共属性 */
.front-buy-card::before,
.front-buy-card::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 110%;  /* 宽度比 div 大一点 */
  height: 260px; /* 高度比 div 大一点 */
  z-index: -1;  /* 放在卡片后面 */
  opacity: 0;   /* 默认隐藏 */
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  pointer-events: none;
}

/* 第一个伪元素：淡白色，向左上偏移 */
.front-buy-card::before {
  background-color: rgba(24, 24, 24, 0.799);
  clip-path: polygon(4px 23px, 92.13% 0.69%, 87.25% 100.7%, -0.15% 93.49%);
}

/* 第二个伪元素：淡红色，向右下偏移，模拟 P5 的红色强调色 */
.front-buy-card::after {
  background-color: rgba(233, 28, 17, 0.644);
  clip-path: polygon(-1px -1px, 90.63% 8.66%, 90.83% 100.69%, 2.71% 90.15%);
}

/* --- 悬停交互效果 --- */

/* 悬停时，卡片轻微上浮 */
.front-buy-card:hover {
  transform: translateY(-3px);
}

/* 悬停时，显示伪元素并增加偏移量，产生“突出”感 */
.front-buy-card:hover::before {
  opacity: 1;
  animation: wobble 1s ease-in-out infinite;
}

.front-buy-card:hover::after {
  opacity: 1;
  animation: wobble 1s ease-in-out infinite;
}

@keyframes wobble {
  0%, 100% {
    transform: translate(-10px, -5px) rotate(0deg); /* 保持初始偏移 */
  }
  50% {
    /* 在初始偏移基础上增加轻微位移和旋转 */
    transform: translate(-15px, -8px) rotate(2deg);
  }
}

/* 图片去色效果（P5 风格常见） */
.card-img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  border: 1px solid #fff;
  margin-bottom: 10px;
  filter: grayscale(100%) contrast(1.2);
  transition: filter 0.3s;
}

.front-buy-card:hover .card-img {
  filter: grayscale(0%) contrast(1);
}

/* 按钮样式微调 */
.p5r-btn {
  width: 200px;
  background: transparent;
  border: 2px solid #fff;
  color: #fff;
  padding: 8px 16px;
  font-weight: bold;
  text-transform: uppercase;
  cursor: pointer;
  clip-path: polygon(10% 0, 100% 0, 100% 70%, 90% 100%, 0 100%, 0 30%);
  transition: all 0.2s;
}

.p5r-btn:hover:not(.taken) {
  background: #d90000;
  border-color: #d90000;
}

.p5r-btn:hover:not(.taken) {
  background-color: #d90000;
  border-color: #d90000;
  color: #fff;
}

.p5r-btn.taken {
  border-color: #555;
  color: #555;
  cursor: not-allowed;
}

/* 其他布局样式保持不变... */
.front-buy-layout {
  display: flex;
  gap: 20px;
}
.product-list {
  flex: 3;
  display: grid;
  grid-template-columns: 1fr; 
  /* 可选：限制最大宽度，防止在大屏幕上卡片拉得太长 */
  max-width: 1000px; 
  gap: 20px;
}
.summary-panel {
  flex: 1;
  background: #1a1a1a;
  color: #fff;
  border: 2px solid #fff;
  padding: 20px;
}

.summary-panel h2 {
  color: var(--p5-red);
  font-size: 2rem;
  margin-top: 0;
  border-bottom: 2px solid var(--p5-white);
  padding-bottom: 10px;
}

.total-price {
  font-size: 2.5rem;
  font-weight: 900;
  color: var(--p5-white);
  margin: 20px 0;
  text-align: right;
  text-shadow: 2px 2px 0 var(--p5-red);
}

.cart-items {
  list-style: none;
  padding: 0;
  margin: 0;
  flex-grow: 1;
  overflow-y: auto;
  max-height: 300px;
}

.cart-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px dashed var(--p5-gray);
}

.remove-btn {
  background: transparent;
  border: 1px solid var(--p5-red);
  color: var(--p5-red);
  width: 25px;
  height: 25px;
  border-radius: 50%;
  cursor: pointer;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-btn:hover {
  background: var(--p5-red);
  color: var(--p5-white);
}

.checkout-btn {
  width: 100%;
  margin-top: 20px;
  font-size: 1.2rem;
  background-color: var(--p5-red);
  border-color: var(--p5-white);
}

.checkout-btn:hover {
  background-color: var(--p5-white);
  color: var(--p5-red);
  box-shadow: 0 0 15px var(--p5-red);
}

/* 响应式调整 */
@media (max-width: 768px) {
  .front-buy-layout {
    flex-direction: column;
  }
  
  .summary-panel {
    order: -1; /* 移动端将结算栏置顶或置底根据需求，这里置底 */
    order: 1;
  }
}
</style>
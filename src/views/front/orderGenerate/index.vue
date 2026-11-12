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
  if (!buyList.value.length) {
    ElMessage.warning("订单中没有商品，请先返回购物车选择");
    return;
  }
  try{
    const res = await requestUtil.post("mall/order/generate",buyList.value);
    let data = res.data;
    if (data.code == 200) {
      ElMessage.success("订单创建成功");
      store.commit('SET_USER_BUY_LIST', []);
      buyList.value = [];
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
    // 失败时保留当前列表，方便用户调整后重试
    ElMessage.error("获取收货地址信息异常");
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

const buyList = ref([])

/**
 * 获取选择的商品
 * 数据来源仍是 Vuex 的 GET_USER_BUY_LIST：进入页面时复制成可编辑列表，
 * 每次改数量 / 删除都回写 Vuex，保证页面、store 与提交的数据一致。
 */
const initGoodsBuySkuList = () =>{
  const source = store.getters.GET_USER_BUY_LIST;
  const list = Array.isArray(source) ? source : [];
  buyList.value = list.map(item => ({
    ...item,
    quantity: Math.max(1, Number(item.quantity) || 1)
  }));
}

const syncBuyList = () => {
  store.commit('SET_USER_BUY_LIST', buyList.value);
}

const increaseQty = (item) => {
  item.quantity = (Number(item.quantity) || 0) + 1;
  syncBuyList();
}

const decreaseQty = (item) => {
  if (Number(item.quantity) > 1) {
    item.quantity = Number(item.quantity) - 1;
    syncBuyList();
  }
}

const removeItem = (index) => {
  buyList.value.splice(index, 1);
  syncBuyList();
}

const itemSubtotal = (item) => (Number(item.currentPrice) || 0) * (Number(item.quantity) || 0)
const totalQty = computed(() => buyList.value.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0))
const totalPrice = computed(() => buyList.value.reduce((sum, item) => sum + itemSubtotal(item), 0))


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

<template>
  <!-- 确认购买商品界面 生成订单 -->
  <div class="p5-page p5-checkout">
    <section class="p5-checkout__hero">
      <span class="p5-eyebrow">Order Confirmation</span>
      <div class="p5-checkout__hero-row">
        <h1 class="p5-title">
          <span class="p5-title__en">Ready To Infiltrate</span>
          <span class="p5-title__cn">确认订单</span>
        </h1>
        <button type="button" class="p5-btn p5-btn--ghost" @click="handleDrawerValue">
          修改收货地址
        </button>
      </div>
    </section>

    <div class="p5-checkout__layout">
      <section class="p5-checkout__main">
        <div class="p5-checkout__address">
          <label class="p5-checkout__address-label">
            收货地址
            <em>ADDRESS</em>
          </label>
          <el-select
            v-model="chooseAddressSn"
            filterable
            remote
            reserve-keyword
            remote-show-suffix
            :remote-method="remoteMethod"
            :loading="loading"
            class="p5-checkout__select"
            clearable
            placeholder="选择收货地址"
          >
            <el-option
              v-for="item in addressList"
              :key="item.addressSn"
              :label="item.addressMemo"
              :value="item.addressSn"
            />
          </el-select>
        </div>

        <!-- 商品列表 -->
        <div class="p5-checkout__list">
          <div v-for="(item, index) in buyList" :key="item.skuSn || index" class="p5-checkout-card">
            <div class="p5-checkout-card__media">
              <img :src="getServerUrl() + item.imgUrl" class="p5-checkout-card__img" />
            </div>
            <div class="p5-checkout-card__info">
              <p class="p5-checkout-card__name">{{ item.nameStr }}</p>
              <div class="p5-checkout-card__meta">
                <span>单价 <b>¥ {{ item.currentPrice }}</b></span>
              </div>
              <div class="p5-checkout-card__ops">
                <div class="p5-qty">
                  <button
                    type="button"
                    class="p5-qty__btn"
                    :disabled="Number(item.quantity) <= 1"
                    @click="decreaseQty(item)"
                  >−</button>
                  <span class="p5-qty__num">{{ item.quantity }}</span>
                  <button type="button" class="p5-qty__btn" @click="increaseQty(item)">+</button>
                </div>
                <span class="p5-checkout-card__subtotal">
                  小计 <b>¥ {{ itemSubtotal(item).toFixed(2) }}</b>
                </span>
              </div>
            </div>
            <button
              type="button"
              class="p5-checkout-card__remove"
              aria-label="删除该商品"
              @click="removeItem(index)"
            >✕</button>
            <span class="p5-checkout-card__stamp">ORDER</span>
          </div>
          <div v-if="!buyList.length" class="p5-checkout__empty">
            商品已全部移除，请返回购物车重新选择
          </div>
        </div>
      </section>

      <!-- 结算侧边栏 -->
      <aside class="p5-checkout__summary">
        <div class="p5-checkout__summary-head">
          <span>SUMMARY</span>
          <em>订单信息</em>
        </div>

        <div v-if="addressInfo" class="p5-checkout__address-info">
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

        <div class="p5-checkout__totals">
          <div class="p5-checkout__totals-row">
            <span>商品件数</span>
            <b>{{ totalQty }} 件</b>
          </div>
          <div class="p5-checkout__totals-row p5-checkout__totals-row--grand">
            <span>订单合计</span>
            <b>¥ {{ totalPrice.toFixed(2) }}</b>
          </div>
        </div>

        <button
          type="button"
          class="p5-btn p5-checkout__submit"
          :disabled="!buyList.length"
          @click="initOrder"
        >
          EXECUTE HEIST · 提交订单
        </button>
      </aside>
    </div>
  </div>

  <AddressDrawer v-model="addressDrawerVisible" :addressDrawerVisible="addressDrawerVisible" />

</template>

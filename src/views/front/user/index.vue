<template>
  <div class="p5-page p5-user">
    <!-- 标题 -->
    <section class="p5-user__hero">
      <span class="p5-eyebrow">Account</span>
      <div class="p5-user__hero-row">
        <h1 class="p5-title">
          <span class="p5-title__en">Phantom File</span>
          <span class="p5-title__cn">个人中心</span>
        </h1>
        <span v-if="loggedIn" class="p5-user__code">ID · {{ userInfo.userSn || '—' }}</span>
      </div>
    </section>

    <!-- 未登录 -->
    <section v-if="!loggedIn" class="p5-user__guest">
      <span class="p5-user__guest-en">YOU ARE NOT LOGGED IN</span>
      <p class="p5-user__guest-cn">登录后可以查看订单记录、管理收货地址。</p>
      <div class="p5-user__guest-actions">
        <button type="button" class="p5-btn" @click="go('/login')">LOG IN · 登录</button>
        <button type="button" class="p5-btn p5-btn--ghost" @click="go('/front/index')">继续购物</button>
      </div>
    </section>

    <template v-else>
      <!-- 账号信息 -->
      <section class="p5-user__profile">
        <div class="p5-user__avatar">
          <img v-if="userInfo.img" :src="avatarUrl" alt="avatar" />
          <img v-else src="@/assets/logo.png" alt="avatar" />
        </div>
        <div class="p5-user__profile-info">
          <span class="p5-user__name">{{ userInfo.realName || userInfo.userName || '怪盗' }}</span>
          <span class="p5-user__meta">账号：{{ userInfo.userName || '—' }}</span>
          <div class="p5-user__tags">
            <span class="p5-tag p5-tag--red">PHANTOM MEMBER</span>
            <span class="p5-tag">ID {{ userInfo.userSn || '—' }}</span>
          </div>
        </div>
        <div class="p5-user__quick">
          <button type="button" class="p5-user__quick-item" @click="go('/front/order')">
            <b>{{ orderTotal }}</b><span>订单</span>
          </button>
          <button type="button" class="p5-user__quick-item" @click="go('/front/cart')">
            <b>CART</b><span>购物车</span>
          </button>
          <button type="button" class="p5-user__quick-item" @click="scrollToAddress">
            <b>{{ addressList.length }}</b><span>收货地址</span>
          </button>
        </div>
      </section>

      <!-- 最近订单 -->
      <section class="p5-user__section">
        <div class="p5-user__section-head">
          <div class="p5-user__section-title">
            <span class="p5-user__section-en">Recent Orders</span>
            <span class="p5-user__section-cn">最近订单</span>
          </div>
          <button type="button" class="p5-user__section-link" @click="go('/front/order')">查看全部 ›</button>
        </div>

        <div v-if="ordersLoading" class="p5-user__loading">正在读取订单 ...</div>
        <div v-else-if="!recentOrders.length" class="p5-user__empty">
          还没有订单记录，<button type="button" class="p5-user__empty-link" @click="go('/front/goods/search')">去看看商品</button>
        </div>
        <div v-else class="p5-user__orders">
          <div v-for="order in recentOrders" :key="order.orderSn" class="p5-user__order">
            <span class="p5-user__order-sn">#{{ order.orderSn }}</span>
            <span class="p5-user__order-date">{{ order.addTime }}</span>
            <span class="p5-user__order-items">{{ orderItemCount(order) }} 件</span>
            <span class="p5-user__order-amount">¥{{ orderAmount(order) }}</span>
            <span class="p5-user__order-status">{{ statusText(order) }}</span>
          </div>
        </div>
      </section>

      <!-- 收货地址 -->
      <section id="p5-user-address" class="p5-user__section">
        <div class="p5-user__section-head">
          <div class="p5-user__section-title">
            <span class="p5-user__section-en">Address Book</span>
            <span class="p5-user__section-cn">收货地址</span>
          </div>
          <button type="button" class="p5-user__section-link" @click="openAddressDialog">＋ 新增地址</button>
        </div>

        <div v-if="addressLoading" class="p5-user__loading">正在读取地址 ...</div>
        <div v-else-if="!addressList.length" class="p5-user__empty">
          还没有收货地址，点右上角新增一个。
        </div>
        <div v-else class="p5-user__addresses">
          <div v-for="addr in addressList" :key="addr.addressSn" class="p5-user__addr">
            <div class="p5-user__addr-head">
              <span class="p5-user__addr-name">{{ addr.userName }}</span>
              <span class="p5-user__addr-phone">{{ addr.mobile }}</span>
              <span v-if="String(addr.isDefault) === '1'" class="p5-user__addr-default">默认</span>
            </div>
            <p class="p5-user__addr-detail">
              {{ addr.provinceName }}{{ addr.cityName }}{{ addr.countyName }} {{ addr.detailInfo }}
            </p>
            <div class="p5-user__addr-foot">
              <span class="p5-user__addr-memo">{{ addr.addressMemo }}</span>
              <button type="button" class="p5-user__addr-del" @click="handleDeleteAddress(addr.addressSn)">删除</button>
            </div>
          </div>
        </div>
      </section>
    </template>

    <!-- 新增地址 -->
    <el-dialog v-model="dialogVisible" title="新增收货地址" width="500px" class="p5-user__dialog">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="收货人" prop="userName">
          <el-input v-model="form.userName" placeholder="收货人姓名" />
        </el-form-item>
        <el-form-item label="联系电话" prop="mobile">
          <el-input v-model="form.mobile" placeholder="手机号" />
        </el-form-item>
        <el-form-item label="地址名称" prop="addressMemo">
          <el-input v-model="form.addressMemo" placeholder="如：家 / 公司" />
        </el-form-item>
        <el-form-item label="省份" prop="provinceName">
          <el-input v-model="form.provinceName" placeholder="省份" />
        </el-form-item>
        <el-form-item label="城市">
          <el-input v-model="form.cityName" placeholder="城市" />
        </el-form-item>
        <el-form-item label="区县">
          <el-input v-model="form.countyName" placeholder="区 / 县" />
        </el-form-item>
        <el-form-item label="详细地址" prop="detailInfo">
          <el-input v-model="form.detailInfo" type="textarea" :rows="2" placeholder="街道、门牌号等" />
        </el-form-item>
        <el-form-item label="设为默认">
          <el-switch v-model="form.isDefault" active-value="1" inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <button type="button" class="p5-btn p5-btn--ghost p5-user__dialog-btn" @click="dialogVisible = false">取消</button>
        <button type="button" class="p5-btn p5-user__dialog-btn" :disabled="saving" @click="handleAddAddress">
          {{ saving ? '保存中...' : '保存地址' }}
        </button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import requestUtil, { getServerUrl } from '@/util/request';
import store from '@/store';

const router = useRouter();

/** 用户信息：直接取 Vuex（登录后写入 sessionStorage） */
const userInfo = computed(() => store.getters.GET_USERINFO || {});
const loggedIn = computed(() => !!store.getters.GET_TOKEN || Object.keys(userInfo.value).length > 0);
const avatarUrl = computed(() => getServerUrl() + 'image/userAvatar/' + (userInfo.value.img || ''));

/** 最近订单 */
const recentOrders = ref([]);
const orderTotal = ref(0);
const ordersLoading = ref(false);

const initOrders = async () => {
  if (!loggedIn.value) return;
  try {
    ordersLoading.value = true;
    const res = await requestUtil.post('mall/order/user/page/list', {
      userSn: '',
      userName: '',
      addressMemo: '',
      consigneeName: '',
      isDefault: '',
      pageNum: 1,
      pageSize: 5
    });
    const data = res.data;
    if (data.code == 200) {
      recentOrders.value = (data.data.list && data.data.list.records) || [];
      orderTotal.value = (data.data.list && data.data.list.total) || 0;
    } else {
      ElMessage.error(data.msg);
    }
  } catch (e) {
    console.log(e);
    ElMessage.error('获取订单异常');
  } finally {
    ordersLoading.value = false;
  }
};

const orderItemCount = (order) => (order.childrenList || []).length;

/** 订单状态：后端返回数字状态码，映射为中文文案；不再返回空串 */
const orderStatusTextMap = {
  0: '待付款',
  100: '已过期',
  101: '已取消',
  102: '已删除',
  201: '待发货',
  300: '已发货',
  301: '已收货',
  400: '退款中',
  401: '已退款',
  402: '已退货'
};
const statusText = (order) => {
  const value = order.orderStatus;
  if (value == null || value === '') return '—';
  const key = String(value);
  if (orderStatusTextMap[key]) return orderStatusTextMap[key];
  return /^\d+$/.test(key) ? '未知状态' : key;
};

const orderAmount = (order) => {
  const children = order.childrenList || [];
  const sum = children.reduce((acc, child) => acc + (Number(child.actualPrice) || 0), 0);
  if (sum > 0) return sum.toFixed(2);
  return Number(order.totalPrice || 0).toFixed(2);
};

/** 收货地址 */
const addressList = ref([]);
const addressLoading = ref(false);

const initAddressList = async () => {
  if (!loggedIn.value) return;
  try {
    addressLoading.value = true;
    const res = await requestUtil.get('mall/address/user/all/list');
    const data = res.data;
    if (data.code == 200) {
      addressList.value = data.data.list || [];
    } else {
      ElMessage.error(data.msg);
    }
  } catch (e) {
    console.log(e);
    ElMessage.error('获取收货地址异常');
  } finally {
    addressLoading.value = false;
  }
};

const handleDeleteAddress = async (addressSn) => {
  const res = await requestUtil.post('mall/address/delete/sn', [addressSn]);
  if (res.data.code == 200) {
    ElMessage.success('地址已删除');
    initAddressList();
  } else {
    ElMessage.error(res.data.msg);
  }
};

/** 新增地址 */
const dialogVisible = ref(false);
const saving = ref(false);
const formRef = ref(null);
const form = ref({
  userName: '',
  addressMemo: '',
  mobile: '',
  provinceName: '',
  cityName: '',
  countyName: '',
  detailInfo: '',
  isDefault: '0'
});

const rules = {
  userName: [{ required: true, message: '请输入收货人姓名' }],
  addressMemo: [{ required: true, message: '请输入地址名称' }],
  mobile: [{ required: true, message: '请输入联系电话' }],
  provinceName: [{ required: true, message: '请输入省份' }],
  detailInfo: [{ required: true, message: '请输入详细地址' }]
};

const openAddressDialog = () => {
  dialogVisible.value = true;
};

const handleAddAddress = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    try {
      saving.value = true;
      const res = await requestUtil.post('mall/address/add', form.value);
      if (res.data.code == 200) {
        ElMessage.success('地址已保存');
        dialogVisible.value = false;
        formRef.value.resetFields();
        initAddressList();
      } else {
        ElMessage.error(res.data.msg);
      }
    } catch (e) {
      console.log(e);
      ElMessage.error('保存地址异常');
    } finally {
      saving.value = false;
    }
  });
};

const scrollToAddress = () => {
  const el = document.getElementById('p5-user-address');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const go = (path) => {
  router.push(path);
};

onMounted(() => {
  initOrders();
  initAddressList();
});
</script>

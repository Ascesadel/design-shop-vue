<template>
  <div class="order-pay-p5r-payment p5-page p5-pay">
    <div class="order-pay-bg-deco" aria-hidden="true">
      <span class="order-pay-deco-slash order-pay-deco-slash--red"></span>
      <span class="order-pay-deco-slash order-pay-deco-slash--ink"></span>
      <span class="order-pay-deco-dots"></span>
    </div>

    <div class="order-pay-header-section">
      <div class="order-pay-header-skew">
        <span class="order-pay-header-en">PAYMENT</span>
        <h1 class="order-pay-header-cn">确认支付</h1>
      </div>
      <div class="order-pay-header-tag">ORDER</div>
      <div class="order-pay-header-accent"></div>
    </div>

    <div class="order-pay-main-content">
      <div class="order-pay-goods-section">
        <div class="order-pay-section-header">
          <div class="order-pay-section-marker"></div>
          <h2 class="order-pay-section-title">
            <span class="order-pay-title-en">ITEM LIST</span>
            <span class="order-pay-title-cn">商品清单</span>
          </h2>
          <div class="order-pay-section-count"><span>{{ goodsList.length }}件商品</span></div>
        </div>

        <div class="order-pay-goods-list">
          <div v-for="(item, index) in goodsList" :key="item.id" class="order-pay-goods-item"
               :style="{ animationDelay: `${index * 0.1}s` }">
            <div class="order-pay-item-skew-bg"></div>
            <div class="order-pay-item-img-wrap">
              <img :src="item.image" :alt="item.name" class="order-pay-item-img" />
              <div class="order-pay-item-tag">{{ index + 1 }}</div>
            </div>
            <div class="order-pay-item-info">
              <h3 class="order-pay-item-name">{{ item.name }}</h3>
              <p class="order-pay-item-desc">{{ item.desc }}</p>
              <div class="order-pay-item-price-row">
                <span class="order-pay-item-price">¥{{ item.price.toFixed(2) }}</span>
                <span class="order-pay-item-qty">×{{ item.quantity }}</span>
                <span class="order-pay-item-subtotal">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="order-pay-coupon-section">
          <div class="order-pay-coupon-skew"></div>
          <span class="order-pay-coupon-label">COUPON</span>
          <div class="order-pay-coupon-select-wrap">
            <select v-model="selectedCoupon" class="order-pay-coupon-select">
              <option value="">不使用优惠券</option>
              <option v-for="c in coupons" :key="c.id" :value="c.id">{{ c.name }} - 减¥{{ c.discount }}</option>
            </select>
          </div>
        </div>
      </div>

      <div class="order-pay-pay-section">
        <div class="order-pay-section-header">
          <div class="order-pay-section-marker order-pay-section-marker-pay"></div>
          <h2 class="order-pay-section-title">
            <span class="order-pay-title-en">PAYMENT</span>
            <span class="order-pay-title-cn">支付方式</span>
          </h2>
        </div>

        <div class="order-pay-pay-methods">
          <div v-for="(method, index) in payMethods" :key="method.id"
               class="order-pay-pay-method-item" :class="{ 'order-pay-active': selectedPay === method.id }"
               @click="selectedPay = method.id"
               :style="{ animationDelay: `${index * 0.08 + 0.2}s` }">
            <div class="order-pay-method-skew"></div>
            <span class="order-pay-method-icon">{{ method.icon }}</span>
            <span class="order-pay-method-name">{{ method.name }}</span>
            <div class="order-pay-method-check" v-if="selectedPay === method.id">✓</div>
          </div>
        </div>

        <div class="order-pay-address-section">
          <div class="order-pay-address-skew"></div>
          <span class="order-pay-address-icon">📍</span>
          <div class="order-pay-address-info">
            <span class="order-pay-address-name">{{ currentAddress.name }} {{ currentAddress.phone }}</span>
            <span class="order-pay-address-detail">{{ currentAddress.detail }}</span>
          </div>
          <button class="order-pay-address-change" @click="toggleAddress">{{ addressChanged ? '还原' : '修改' }}</button>
        </div>

        <div class="order-pay-summary-section">
          <div class="order-pay-summary-skew-bg"></div>
          <div class="order-pay-summary-row">
            <span class="order-pay-summary-label">商品总价</span>
            <span class="order-pay-summary-value">¥{{ totalGoods.toFixed(2) }}</span>
          </div>
          <div class="order-pay-summary-row">
            <span class="order-pay-summary-label">运费</span>
            <span class="order-pay-summary-value">¥{{ shipping.toFixed(2) }}</span>
          </div>
          <div class="order-pay-summary-row order-pay-discount-row" v-if="discountAmount > 0">
            <span class="order-pay-summary-label">优惠券</span>
            <span class="order-pay-summary-value order-pay-discount-value">-¥{{ discountAmount.toFixed(2) }}</span>
          </div>
          <div class="order-pay-summary-divider"></div>
          <div class="order-pay-summary-row order-pay-total-row">
            <span class="order-pay-summary-label order-pay-total-label">
              <span class="order-pay-total-en">TOTAL</span>应付金额
            </span>
            <span class="order-pay-summary-value order-pay-total-value">¥{{ finalTotal.toFixed(2) }}</span>
          </div>
        </div>

        <button class="order-pay-pay-btn" @click="handlePay" :disabled="paying">
          <span class="order-pay-pay-btn-text">
            <span class="order-pay-pay-btn-en">TAKE YOUR HEART</span>
            <span class="order-pay-pay-btn-cn">{{ paying ? '支付处理中...' : `立即支付 ¥${finalTotal.toFixed(2)}` }}</span>
          </span>
        </button>

        <div class="order-pay-secure-tip">
          <span>🔒 安全支付</span>
          <span class="order-pay-tip-divider">|</span>
          <span>支持7天无理由退换</span>
        </div>
      </div>
    </div>

    <div class="order-pay-footer-deco">
      <div class="order-pay-footer-stripe"></div>
      <span class="order-pay-footer-text">PHANTOM THIEVES STORE</span>
    </div>
  </div>
</template>

<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { useRoute, useRouter } from 'vue-router';
import store from '@/store';

const route = useRoute();
const router = useRouter();


const goodsList = ref([
      { id: 1, name: '怪盗团官方面具 - Joker', desc: '限定版1/1比例真人可戴面具', price: 599.00, quantity: 1,
        image: 'http://t14.baidu.com/it/u=2436426928,2590974196&fm=224&app=112&f=JPEG?w=500&h=500' },
      { id: 2, name: 'P5R 原声音乐集 CD', desc: '目黑将司完全监修 3CD豪华版', price: 268.00, quantity: 2,
        image: 'http://t13.baidu.com/it/u=1083720233,3646895660&fm=224&app=112&f=JPEG?w=500&h=500' },
      { id: 3, name: '摩尔加纳毛绒公仔', desc: '不是猫！是怪盗团的领航员', price: 189.00, quantity: 1,
        image: 'http://t15.baidu.com/it/u=2211412708,3664433227&fm=224&app=112&f=JPEG?w=500&h=500' }
    ]);
    const coupons = ref([
      { id: 1, name: '新客专享券', discount: 50 },
      { id: 2, name: '满1000减100', discount: 100 },
      { id: 3, name: '怪盗团纪念券', discount: 30 }
    ]);
    const selectedCoupon = ref('');
    const payMethods = ref([
      { id: 'wechat', name: '微信支付', icon: '💚' },
      { id: 'alipay', name: '支付宝', icon: '💙' },
      { id: 'card', name: '银行卡', icon: '💳' },
      { id: 'balance', name: '余额支付', icon: '💰' }
    ]);
    const selectedPay = ref('wechat');
    const addressChanged = ref(false);
    const address1 = { name: '雨宫莲', phone: '138****8888', detail: '东京都涉谷区四轩茶屋咖啡店·卢布朗' };
    const address2 = { name: '明智吾郎', phone: '139****6666', detail: '东京都千代田区秀尽学园学生会办公室' };
    const currentAddress = computed(() => addressChanged.value ? address2 : address1);
    const toggleAddress = () => { addressChanged.value = !addressChanged.value; };
    const shipping = ref(0);
    const paying = ref(false);
    const totalGoods = computed(() => goodsList.value.reduce((s,i) => s + i.price*i.quantity, 0));
    const discountAmount = computed(() => {
      if (!selectedCoupon.value) return 0;
      const c = coupons.value.find(c => c.id === selectedCoupon.value);
      return c ? c.discount : 0;
    });
    const finalTotal = computed(() => Math.max(0, totalGoods.value + shipping.value - discountAmount.value));
    const handlePay = () => {
      if (goodsList.value.length === 0) { ElMessage.warning('购物车是空的哦~'); return; }
      paying.value = true;
      // MOCK · 当前没有真实支付接口：延时后按成功分支跳结果页
      // 接入真实支付后，把这里换成支付接口调用，并用网关返回的结果跳转
      setTimeout(() => {
        paying.value = false;
        const method = payMethods.value.find(m => m.id === selectedPay.value);
        router.push({
          path: '/front/order/pay/result',
          query: {
            orderSn: route.query.orderSn || ('MOCK' + Date.now()),
            amount: finalTotal.value.toFixed(2),
            status: 'success',
            payMethod: method ? method.name : '微信支付'
          }
        });
      }, 1500);
    };


</script>

<style scoped src="../../../styles/p5r/pay-page.css"></style>
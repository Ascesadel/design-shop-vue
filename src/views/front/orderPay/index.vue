<template>
<div id="app">
  <div class="order-pay-p5r-payment">
    <div class="order-pay-bg-deco">
      <div class="order-pay-deco-line-1"></div>
      <div class="order-pay-deco-line-2"></div>
      <div class="order-pay-deco-stripe"></div>
      <div class="order-pay-deco-polygon"></div>
      <div class="order-pay-deco-dots"></div>
    </div>

    <div class="order-pay-header-section">
      <div class="order-pay-header-skew">
        <span class="order-pay-header-en">CHECKOUT</span>
        <h1 class="order-pay-header-cn">订单确认</h1>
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
                <div class="order-pay-quantity-control">
                  <button class="order-pay-qty-btn" :class="{ 'order-pay-qty-disabled': item.quantity <= 1 }" @click="decreaseQty(index)">−</button>
                  <span class="order-pay-qty-num">{{ item.quantity }}</span>
                  <button class="order-pay-qty-btn" @click="increaseQty(index)">+</button>
                </div>
                <span class="order-pay-item-subtotal">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
              </div>
            </div>
            <button class="order-pay-item-delete" @click="removeItem(index)">✕</button>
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
</div>
</template>

<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { ElMessage } from 'element-plus';
import store from '@/store';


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
    const increaseQty = (i) => goodsList.value[i].quantity++;
    const decreaseQty = (i) => {
      if (goodsList.value[i].quantity > 1) goodsList.value[i].quantity--;
    };
    const removeItem = (i) => goodsList.value.splice(i, 1);
    const handlePay = () => {
      if (goodsList.value.length === 0) { alert('购物车是空的哦~'); return; }
      paying.value = true;
      setTimeout(() => {
        paying.value = false;
        alert('你的心，我收下了！支付成功！');
      }, 1500);
    };

    
// 跳转到订单详情
const goToOrderDetail = () => {
alert('跳转到订单详情页: ' + orderInfo.value.orderSn);
// window.location.href = `/order/detail/${orderInfo.value.orderSn}`;
};

onMounted(() => {
fetchOrderInfo();
});

onUnmounted(() => {
if (countdownTimer) {
    clearInterval(countdownTimer);
}
});

onMounted(() => {

    initGoodsBuySkuList();
    initAddressList();
});


</script>

<style scoped>
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { height: 100%; }
body { 
    background: #ffffff; 
    font-family: 'PingFang SC', 'Microsoft YaHei', 'Helvetica Neue', Arial, sans-serif; 
}
#app { min-height: 100vh; }

/* ===== P5R 支付界面 - 白底主题 ===== */
.order-pay-p5r-payment {
    --p5-red: #e60012;
    --p5-red-dark: #b3000e;
    --p5-red-light: #ff1a2e;
    --p5-black: #111111;
    --p5-bg: #ffffff;
    --p5-bg-soft: #fafafa;
    --p5-bg-card: #ffffff;
    --p5-bg-gray: #f5f3f0;
    --p5-border: #1a1a1a;
    --p5-border-light: #d0d0d0;
    --p5-text: #1a1a1a;
    --p5-text-soft: #555555;
    --p5-text-mute: #999999;
    --p5-yellow: #ffc400;
    --p5-yellow-deep: #e6a800;
    --p5-cyan: #0090b8;
    --skew-angle: -6deg;
    --skew-angle-r: 6deg;
    
    position: relative;
    min-height: 100vh;
    background: var(--p5-bg);
    color: var(--p5-text);
    overflow-x: hidden;
    padding: 30px 40px 80px;
}

/* ---- 背景装饰 ---- */
.order-pay-bg-deco {
    position: absolute; inset: 0; pointer-events: none; z-index: 0;
}
.order-pay-deco-line-1 {
    position: absolute; top: 0; left: -10%; width: 120%; height: 8px;
    background: var(--p5-red);
    transform: skewY(var(--skew-angle)); transform-origin: left top;
}
.order-pay-deco-line-2 {
    position: absolute; top: 60px; right: -10%; width: 60%; height: 4px;
    background: var(--p5-black); transform: skewY(var(--skew-angle-r));
}
.order-pay-deco-stripe {
    position: absolute; top: 120px; right: 0; width: 220px; height: 320px;
    background: repeating-linear-gradient(
    var(--skew-angle-r),
    transparent, transparent 8px,
    rgba(230, 0, 18, 0.06) 8px, rgba(230, 0, 18, 0.06) 16px
    );
}
.order-pay-deco-polygon {
    position: absolute; bottom: 100px; left: -50px; width: 300px; height: 200px;
    background: var(--p5-red); opacity: 0.04;
    clip-path: polygon(0 0, 100% 30%, 80% 100%, 0 70%);
}
.order-pay-deco-dots {
    position: absolute; bottom: 200px; right: 100px; width: 150px; height: 150px;
    background-image: radial-gradient(circle, var(--p5-black) 2px, transparent 2px);
    background-size: 22px 22px; opacity: 0.06;
}

/* ---- 顶部标题 ---- */
.order-pay-header-section {
    position: relative; z-index: 1; margin-bottom: 40px;
    animation: slideInLeft 0.6s cubic-bezier(.2,.8,.2,1) both;
}
.order-pay-header-skew {
    position: relative; display: inline-block;
    background: var(--p5-red); padding: 15px 50px 15px 30px;
    transform: skewX(var(--skew-angle)); margin-left: -10px;
    box-shadow: 6px 6px 0 var(--p5-black);
}
.order-pay-header-skew::after {
    content: ''; position: absolute; right: -20px; top: 0; bottom: 0;
    width: 40px; background: var(--p5-red-dark); transform: skewX(20deg);
}
.order-pay-header-en {
    display: block; font-size: 14px; font-weight: 900; letter-spacing: 4px;
    color: rgba(255,255,255,0.75);
    transform: skewX(calc(var(--skew-angle) * -1));
}
.order-pay-header-cn {
    display: block; font-size: 36px; font-weight: 900; margin: 0;
    color: #fff; transform: skewX(calc(var(--skew-angle) * -1));
    text-shadow: 3px 3px 0 rgba(0,0,0,0.4);
}
.order-pay-header-tag {
    position: absolute; top: 10px; left: 280px;
    font-size: 72px; font-weight: 900;
    color: transparent; -webkit-text-stroke: 2px var(--p5-black);
    letter-spacing: 2px; opacity: 0.15;
}
.order-pay-header-accent {
    position: absolute; bottom: -10px; left: 0;
    width: 350px; height: 6px; background: var(--p5-black);
}

/* ---- 主体布局 ---- */
.order-pay-main-content {
    position: relative; z-index: 1;
    display: grid; grid-template-columns: 1fr 400px; gap: 30px;
}

/* ---- 区块标题 ---- */
.order-pay-section-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.order-pay-section-marker {
    width: 12px; height: 28px; background: var(--p5-red);
    transform: skewY(var(--skew-angle)); box-shadow: 3px 3px 0 var(--p5-black);
}
.order-pay-section-marker-pay { background: var(--p5-black); box-shadow: 3px 3px 0 var(--p5-red); }
.order-pay-section-title { display: flex; flex-direction: column; margin: 0; line-height: 1.2; }
.order-pay-title-en { font-size: 12px; font-weight: 900; letter-spacing: 3px; color: var(--p5-red); }
.order-pay-title-cn { font-size: 22px; font-weight: 900; color: var(--p5-text); }
.order-pay-section-count {
    margin-left: auto; font-size: 13px; color: var(--p5-text-soft);
    background: var(--p5-bg-gray); border: 1px solid var(--p5-border-light);
    padding: 4px 12px; font-weight: 700; transform: skewX(var(--skew-angle));
    display: inline-block;
}
.order-pay-section-count > * { transform: skewX(calc(var(--skew-angle) * -1)); display: inline-block; }

/* ---- 商品列表 ---- */
.order-pay-goods-list { display: flex; flex-direction: column; gap: 14px; margin-bottom: 24px; }
.order-pay-goods-item {
    position: relative; display: flex; align-items: center; gap: 20px;
    padding: 20px; background: var(--p5-bg-card);
    border: 2px solid var(--p5-border);
    animation: slideInUp 0.5s cubic-bezier(.2,.8,.2,1) both;
    transition: all 0.3s ease; overflow: hidden;
    box-shadow: 4px 4px 0 rgba(230,0,18,0.15);
}
.order-pay-goods-item:hover {
    border-color: var(--p5-red); transform: translateX(4px);
    box-shadow: 6px 6px 0 var(--p5-red);
}
.order-pay-goods-item::before {
    content: ''; position: absolute; top: 0; left: 0;
    width: 5px; height: 100%; background: var(--p5-red);
    transform: skewX(var(--skew-angle));
}
.order-pay-item-skew-bg {
    position: absolute; top: 0; right: -30px; width: 80px; height: 100%;
    background: rgba(230,0,18,0.04); transform: skewX(var(--skew-angle));
}
.order-pay-item-img-wrap {
    position: relative; width: 90px; height: 90px; flex-shrink: 0;
    background: var(--p5-bg); border: 2px solid var(--p5-black);
    transform: skewX(-3deg); overflow: hidden;
}
.order-pay-item-img { width: 100%; height: 100%; object-fit: cover; transform: skewX(3deg) scale(1.1); }
.order-pay-item-tag {
    position: absolute; top: -5px; left: -5px;
    width: 26px; height: 26px; background: var(--p5-red); color: #fff;
    font-size: 14px; font-weight: 900;
    display: flex; align-items: center; justify-content: center;
    transform: rotate(-15deg); border: 2px solid var(--p5-black);
}
.order-pay-item-info { flex: 1; min-width: 0; }
.order-pay-item-name { font-size: 17px; font-weight: 700; margin: 0 0 4px; color: var(--p5-text); }
.order-pay-item-desc { font-size: 13px; color: var(--p5-text-mute); margin: 0 0 12px; }
.order-pay-item-price-row { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.order-pay-item-price { font-size: 16px; font-weight: 700; color: var(--p5-red); }
.order-pay-quantity-control {
    display: flex; align-items: center; gap: 2px;
    background: var(--p5-bg); border: 2px solid var(--p5-border);
}
.order-pay-qty-btn {
    width: 28px; height: 28px; padding: 0; border: none; border-radius: 0;
    background: var(--p5-black); color: #fff; font-size: 18px; font-weight: 700;
    cursor: pointer; transition: background 0.2s;
}
.order-pay-qty-btn:hover { background: var(--p5-red); color: #fff; }
.order-pay-qty-btn.qty-disabled { background: #ddd; color: #999; cursor: not-allowed; }
.order-pay-qty-num { min-width: 32px; text-align: center; font-size: 14px; font-weight: 700; color: var(--p5-text); }
.order-pay-item-subtotal { margin-left: auto; font-size: 18px; font-weight: 900; color: var(--p5-text); }
.order-pay-item-delete {
    position: absolute; top: 10px; right: 10px;
    background: none; border: none; color: var(--p5-text-mute);
    font-size: 16px; padding: 4px; cursor: pointer; transition: color 0.2s;
}
.order-pay-item-delete:hover { color: var(--p5-red); }

/* ---- 优惠券 ---- */
.order-pay-coupon-section {
    position: relative; display: flex; align-items: center; gap: 16px;
    padding: 16px 20px; background: var(--p5-bg-card);
    border: 2px dashed var(--p5-red); flex-wrap: wrap;
}
.order-pay-coupon-skew {
    width: 8px; height: 30px; background: var(--p5-red);
    transform: skewY(var(--skew-angle)); flex-shrink: 0;
}
.order-pay-coupon-label {
    font-size: 13px; font-weight: 900; letter-spacing: 2px;
    color: var(--p5-red); flex-shrink: 0;
}
.order-pay-coupon-select-wrap { flex: 1; min-width: 180px; }
.order-pay-coupon-select {
    width: 100%; padding: 8px 12px; background: var(--p5-bg-gray);
    border: 2px solid var(--p5-border); color: var(--p5-text);
    font-size: 14px; font-weight: 600; cursor: pointer; outline: none;
    -webkit-appearance: none; appearance: none; border-radius: 0;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%231a1a1a' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 12px center;
}
.order-pay-coupon-select:focus { border-color: var(--p5-red); }
.order-pay-coupon-select option { background: #fff; color: var(--p5-text); font-weight: 600; }

/* ---- 支付方式 ---- */
.order-pay-pay-methods {
    display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px;
}
.order-pay-pay-method-item {
    position: relative; display: flex; align-items: center; gap: 10px;
    padding: 14px 16px; background: var(--p5-bg-card);
    border: 2px solid var(--p5-border-light); cursor: pointer;
    transition: all 0.25s ease; overflow: hidden;
    animation: slideInRight 0.5s cubic-bezier(.2,.8,.2,1) both;
    user-select: none;
}
.order-pay-pay-method-item:hover {
    border-color: var(--p5-black); transform: translateY(-2px);
    box-shadow: 3px 3px 0 var(--p5-red);
}
.order-pay-pay-method-item.order-pay-active {
    border-color: var(--p5-black); background: var(--p5-bg-card);
    box-shadow: 4px 4px 0 var(--p5-red);
}
.order-pay-pay-method-item.order-pay-active::before {
    content: ''; position: absolute; inset: 0;
    background: repeating-linear-gradient(
    45deg,
    transparent, transparent 6px,
    rgba(230,0,18,0.04) 6px, rgba(230,0,18,0.04) 12px
    );
}
.order-pay-method-skew {
    position: absolute; left: -15px; top: 0; width: 30px; height: 100%;
    background: var(--p5-red); opacity: 0; transition: opacity 0.25s;
    transform: skewX(var(--skew-angle));
}
.order-pay-pay-method-item.order-pay-active .order-pay-method-skew { opacity: 1; }
.order-pay-method-icon { font-size: 24px; position: relative; z-index: 1; }
.order-pay-method-name {
    font-size: 14px; font-weight: 700; color: var(--p5-text);
    position: relative; z-index: 1;
}
.order-pay-method-check {
    position: absolute; right: 12px;
    width: 22px; height: 22px; background: var(--p5-red); color: #fff;
    font-size: 14px; font-weight: 900;
    display: flex; align-items: center; justify-content: center; z-index: 1;
}

/* ---- 收货地址 ---- */
.order-pay-address-section {
    position: relative; display: flex; align-items: center; gap: 12px;
    padding: 16px; background: var(--p5-bg-gray);
    border: 2px solid var(--p5-border); border-left: 6px solid var(--p5-cyan);
    margin-bottom: 20px;
}
.order-pay-address-skew {
    position: absolute; left: -6px; top: 0; width: 6px; height: 100%;
    background: var(--p5-cyan); transform: skewY(var(--skew-angle));
}
.order-pay-address-icon { font-size: 20px; flex-shrink: 0; }
.order-pay-address-info { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.order-pay-address-name { font-size: 14px; font-weight: 700; color: var(--p5-text); }
.order-pay-address-detail { font-size: 13px; color: var(--p5-text-soft); }
.order-pay-address-change {
    background: none; border: none; color: var(--p5-red);
    font-size: 13px; font-weight: 700; padding: 0; cursor: pointer;
}
.order-pay-address-change:hover { text-decoration: underline; }

/* ---- 金额汇总 ---- */
.order-pay-summary-section {
    position: relative; padding: 22px; background: var(--p5-black);
    border: 3px solid var(--p5-black); margin-bottom: 20px;
    overflow: hidden; color: #fff;
    box-shadow: 5px 5px 0 var(--p5-red);
}
.order-pay-summary-skew-bg {
    position: absolute; top: -50%; right: -30px; width: 150px; height: 200%;
    background: var(--p5-red); opacity: 0.15;
    transform: skewX(var(--skew-angle));
}
.order-pay-summary-row {
    display: flex; justify-content: space-between; align-items: center;
    padding: 8px 0; font-size: 14px; position: relative; z-index: 1;
}
.order-pay-summary-label { color: #bbb; }
.order-pay-summary-value { font-weight: 700; color: #fff; }
.order-pay-discount-row .order-pay-discount-value { color: var(--p5-yellow); }
.order-pay-summary-divider {
    height: 2px; position: relative; z-index: 1; margin: 10px 0;
    background: repeating-linear-gradient(
    90deg,
    var(--p5-red) 0, var(--p5-red) 8px,
    transparent 8px, transparent 16px
    );
}
.order-pay-total-row { padding: 10px 0 0; }
.order-pay-total-label {
    color: #fff !important; font-size: 15px; font-weight: 700;
    display: flex; align-items: center; gap: 8px;
}
.order-pay-total-en {
    display: inline-block; background: var(--p5-red); color: #fff;
    font-size: 10px; font-weight: 900; letter-spacing: 1px; padding: 2px 6px;
    transform: skewX(var(--skew-angle));
}
.order-pay-total-value {
    font-size: 28px !important; font-weight: 900 !important;
    color: var(--p5-yellow) !important;
    text-shadow: 2px 2px 0 rgba(230,0,18,0.5);
}

/* ---- 支付按钮 ---- */
.order-pay-pay-btn {
    width: 100%; height: 64px; background: var(--p5-red);
    border: 3px solid var(--p5-black); border-radius: 0; padding: 0;
    position: relative; overflow: hidden; cursor: pointer;
    transition: all 0.3s ease; box-shadow: 5px 5px 0 var(--p5-black);
}
.order-pay-pay-btn::before {
    content: ''; position: absolute; top: 0; left: -100%;
    width: 100%; height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
    transition: left 0.5s ease;
}
.order-pay-pay-btn:hover::before { left: 100%; }
.order-pay-pay-btn:hover {
    background: var(--p5-red-light);
    transform: translate(-2px,-2px);
    box-shadow: 7px 7px 0 var(--p5-black);
}
.order-pay-pay-btn:active {
    transform: translate(2px,2px);
    box-shadow: 2px 2px 0 var(--p5-black);
}
.order-pay-pay-btn:disabled { opacity: 0.7; cursor: wait; }
.order-pay-pay-btn-text {
    display: flex; flex-direction: column; align-items: center;
    line-height: 1.3; color: #fff; font-family: inherit;
}
.order-pay-pay-btn-en {
    font-size: 11px; font-weight: 900; letter-spacing: 3px; opacity: 0.85;
}
.order-pay-pay-btn-cn { font-size: 18px; font-weight: 900; margin-top: 2px; }

/* ---- 安全提示 ---- */
.order-pay-secure-tip {
    display: flex; align-items: center; justify-content: center;
    gap: 10px; margin-top: 16px; font-size: 12px; color: var(--p5-text-mute);
}
.order-pay-tip-divider { color: var(--p5-border-light); }

/* ---- 底部装饰 ---- */
.order-pay-footer-deco { position: relative; z-index: 1; margin-top: 40px; text-align: center; }
.order-pay-footer-stripe {
    height: 4px; margin-bottom: 16px;
    background: repeating-linear-gradient(
    90deg,
    var(--p5-red) 0, var(--p5-red) 30px,
    #fff 30px, #fff 35px,
    var(--p5-black) 35px, var(--p5-black) 40px,
    #fff 40px, #fff 50px
    );
}
.order-pay-footer-text {
    font-size: 13px; font-weight: 900; letter-spacing: 6px; color: var(--p5-text-mute);
}

/* ---- 动画 ---- */
@keyframes slideInLeft { from { opacity:0; transform:translateX(-40px);} to {opacity:1; transform:translateX(0);} }
@keyframes slideInUp { from {opacity:0; transform:translateY(20px) skewX(-1deg);} to {opacity:1; transform:translateY(0) skewX(0);} }
@keyframes slideInRight { from {opacity:0; transform:translateX(30px);} to {opacity:1; transform:translateX(0);} }

/* ---- 响应式 ---- */
@media (max-width: 1100px) {
    .order-pay-main-content { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
    .order-pay-p5r-payment { padding: 20px 16px 60px; }
    .order-pay-header-cn { font-size: 26px; }
    .order-pay-header-tag { display: none; }
    .order-pay-goods-item { flex-wrap: wrap; gap: 12px; }
    .order-pay-item-img-wrap { width: 70px; height: 70px; }
    .order-pay-pay-methods { grid-template-columns: 1fr; }
}
</style>
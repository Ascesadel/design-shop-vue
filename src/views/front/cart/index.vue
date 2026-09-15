<template>
    <div class="front-cart-container">
    <!-- 背景网点 -->
    <div class="bg-halftone"></div>

    <!-- 头部 -->
    <header class="front-cart-header">
      <h1 class="glitch-text" data-text="PHANTOM CART">PHANTOM CART</h1>
    </header>

    <header class="front-cart-header">
      <h1 class="glitch-text"  @click="handleDrawerValue">收货地址</h1>
    </header>

    <main class="front-cart-layout">
      <!-- 商品列表 -->
      <section class="product-list">
        <div v-for="item in products" :key="item.id" class="front-cart-card">
          <div class="card-inner">
            <img :src="item.image" class="card-img" />
            <div class="card-info">
              <h3>{{ item.name }}</h3>
              <p class="price">¥ {{ item.price }}</p>
              <button 
                class="p5r-btn" 
                @click="addToCart(item)"
                :class="{ 'taken': isInCart(item.id) }"
              >
                {{ isInCart(item.id) ? 'SECURED' : 'STEAL' }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 结算侧边栏 -->
      <aside class="summary-panel">
        <h2>TOTAL</h2>
        <div class="total-price">¥ {{ totalPrice }}</div>
        <ul class="cart-items">
          <li v-for="c in cart" :key="c.id" class="cart-item">
            <span>{{ c.name }} x{{ c.quantity }}</span>
            <button @click="removeFromCart(c.id)" class="remove-btn">×</button>
          </li>
        </ul>
        <button class="front-cart-btn checkout-btn" @click="checkout">
          EXECUTE HEIST
        </button>
      </aside>
    </main>
  </div>

  <AddressDrawer v-model="addressDrawerVisible" :addressDrawerVisible="addressDrawerVisible" />

</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import store from '@/store';
import AddressDrawer from './component/addressDrawer.vue';


/**
 * 商品详情信息 打开 drawer
 */
const addressDrawerVisible = ref(false)

const handleDrawerValue = () => {
    console.log("123")
  addressDrawerVisible.value = true
}


// 模拟数据
const products = ref([
  { id: 1, name: 'Phantom Mask', price: 1200, image: 'https://picsum.photos/100?random=1' },
  { id: 2, name: 'Red Gloves', price: 850, image: 'https://picsum.photos/100?random=2' },
  { id: 3, name: 'Thief Outfit', price: 3500, image: 'https://picsum.photos/100?random=3' },
]);

const cart = ref([]);

// 计算属性
const isInCart = (id) => cart.value.some(i => i.id === id);

const totalPrice = computed(() => {
  return cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0);
});

// 方法
const addToCart = (product) => {
  const existing = cart.value.find(i => i.id === product.id);
  if (existing) {
    existing.quantity++;
  } else {
    cart.value.push({ ...product, quantity: 1 });
  }
};

const removeFromCart = (id) => {
  const index = cart.value.findIndex(i => i.id === id);
  if (index > -1) cart.value.splice(index, 1);
};

const checkout = () => {
  alert('Mission Complete!');
  cart.value = [];
};


const loginCheck = () =>{
    let token = store.getters.GET_TOKEN;
    if(!token){
        console.log("当前未登录")
    }else{
        console.log("已经登录")
    }
}

onMounted(() => {
    loginCheck();
});


</script>

<style scoped>
/* P5R 变量 */
:root {
  --p5-red: #ff0033;
  --p5-black: #0a0a0a;
  --p5-white: #f0f0f0;
}

.front-cart-container {
  min-height: 100vh;
  background: var(--p5-black);
  color: var(--p5-white);
  font-family: 'Impact', sans-serif;
  position: relative;
  overflow: hidden;
}

.bg-halftone {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(#333 1px, transparent 1px);
  background-size: 10px 10px;
  opacity: 0.2;
  z-index: 0;
}

.front-cart-header {
  padding: 2rem;
  border-bottom: 4px solid var(--p5-red);
  background: linear-gradient(90deg, #000 70%, var(--p5-red) 70%);
  position: relative;
  z-index: 1;
}

.glitch-text {
  font-size: 3rem;
  text-align: center;
  margin: 0;
  transform: skewX(-15deg);
  text-shadow: 3px 3px 0 var(--p5-red);
}

.front-cart-layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

/* 商品卡片 */
.front-cart-card {
  background: #000;
  border: 2px solid #fff;
  transform: skewX(-15deg);
  margin-bottom: 1.5rem;
  transition: 0.3s;
  overflow: hidden;
}

.front-cart-card:hover {
  border-color: var(--p5-red);
  box-shadow: -5px 5px 0 var(--p5-red);
}

.card-inner {
  display: flex;
  padding: 1rem;
  transform: skewX(15deg); /* 内容反向倾斜 */
  gap: 1rem;
  align-items: center;
}

.card-img {
  width: 80px;
  height: 80px;
  border: 1px solid #fff;
  filter: grayscale(100%);
}

.front-cart-card:hover .card-img {
  filter: grayscale(0%);
}

.card-info h3 {
  margin: 0;
  font-size: 1.5rem;
}

.price {
  color: var(--p5-red);
  font-weight: bold;
}

/* 按钮样式 */
.p5r-btn {
  background: #000;
  color: #fff;
  border: 2px solid #fff;
  padding: 0.5rem 1.5rem;
  font-family: inherit;
  font-weight: bold;
  cursor: pointer;
  transform: skewX(-10deg);
  transition: 0.2s;
}

.p5r-btn:hover:not(.taken) {
  background: var(--p5-red);
  border-color: var(--p5-red);
  color: #000;
}

.p5r-btn.taken {
  border-color: #555;
  color: #555;
  cursor: default;
}

/* 侧边栏 */
.summary-panel {
  background: #fff;
  color: #000;
  padding: 2rem;
  transform: skewX(-15deg);
  border: 4px solid var(--p5-red);
  height: fit-content;
}

.summary-panel h2 {
  transform: skewX(15deg);
  border-bottom: 3px solid #000;
}

.total-price {
  font-size: 2.5rem;
  color: var(--p5-red);
  text-align: right;
  transform: skewX(15deg);
  margin: 1rem 0;
}

.cart-items {
  list-style: none;
  padding: 0;
  transform: skewX(15deg);
  max-height: 300px;
  overflow-y: auto;
}

.cart-item {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px dashed #000;
  padding: 0.5rem 0;
}

.checkout-btn {
  width: 100%;
  background: var(--p5-red);
  color: #000;
  border-color: #000;
  margin-top: 1rem;
  transform: skewX(15deg);
}
</style>
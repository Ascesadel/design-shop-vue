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

<template>
  <div class="p5-page p5-cart">
    <section class="p5-cart__hero">
      <span class="p5-eyebrow">Phantom Cart</span>
      <div class="p5-cart__hero-row">
        <h1 class="p5-title p5-title--fit">
          <span class="p5-title__en">Steal Your Cart</span>
          <span class="p5-title__cn">怪盗购物车</span>
        </h1>
      </div>
      <p class="p5-cart__hero-desc">
        把心仪之物收入囊中，结账前请确认你的战利品清单。
      </p>
    </section>

    <main class="p5-cart__layout">
      <!-- 商品列表 -->
      <section class="p5-cart__list">
        <div v-for="item in products" :key="item.id" class="p5-cart-card">
          <div class="p5-cart-card__media">
            <img :src="item.image" class="p5-cart-card__img" />
            <span class="p5-cart-card__no">ITEM</span>
          </div>
          <div class="p5-cart-card__info">
            <h3 class="p5-cart-card__name">{{ item.name }}</h3>
            <p class="p5-cart-card__price">¥ {{ item.price }}</p>
          </div>
          <button
            type="button"
            class="p5-btn p5-btn--sm p5-cart-card__steal"
            @click="addToCart(item)"
            :class="{ 'is-secured': isInCart(item.id) }"
          >
            {{ isInCart(item.id) ? 'SECURED' : 'STEAL' }}
          </button>
        </div>
      </section>

      <!-- 结算侧边栏 -->
      <aside class="p5-cart__summary">
        <div class="p5-cart__summary-head">
          <span>TOTAL</span>
          <em>已选清单</em>
        </div>
        <div class="p5-cart__total"><span>¥</span>{{ totalPrice }}</div>
        <ul class="p5-cart__items">
          <li v-for="c in cart" :key="c.id" class="p5-cart__item">
            <span class="p5-cart__item-name">{{ c.name }}</span>
            <span class="p5-cart__item-qty">×{{ c.quantity }}</span>
            <button type="button" @click="removeFromCart(c.id)" class="p5-cart__remove">×</button>
          </li>
        </ul>
        <div v-if="cart.length === 0" class="p5-cart__empty">暂无战利品 / EMPTY</div>
        <div class="p5-cart__actions">
          <button type="button" class="p5-btn p5-cart__checkout" @click="checkout">
            EXECUTE HEIST · 结算
          </button>
          <button
            type="button"
            class="p5-btn p5-btn--ghost p5-cart__address"
            @click="handleDrawerValue"
          >
            收货地址
          </button>
        </div>
      </aside>
    </main>
  </div>

  <AddressDrawer v-model="addressDrawerVisible" :addressDrawerVisible="addressDrawerVisible" />

</template>

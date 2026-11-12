<template>
  <footer class="p5-footer">
    <div class="p5-footer__stripe"></div>

    <div class="p5-footer__inner">
      <div class="p5-footer__brand">
        <span class="p5-footer__title">PHANTOM SHOP</span>
        <p class="p5-footer__desc">
          欢迎来到心之怪盗团的线上杂货铺，这里收罗了来自东京街头的杂货、甜点与怪盗装备。
          每一件商品都经过严格挑选，只为让你的日常多一点叛逆的余味。
        </p>
        <div class="p5-footer__tags">
          <span class="p5-tag p5-tag--on-dark">P5R</span>
          <span class="p5-tag p5-tag--red p5-tag--red-on-dark">TAKE YOUR TIME</span>
          <span class="p5-tag p5-tag--ghost p5-tag--ghost-on-dark">PHANTOM</span>
        </div>
      </div>

      <div class="p5-footer__cols">
        <div class="p5-footer__col">
          <div class="p5-footer__col-title">商品</div>
          <span class="p5-footer__link">Prices drop</span>
          <span class="p5-footer__link">New products</span>
          <span class="p5-footer__link">Best sales</span>
        </div>
        <div class="p5-footer__col">
          <div class="p5-footer__col-title">关于我们</div>
          <span class="p5-footer__link">Delivery</span>
          <span class="p5-footer__link">Legal Notice</span>
          <span class="p5-footer__link">About us</span>
        </div>
        <div class="p5-footer__col">
          <div class="p5-footer__col-title">账户</div>
          <span class="p5-footer__link" @click="go('/front/user')">个人中心</span>
          <span class="p5-footer__link" @click="go('/front/order')">我的订单</span>
          <span class="p5-footer__link" @click="go('/front/cart')">购物车</span>
        </div>
      </div>
    </div>

    <div class="p5-footer__bottom">
      <p class="p5-footer__copyright">Copyright &copy; 2026.Company name All rights reserved.</p>
    </div>
  </footer>
</template>
<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const go = (path) => {
  router.push(path);
};
</script>

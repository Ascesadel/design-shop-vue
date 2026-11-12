<template>
  <div class="p5-page p5-result" :class="isSuccess ? 'p5-result--ok' : 'p5-result--fail'">
    <div class="p5-result__deco" aria-hidden="true">
      <span class="p5-result__deco-slash p5-result__deco-slash--red"></span>
      <span class="p5-result__deco-slash p5-result__deco-slash--ink"></span>
      <span class="p5-result__deco-dots"></span>
    </div>

    <section class="p5-result__hero">
      <span class="p5-eyebrow">Payment Result</span>
      <div class="p5-result__stamp">
        {{ isSuccess ? 'PAYMENT COMPLETE' : 'PAYMENT FAILED' }}
      </div>
      <h1 class="p5-title">
        <span class="p5-title__en">{{ isSuccess ? 'Take Your Heart' : 'Not So Fast' }}</span>
        <span class="p5-title__cn">{{ isSuccess ? '支付成功' : '支付失败' }}</span>
      </h1>
      <p class="p5-result__desc">
        {{ isSuccess
          ? '心已经收下了。订单已进入处理队列，可在订单页查看后续状态。'
          : '这次交易没有完成，回到支付页重新尝试，或稍后再来。' }}
      </p>
    </section>

    <section class="p5-result__panel">
      <div class="p5-result__panel-head">
        <span class="p5-result__panel-title">TRANSACTION · 交易信息</span>
        <span class="p5-result__panel-badge">{{ isSuccess ? 'SUCCESS' : 'FAILED' }}</span>
      </div>

      <dl class="p5-result__rows">
        <div class="p5-result__row">
          <dt>订单号</dt>
          <dd class="p5-result__sn">#{{ payInfo.orderSn }}</dd>
        </div>
        <div class="p5-result__row">
          <dt>支付金额</dt>
          <dd class="p5-result__amount">¥ {{ payInfo.amount }}</dd>
        </div>
        <div class="p5-result__row">
          <dt>支付方式</dt>
          <dd>{{ payInfo.payMethod }}</dd>
        </div>
        <div class="p5-result__row">
          <dt>交易时间</dt>
          <dd>{{ payInfo.payTime }}</dd>
        </div>
      </dl>

      <p class="p5-result__note">
        本页数据来自 mock 支付流程；接入真实支付接口后将以支付网关回调为准。
      </p>
    </section>

    <section class="p5-result__actions">
      <button v-if="isSuccess" type="button" class="p5-btn p5-result__btn" @click="go('/front/order')">
        VIEW ORDERS · 查看订单
      </button>
      <button v-else type="button" class="p5-btn p5-result__btn" @click="retryPay">
        RETRY · 重新支付
      </button>
      <button type="button" class="p5-btn p5-btn--ghost p5-result__btn" @click="go('/front/index')">
        CONTINUE · 继续购物
      </button>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mockPayResult } from '@/mock/payResult';

const route = useRoute();
const router = useRouter();

const isSuccess = computed(() => route.query.status !== 'failed');

/** 优先使用支付页带来的参数，缺失时回退到 mock 数据 */
const payInfo = computed(() => ({
  orderSn: route.query.orderSn || mockPayResult.orderSn,
  amount: route.query.amount || mockPayResult.amount,
  payMethod: route.query.payMethod || mockPayResult.payMethod,
  payTime: route.query.payTime || mockPayResult.payTime
}));

const go = (path) => {
  router.push(path);
};

const retryPay = () => {
  router.push({
    path: '/front/order/pay',
    query: route.query.orderSn ? { orderSn: route.query.orderSn } : {}
  });
};
</script>

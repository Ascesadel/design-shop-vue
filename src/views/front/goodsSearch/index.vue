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
              {{ goodsId }}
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
import { ref, watch, onMounted, computed } from 'vue';
import store from '@/store';
import { useRoute } from "vue-router";
import { ElMessage } from 'element-plus';
import Icon from '@/components/Icon.vue';
import goodsError from '@/components/errorGood.vue';

const route = useRoute()

/** 商品id */
const goodsId = ref(null)

const goodsInfo = ref({
  id:'',
  goodName:'',
  shopsId:'',
  goodsSn:'',
  imgUrl:'',
  goodsNumber:'',
  keywords:'',
  listPicUrl:'',
  goodsDesc:'',
  sales:'',
  skuBuildVo:''
})

/** 根据 url 获取商品id */
const initGoodsInfo = async () => {
  goodsId.value = computed(() => route.query.id)
  console.log("id:"+goodsId.value)
  // 获取商品信息
  try{
    goodsInfoLoading.value = true;
    const res = await requestUtil.get("front/mall/goods/build/info/"+ goodsId.value);
    let data = res.data;
    if (data.code == 200) {
        goodsInfoVo.value = res.data.data.vo;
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

/** 商品信息 映射 */
const goodsInfoVo = ref({})

onMounted(() => {
    initGoodsInfo();
});

</script>
<style>
/* 定义 P5R 风格变量，方便统一调整 */
:root {
  --p5-red: #ff003c;       /* P5 标志性的鲜红色 */
  --p5-black: #1a1a1a;     /* 深色背景 */
  --p5-white: #ffffff;
  --p5-shadow: 4px 4px 0px #000; /* 硬阴影，非模糊阴影 */
  --p5-accent: #ffd700;    /* 偶尔使用的金色/黄色点缀 */
  --p5-skew: -10deg; 
}


.goods-info-container{
    margin: 0 auto;
}

</style>
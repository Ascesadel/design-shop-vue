<template>
    <div class="front-index-wrapper">

        <!-- front header Start 前端页面头部-->
        <div class="front-header-wrapper">
            <!-- front header banner 最顶端 字幕-->
            <div class="front-header-banner">
                专属福利限时领取，好货低价别错过
            </div>
            <!-- front header banner End -->
            <!-- front header input 头部搜索框-->
            <div class="front-header-input">
                <el-input v-model="headerInput" style="max-width: 1000px" placeholder="" class="front-header-input-with-select">
                    <template #prepend>
                        <el-select v-model="headerInputSelect" placeholder="Select" style="width: 115px">
                        <el-option label="商品" :value="'1'" />
                        <el-option label="店铺" :value="'2'" />
                        </el-select>
                    </template>
                    <template #suffix>
                        <el-button >搜索</el-button>
                    </template>
                </el-input>
            </div>
            <!-- front header input End -->


            <!-- front header container 头部box 左侧商品分类 中间轮播图 右侧大分类图标-->
            <div class="front-header-container">
                <!-- front header container-left 头部box 左侧商品分类-->
                <div class="front-header-container-left">
                    <div class="front-header-container-left-top">
                         
                        <div v-for="(item, idx) in categoryTreeList" :key="item.id" class="container-left-top-parent">
                            <div class="container-left-top-parent-name">
                                {{ item.categoryName }}
                            </div>
                            <div class="container-left-top-children">
                                <div v-for="(child, idx) in item.children" :key="child.id" class="container-left-top-children-name" @click="handlePlayAndRouterPush">
                                    {{ child.categoryName }}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
                <!-- front header container-left End -->
                <!-- front header container-center 头部box 中间轮播图-->
                <div class="front-header-container-center">
                    <el-carousel height="400px" motion-blur>
                        <el-carousel-item v-for="item in 4" :key="item">
                            <h3 class="small justify-center" text="2xl">{{ item }}</h3>
                        </el-carousel-item>
                    </el-carousel>
                </div>
                <!-- front header container-center End -->
                 <!-- front header container-right 头部box 右侧大分类图标-->
                <div class="front-header-container-right">
                    <div v-for="(item, idx) in categoryCoverList" :key="idx" class="front-header-container-right-card">
                        <el-image v-if="item"style="width: 100px; height: 100px;" :src="getServerUrl() + item" fit="cover" >
                            <template #error>
                                <div class="image-slot">
                                <img src="@/assets/logo.png" width="50" height="50" />
                                </div>
                            </template>
                        </el-image>
                    </div>
                </div>
                <!-- front header container-right End -->
            </div>
            <!-- front header container End -->
        </div>
        <!-- front header Wrapper End -->

        <!-- front body Start -->
        <div class="front-body-wrapper">
            <el-card style="width: 100%;border: none;" shadow="nerver" class="type-d-card">
                <div class="type-d-main">
                    <div class="type-d-item" v-for="o in 6" :key="o">
                    <div class="animate-card animate-card-3">
                        <div class="type-d-item-box">
                        <img src="@/assets/logo.png" class="type-d-item-img" />
                        </div>
                        <div class="type-d-item-title-sub">title{{o}}</div>
                    </div>
                    <div class="type-d-item-title">ditle{{o}}</div>
                    </div>
                </div>
            </el-card>



            <el-card style="width: 100%;border: none;" shadow="nerver" class="type-d-card">
                <div class="type-d-main">
                    <el-skeleton style="width: 225px;" v-for="item in goodsList" :key="item.id" :loading="goodsLoading" animated>
                        <template #template>
                            <el-skeleton-item variant="image" style="width: 240px; height: 240px" />
                        </template>
                        <template #default>
                            <div class="type-d-main-template" @click="getGoodsInfo(item.id)">
                                <div class="animate-card animate-card-3">
                                    <div class="type-d-item-box">
                                        <el-image v-if="item.imgUrl" class="type-d-item-img" :src="getServerUrl() + item.imgUrl" fit="cover" >
                                        <template #error>
                                            <div class="image-slot">
                                            <img src="@/assets/logo.png" width="125" height="125" />
                                            </div>
                                        </template>
                                        </el-image>
                                    </div>
                                    <div class="type-d-item-title-sub">{{ item.goodName }}</div>
                                </div>
                                <div class="type-d-item-title">
                                  <div v-if="item.underlinePrice" class="type-d-item-title-under">￥{{ item.underlinePrice }}</div>
                                  <div v-if="item.retailPrice" class="type-d-item-title-price">￥{{ item.retailPrice }}</div>
                                </div>
                            </div>
                        </template>
                    </el-skeleton>
                </div>
            </el-card>

            
        </div>
        <!-- front body Wrapper End -->
    </div>
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, watch, onMounted, computed } from 'vue';
import clickMusic from "@/assets/video/common_click.mp3";
import { ElMessage } from 'element-plus';
import store from '@/store';
import { useRouter } from "vue-router";
import Icon from '@/components/Icon.vue';

/**
 * 头部 输入框 绑定数据
 */
const headerInput = ref(null)

/**
 * 头部 输入框的选择
 */
const headerInputSelect = ref('1')

/**
 * 头部 分类树状菜单
 */
const categoryTreeList = ref()

const initCategoryTreeList = async () => {
  const res = await requestUtil.get("mall/category/get/tree/option/list");
  let data = res.data;
  if (data.code == 200) {
    categoryTreeList.value = data.data.list;
  } else {
    ElMessage.error(data.msg);
  }
}


/**
 * 头部 展示分类树状菜单图片
 */
const categoryCoverList = ref()

const initCategoryCoverList = async () => {
  const res = await requestUtil.get("mall/category/get/img/cover/list");
  let data = res.data;
  if (data.code == 200) {
    categoryCoverList.value = data.data.list;
  } else {
    ElMessage.error(data.msg);
  }
}



/** 路由 */
const router = useRouter()


/** 点击 播放音乐并跳转  */
const handlePlayAndRouterPush = () => {
  /** 点击 播放的音频文件 */
const commonClickMusic = new Audio(clickMusic)
  
  // play() 返回一个 Promise，建议处理潜在的错误（如自动播放策略拦截）
  commonClickMusic.play().then(() => {
    console.log('音频开始播放')
    
    // 2. 音频播放启动后，执行路由跳转
    // 注意：跳转发生后当前组件会被销毁，音频可能会中断。
    // 如果希望跳转后音乐继续播放，需要将音频逻辑提升到全局状态管理(Pinia/Vuex)或根组件中。
    // router.push('/target-page')
    
  }).catch(error => {
    console.error('音频播放失败:', error)
    // 即使播放失败，是否还要跳转？根据需求决定
    // router.push('/target-page')
  })
}


/**
 * 获取部分商品信息
 */

/** 商品 列表 */
const goodsList = ref([])
const total = ref(0)
const queryForm = ref({
  goodName: '',
  isDelete: '0',
  parentCategoryId: '',
  categoryId: '',
  isOnSale:'',
  auditStatus: '',
  pageNum: 1,
  pageSize: 18
})

/** 商品加载 */
const goodsLoading = ref(true)

const initGoodsList = async () => {
  try{
    goodsLoading.value = true;
    const res = await requestUtil.post("front/mall/goods/list",queryForm.value);
    let data = res.data;
    if (data.code == 200) {
        goodsList.value = res.data.data.list.records;
        total.value = res.data.data.list.total;
    } else {
        ElMessage.error(data.msg);
    }
  }catch(e){
    console.log(e)
    ElMessage.error("获取商品信息异常");
  }finally{
    goodsLoading.value = false;
  }

}


const getGoodsInfo = async (goodsId) => {
  router.push({
    path:'/front/goods/info',
    query:{
      id: goodsId
    }
  })
}


onMounted(() => {
    initGoodsList();
    initCategoryTreeList();
    initCategoryCoverList();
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


.front-index-wrapper{
    margin: 0 auto;
    background-color: #FFFFFF;
}

/* 头部 总 */
.front-header-wrapper{
    display: flex;
    flex-direction: column;
    background-color: aliceblue;
    gap: 1rem;
    padding: 1rem 0px;
}

/* 头部 最上方 字幕 */
.front-header-banner{
    font-size: 24px;
    font-weight: 600;
    line-height: 1.6;
    color: #333333;
    text-align: center;
    letter-spacing: 0.5px;
}

/* 头部 中间 输入框 */
.front-header-input{
    margin: 0 auto;
    width: 80%;
    display: flex;
    justify-content: center;
}

.front-header-input-with-select{
    --el-input-border-color: #626aef;
    --el-input-hover-border-color: #f0f7f793;
    --el-input-focus-border-color: #fff;
}

.front-header-input-with-select .el-input-group__prepend {
  background-color: #FFFFFF;
  box-sizing: border-box;
  border-color: transparent;
  --el-input-border-color: transparent;
}

.front-header-input-with-select .el-input__wrapper .is-focus {
  box-shadow: 0 0 0 1px #626aef;
}

.front-header-input-with-select .el-input-group__suffix {
  background-color: #626aef;
  box-sizing: border-box;
}

/* 头部 下方 分类 */
.front-header-container{
    margin: 0 auto;
    width: 80%;
    display: flex;
    height: 400px;
    gap: 1rem;
}

.front-header-container-left{
    flex: 1;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
}

.front-header-container-left-top{
    color: #1f1f1f;
    font-size: 16px;
    font-weight: 600;
    line-height: 32px;
    vertical-align: middle;
    display: flex;
    flex-wrap: wrap;
    max-height: 400px;
    height: auto;
}

.container-left-top-parent{
    position: relative;
    padding: 10px 15px;
    cursor: pointer;
    background-color: var(--p5-black);
    color: var(--p5-white);
    border: 2px solid var(--p5-white);
    margin-bottom: 5px;
    transform: skewX(-10deg); /* 整体轻微倾斜，营造动感 */
    transition: all 0.2s ease-out;
}

.container-left-top-parent-name {
  font-weight: 900; /* 极粗字体 */
  font-style: italic; /* 斜体增强速度感 */
  text-transform: uppercase; /* 大写增强冲击力 */
  padding: 10px 20px;
  letter-spacing: 1px;
  text-shadow: 2px 2px 0px #000;
}

.container-left-top-parent:hover {
  background-color: var(--p5-red);
  border-color: var(--p5-black);
  transform: skewX(-10deg) scale(1.05); /* 悬浮时略微放大 */
  z-index: 1001;
}

/* 子类下拉框：默认隐藏 */
.container-left-top-children {
  display: block; /* 注意：为了动画效果，通常建议用 opacity/visibility 控制，但这里为了兼容原逻辑先保留结构，下面用 opacity 做动画 */
  
  /* 初始状态：隐藏且不可见 */
  opacity: 0;
  visibility: hidden;
  pointer-events: none; /* 隐藏时禁止点击 */
  
  /* 定位：出现在右侧，稍微错开一点位置 */
  position: absolute;
  top: 0;
  left: 100%;
  margin-left: 10px; /* 与父元素保持间距 */
  
  /* P5R 风格外观 */
  min-width: 180px;
  background-color: var(--p5-black);
  border: 3px solid var(--p5-white);
  box-shadow: 6px 6px 0px var(--p5-red); /* 硬阴影，红色偏移 */
  
  /* 关键：反向倾斜，抵消父元素的倾斜，使文字易读，或者保持倾斜增强风格 */
  transform: skewX(10deg) translateX(-20px); 
  
  /* 动画过渡 */
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); /* 贝塞尔曲线带来弹跳感 */
  z-index: 1000;
  padding: 5px;
}

.container-left-top-parent:hover .container-left-top-children {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: skewX(10deg) translateX(0);
}

/* 子类项样式 */
.container-left-top-children-name {
  padding: 12px 15px;
  color: var(--p5-white);
  font-weight: bold;
  font-style: italic;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.3); /* 虚线分割 */
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: background-color 0.2s;
}

.container-left-top-children-name:last-child {
  border-bottom: none;
}

/* 子类项悬浮效果：高亮条风格 */
.container-left-top-children-name:hover {
  background-color: var(--p5-white);
  color: var(--p5-black);
}


.front-header-container-center{
    flex: 3;
    border-radius: 12px;
}

/** 头部 右侧 */
.front-header-container-right{
    flex: 1;
    border-radius: 12px;
}

/** 头部 右侧 card */
.front-header-container-right-card{
    /* 关键：使用复杂的 border-radius 让边角圆润，更像液体会附着的形状 */
    border-radius: 20px; 
    /* 定位上下文，防止阴影溢出被截断（可选） */
    position: relative;
    /* 核心：利用 box-shadow 模拟水滴质感 */
    box-shadow: 
        inset 5px 5px 10px rgba(255, 255, 255, 0.1),
        inset -5px -5px 10px rgba(0, 0, 0, 0.5),
        0 0 10px rgba(255, 255, 255, 0.6),
        0 0 20px rgba(255, 255, 255, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.type-d-main{
  height: 100%;
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: flex-start;
  --el-card-border-radius: 0;
}

.type-d-main-template{
  height: 100%;
  display: flex;
  gap: 1rem;
  flex-direction: column;
  --el-card-border-radius: 0;
}

.type-d-item {
  width: 225px;
  height: 160px;
  display: flex;
  flex-direction: column;
}

.type-d-item-box {
  flex: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}


.type-d-item-img {
  flex: 1;
  height: 100%;
  width: 100%;
  max-height: 125px;
  max-width: 215px;
}

.animate-card {
  height: 100%;
  width: 100%;
  position: relative;
  overflow: hidden;
}

.animate-card-3 .type-d-item-box {
  width: 100%;
  height: 100%;
  transition: 0.5s;
}

.animate-card-3 .type-d-item-box > img {
  width: 100%;
  height: 100%;
}

.animate-card-3 .type-d-item-title-sub {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  /* backdrop-filter: blur(1px) brightness(72%);
  background-color: rgba(80, 77, 77, 0.885);
  color: #a4ebf1;
  opacity: 0.9;
  transition: 0.5s; */

  /* P5R 风格背景：深黑底色 + 红色边框或网点 */
  background-color: var(--p5-black);
  /* 可选：添加半色调网点背景增加波普感 */
  background-image: radial-gradient(var(--p5-red) 15%, transparent 16%),
                    radial-gradient(var(--p5-red) 15%, transparent 16%);
  background-size: 8px 8px;
  background-position: 0 0, 4px 4px;
  
  /* 文字样式：极粗、大写、硬阴影 */
  color: var(--p5-white);
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 2px;
  text-shadow: 2px 2px 0px var(--p5-red); /* 硬边阴影 */
  
  /* 关键：去除柔和模糊，使用锐利边缘 */
  backdrop-filter: none; 
  opacity: 1; /* P5R 风格通常不透明，或者使用高对比度遮罩 */
  
  /* 边框装饰：粗犷的白色或红色边框 */
  border: 4px solid var(--p5-white);
  box-sizing: border-box;
  
  /* 初始变换：向右下偏移并旋转，营造动感 */
  transform: translateY(0) rotate(5deg) scale(0.9);
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); /* 弹性缓动 */
  
  /* 使用 clip-path 制作斜切角（可选，更像 P5 的对话框） */
  clip-path: polygon(0 0, 100% 0, 95% 100%, 5% 100%);
}

.animate-card-3:hover .type-d-item-box {
  /* transform: scale(1.2); */

  transform: scale(1.05); /* 稍微缩小放大倍数，避免过度遮挡 */
  border: 4px solid var(--p5-red); /* 悬停时边框变红 */
  z-index: 1;
}

.animate-card-3:hover .type-d-item-title-sub {
  /* top: 0; */
  /* 最终状态：回正并放大，充满整个区域 */
  transform: translateY(-100%) rotate(0deg) scale(1);
  
  /* 背景变为实心红，增强视觉冲击 */
  background-color: var(--p5-red);
  background-image: none; /* 移除网点，保持纯色冲击力 */
  border-color: var(--p5-black); /* 边框变黑 */
}

.type-d-item-title {
  flex: 3;
  display: flex;
  align-items: center;
  justify-content: center;

  background-color: rgba(228, 231, 230, 0.762);
  padding: 5px;
  word-wrap: break-word;
  word-break: break-all;
}

.type-d-item-title-under{
    color: #999; /* 灰色表示非主要信息 */
    font-size: 20px;
    text-decoration: line-through; /* 添加删除线 */
    text-decoration-color: #999; /* 设置删除线颜色 */
    margin-right: 8px; /* 与现价保持间距 */
}

.type-d-item-title-price{
    color: #ff4d4f; /* 红色强调价格 */
    font-size: 20px;
    font-weight: bold;
}


</style>
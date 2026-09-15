<template>
  <div class="p5r-not-found-container">

    <!-- 主内容卡片 -->
    <div class="main-card">
      <!-- 顶部警告条 -->
      <div class="warning-bar">
        <span class="warning-text">WARNING: 商品信息无法获取</span>
      </div>


      <div class="card-content">
        <!-- 左侧：视觉图标区 -->
        <div class="visual-section">
          <div class="icon-box">
            <!-- <i class="fas fa-question-circle question-icon"></i> -->
            <div class="stamp-overlay">
              <span class="stamp-text">REMOVED</span>
            </div>
          </div>
        </div>

        <!-- 右侧：信息文本区 -->
        <div class="info-section">
          <h1 class="glitch-title" data-text="GOODS NOT FOUND">GOODS NOT FOUND</h1>
          <div class="title-underline"></div>
          
          <p class="description">
            该商品已经被删除或已经下架
          </p>

          <!-- 状态详情框 -->
          <div class="status-box">
            <h3 class="status-header">STATUS REPORT</h3>
            <ul class="status-list">
              <li>> ID: <span class="highlight">UNKNOWN</span></li>
              <li>> STOCK: <span class="highlight error">0 / 0</span></li>
              <li>> AVAILABILITY: <span class="highlight error">NULL</span></li>
            </ul>
          </div>

          <!-- 操作按钮 -->
          <div class="action-buttons">
            <button @click="goBack" class="p5-btn primary">
              <!-- <i class="fas fa-arrow-left"></i> -->
              <span>返回上一步</span>
            </button>
            <button @click="goHome" class="p5-btn secondary">
              <span>返回商城首页</span>
            </button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>
<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goBack = () => {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

const goHome = () => {
  router.push('/')
}
</script>
<style scoped>
/* 变量定义 */
:root {
  --p5-red: #ff003c;
  --p5-black: #1a1a1a;
  --p5-white: #f0f0f0;
  --p5-gray: #333333;
}

/* 容器基础样式 */
.p5r-not-found-container {
  position: relative;
  width: 100%;
  min-height: 100vh;
  color: #f0f0f0;
  font-family: 'Roboto Condensed', sans-serif;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 12px 0 rgba(0, 0, 0, 0.3);
}

/* 警告条 */
.warning-bar {
  position: absolute;
  top: -5%;
  left: 50%;
  transform: translateX(-50%) skewX(-10deg);
  background: #ff003c;
  color: #1a1a1a;
  padding: 0.5rem 3rem;
  clip-path: polygon(0 0, 100% 0, 95% 100%, 5% 100%);
  box-shadow: 0 4px 15px rgba(255, 0, 60, 0.4);
  animation: slideIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  z-index: 10;
}

.warning-text {
  font-family: 'Anton', sans-serif;
  font-size: 1.5rem;
  letter-spacing: 2px;
  font-weight: bold;
  display: block;
  transform: skewX(10deg); /* 抵消父元素倾斜 */
}

@keyframes slideIn {
  from { transform: translateX(-50%) translateX(100vw) skewX(-10deg); opacity: 0; }
  to { transform: translateX(-50%) translateX(0) skewX(-10deg); opacity: 1; }
}

/* 主卡片 */
.main-card {
  position: relative;
  z-index: 5;
  background: #1a1a1a;
  border: 4px solid #f0f0f0;
  padding: 3rem;
  max-width: 900px;
  width: 90%;
  transform: skewX(-5deg);
  transition: all 0.3s ease;
}

.main-card:hover {
  transform: skewX(-5deg) translate(-5px, -5px);
}

.card-content {
  transform: skewX(5deg); /* 抵消倾斜 */
  display: flex;
  flex-wrap: wrap;
  gap: 3rem;
  align-items: center;
}

/* 左侧视觉区 */
.visual-section {
  flex: 1;
  min-width: 250px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.icon-box {
  width: 200px;
  height: 200px;
  background: #2a2a2a;
  border: 4px solid #f0f0f0;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
}

.question-icon {
  font-size: 6rem;
  color: #ff003c;
  filter: drop-shadow(0 0 10px rgba(255, 0, 60, 0.8));
}

.stamp-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  backdrop-filter: blur(2px);
}

.stamp-text {
  font-family: 'Anton', sans-serif;
  font-size: 2rem;
  color: #fff;
  border: 3px solid #ff003c;
  padding: 0.5rem 1rem;
  transform: rotate(-15deg);
  background: #000;
}

.deco-star {
  position: absolute;
  color: #ff003c;
  font-size: 2rem;
  animation: spin 4s linear infinite;
}

.star-1 { top: -20px; right: -20px; }
.star-2 { bottom: -20px; left: -20px; animation-direction: reverse; font-size: 1.5rem; }

@keyframes spin {
  100% { transform: rotate(360deg); }
}

/* 右侧信息区 */
.info-section {
  flex: 1.5;
  min-width: 300px;
  text-align: left;
}

.glitch-title {
  font-family: 'Anton', sans-serif;
  font-size: 3.5rem;
  color: #fff;
  margin: 0;
  position: relative;
  line-height: 1;
}

/* 故障效果 */
.glitch-title::before,
.glitch-title::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #1a1a1a;
}

.glitch-title::before {
  left: 2px;
  text-shadow: -2px 0 #00ffff;
  clip: rect(44px, 450px, 56px, 0);
  animation: glitch-anim 5s infinite linear alternate-reverse;
}

.glitch-title::after {
  left: -2px;
  text-shadow: -2px 0 #ff00ff;
  clip: rect(44px, 450px, 56px, 0);
  animation: glitch-anim2 5s infinite linear alternate-reverse;
}

@keyframes glitch-anim {
  0% { clip: rect(31px, 9999px, 94px, 0); }
  20% { clip: rect(6px, 9999px, 14px, 0); }
  40% { clip: rect(89px, 9999px, 44px, 0); }
  60% { clip: rect(12px, 9999px, 56px, 0); }
  80% { clip: rect(67px, 9999px, 23px, 0); }
  100% { clip: rect(3px, 9999px, 88px, 0); }
}

@keyframes glitch-anim2 {
  0% { clip: rect(65px, 9999px, 99px, 0); }
  20% { clip: rect(12px, 9999px, 33px, 0); }
  40% { clip: rect(8px, 9999px, 76px, 0); }
  60% { clip: rect(54px, 9999px, 12px, 0); }
  80% { clip: rect(23px, 9999px, 67px, 0); }
  100% { clip: rect(89px, 9999px, 4px, 0); }
}

.title-underline {
  height: 4px;
  width: 80px;
  background: #ff003c;
  margin: 1rem 0;
}

.description {
  font-size: 1.2rem;
  color: #ccc;
  font-style: italic;
  margin-bottom: 2rem;
  line-height: 1.6;
}

/* 状态框 */
.status-box {
  background: #222;
  border-left: 4px solid #ff003c;
  padding: 1rem;
  margin-bottom: 2rem;
  transform: skewX(-5deg);
}

.status-header {
  font-family: 'Anton', sans-serif;
  color: #ff003c;
  margin: 0 0 0.5rem 0;
  font-size: 1.2rem;
}

.status-list {
  list-style: none;
  padding: 0;
  margin: 0;
  font-family: monospace;
  font-size: 0.9rem;
  color: #888;
}

.status-list li {
  margin: 0.2rem 0;
}

.highlight {
  color: #fff;
  font-weight: bold;
}

.highlight.error {
  color: #ff003c;
}

/* 按钮组 */
.action-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.p5-btn {
  background: #1a1a1a;
  color: #fff;
  border: 2px solid #fff;
  padding: 0.8rem 2rem;
  font-family: 'Anton', sans-serif;
  font-size: 1.1rem;
  letter-spacing: 1px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.3s;
  clip-path: polygon(10% 0, 100% 0, 100% 70%, 90% 100%, 0 100%, 0 30%);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.p5-btn.primary:hover {
  background: #ff003c;
  color: #000;
  border-color: #000;
  transform: scale(1.05);
}

.p5-btn.secondary {
  background: transparent;
  border-color: rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 0.7);
}

.p5-btn.secondary:hover {
  border-color: #fff;
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

/* 底部装饰 */
.footer-deco {
  position: absolute;
  bottom: 2rem;
  width: 90%;
  max-width: 900px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  opacity: 0.6;
  z-index: 5;
}

.system-info {
  font-family: monospace;
  font-size: 0.8rem;
  color: #666;
}

.icons {
  display: flex;
  gap: 1rem;
}

.icon-heart {
  width: 40px;
  height: 40px;
  border: 2px solid #ff003c;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #ff003c;
}

.icon-mask {
  width: 40px;
  height: 40px;
  background: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #000;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .card-content {
    flex-direction: column;
    text-align: center;
  }
  
  .info-section {
    text-align: center;
  }
  
  .title-underline {
    margin: 1rem auto;
  }
  
  .status-box {
    transform: skewX(0);
  }
  
  .action-buttons {
    justify-content: center;
  }
  
  .glitch-title {
    font-size: 2.5rem;
  }
}
</style>
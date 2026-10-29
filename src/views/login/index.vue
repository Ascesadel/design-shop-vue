<template>

  <div class="app-container">
    <!-- 左侧登录面板 -->
    <div class="left-panel" :class="{ 'hidden': isRightFullscreen, 'night-mode': isNightMode }">
      <button class="theme-toggle-btn" @click="toggleNightMode">
        {{ isNightMode ? '☀️ 切换白天' : '🌙 切换黑夜' }}
      </button>

      <div class="ripple-mask" :class="{ 'active': isNightMode }"></div>

      <div v-if="isNightMode" class="stars-container">
        <div v-for="star in 50" :key="star" class="star" :style="getStarStyle()"></div>
      </div>

      <!-- <div class="login-form">
        <h2 class="login-title">用户登录</h2>
        <div class="form-item">
          <label>用户名</label>
          <input type="text" placeholder="请输入用户名" />
        </div>
        <div class="form-item">
          <label>密码</label>
          <input type="password" placeholder="请输入密码" />
        </div>
        <button class="login-btn">登录</button>
      </div> -->


      <el-form ref="loginRef" :model="loginForm" :rules="loginRules" label-width="20px" class="login-form">
        <div class="login-title">
          <h1>平台管理登录</h1>
        </div>
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" type="text" size="large" tabindex="1" auto-complete="on" placeholder="账号" @keyup.enter="focusNextInput" ref="usernameInput">
            <template #prefix>
              <Icon :iconHref="'#icon-zhuce'" />
            </template>
          </el-input>
        </el-form-item>

        <el-form-item prop="password">
          <el-input v-model="loginForm.password" :type="passwordType" autocomplete="on" placeholder="密码" @keyup.enter="handleLogin" ref="passwordInput">
            <template #prefix>
              <Icon :iconHref="'#icon-tianchongxing-'" />
            </template>
          </el-input>
          <span class="show-pwd" @click="showPwd">
            <svg-icon :icon-class="passwordType == 'password' ? 'eye' : 'eye-open'" />
          </span>
        </el-form-item>

        <el-form-item class="loginBtn">
          <el-button type="primary" @click="handleLogin" :loading="loginLoading">登录</el-button>
          <el-button plain @click="resetForm" style="margin-left: 60px;">重置</el-button>
        </el-form-item>
      </el-form>

    </div>

    <!-- 右侧动画面板 -->
    <div class="right-panel" :class="{ 'fullscreen': isRightFullscreen }">
      <div class="rain-container" v-if="isRainShow">
        <div 
          v-for="drop in rainDrops" 
          :key="drop.id" 
          class="rain-drop" 
          :style="{
            ...drop.style,
            animationPlayState: isRainPlaying ? 'running' : 'paused'
          }"
        ></div>
        
        <div 
          v-for="splash in splashList" 
          :key="splash.id" 
          class="splash" 
          :style="{
            ...splash.style,
            animationPlayState: isRainPlaying ? 'running' : 'paused',
            width: `${splash.size}px`,
            height: `${splash.size / 2.5}px`,
            animationDuration: `${splash.duration}s`
          }"
        ></div>
      </div>
      
      <button class="toggle-btn" @click="toggleFullscreen">
        {{ isRightFullscreen ? '返回分屏模式' : '点击全屏展示' }}
      </button>

      <div class="rain-btn-group">
        <button class="rain-control-btn" @click="toggleRainPlay">
          {{ isRainPlaying ? '暂停下雨' : '继续下雨' }}
        </button>
        <button class="rain-control-btn close-btn" @click="closeRain">
          关闭效果
        </button>
      </div>
    </div>
  </div>

  <!-- <div class="login-container">
    <div class="login-form">
      <el-form ref="loginRef" :model="loginForm" :rules="loginRules" label-width="20px" class="login-page">
        <div class="login-title">
          <h1>平台管理登录</h1>
        </div>
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" type="text" size="large" tabindex="1" auto-complete="on" placeholder="账号" @keyup.enter="focusNextInput" ref="usernameInput">
            <template #prefix>
              <Icon :iconHref="'#icon-zhuce'" />
            </template>
          </el-input>
        </el-form-item>

        <el-form-item prop="password">
          <el-input v-model="loginForm.password" :type="passwordType" autocomplete="on" placeholder="密码" @keyup.enter="handleLogin" ref="passwordInput">
            <template #prefix>
              <Icon :iconHref="'#icon-tianchongxing-'" />
            </template>
          </el-input>
          <span class="show-pwd" @click="showPwd">
            <svg-icon :icon-class="passwordType == 'password' ? 'eye' : 'eye-open'" />
          </span>
        </el-form-item>

        <el-form-item class="loginBtn">
          <el-button type="primary" @click="handleLogin" :loading="loginLoading">登录</el-button>
          <el-button plain @click="resetForm" style="margin-left: 60px;">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div> -->
</template>
  
  <script setup>
import requestUtil from '@/util/request'
import store from '@/store'
import { onMounted, ref, provide, watch } from 'vue'
import { ElMessage } from 'element-plus'
import qs from "qs"
import { useRouter } from 'vue-router'
import Icon from '@/components/Icon.vue'

const loginRef = ref(null)

const router = useRouter();

const passwordType = ref('password')

const showPwd = () => {
  if (this.passwordType == 'password') {
    this.passwordType = 'text'
  } else {
    this.passwordType = 'password'
  }
}

const usernameInput = ref(null);
const passwordInput = ref(null);

const focusNextInput = () => {
  // 将焦点移动到密码输入框
  passwordInput.value.focus();  
};

const loginLoading = ref(false);

// 表单提交数据
const loginForm = ref({
  username: "",
  password: "",
})

// 设置表单验证
const loginRules = ref({
  username: [{ required: true, message: "请输入您的账号" }],
  password: [{ required: true, trigger: "blur", message: "请输入您的密码" }],
});

// 提交表单
const handleLogin = () => {
  loginRef.value.validate(async (vaild) => {
    if (vaild) {
      loginLoading.value = true;
      // let result = await requestUtil.post("login?" + qs.stringify(loginForm.value));
      let result = await requestUtil.get("demo/login");
      let data = result.data;
      if (data.code == 200) {
        ElMessage.success("登录成功");
        const token = data.data.authorization;
        // const menuList = data.data.menuList;
        const currentUser = data.data.currentUser;
        store.commit('SET_TOKEN', token);
        store.commit('SET_USERINFO', currentUser);
        // store.commit('SET_MENULIST', menuList);
        loginLoading.value = false;
        router.replace("/shop/register");
      } else {
        ElMessage.error(data.msg);
        loginLoading.value = false;
      }
      console.log("表单中数据为" + qs.stringify({ username: loginForm.value.username, password: loginForm.value.password }))
    }
  })
}

const resetForm = () => {
  ElMessage.success("表单重置成功!");
  loginRef.value.resetFields();
}

const isRightFullscreen = ref(false)
const isNightMode = ref(false)
const isRainShow = ref(false)
const isRainPlaying = ref(false)
const rainDrops = ref([])
const splashList = ref([])
let rainTimer = null
let splashId = 0

const toggleFullscreen = () => {
  isRightFullscreen.value = !isRightFullscreen.value
}

const toggleNightMode = () => {
  isNightMode.value = !isNightMode.value
}

const getStarStyle = () => {
  return {
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    animationDelay: `${Math.random() * 3}s`
  }
}

const createRainDrop = () => {
  const id = Date.now() + Math.random()
  const leftPos = Math.random() * 100
  const splashTriggerBottomPercent = Math.random() * 15
  const fallDuration = 0.6 + Math.random() * 0.4
  
  const drop = {
    id,
    style: {
      left: `${leftPos}%`,
      animationDuration: `${fallDuration}s`,
      opacity: 0.4 + Math.random() * 0.6,
      height: `${18 + Math.random() * 22}px`,
    },
    leftPos,
    fallDuration,
    triggerDelay: fallDuration * 1000 * (1 - splashTriggerBottomPercent / 100)
  }
  rainDrops.value.push(drop)
  
  if (rainDrops.value.length > 80) {
    rainDrops.value.shift()
  }

  setTimeout(() => {
    if (isRainPlaying.value && isRainShow.value) {
      const splashSize = 15 + (1 - fallDuration / 1) * 25
      const splashDuration = 0.5 - (1 - fallDuration / 1) * 0.25
      createSplash(leftPos, splashTriggerBottomPercent, splashSize, splashDuration)
      const index = rainDrops.value.findIndex(item => item.id === drop.id)
      if (index !== -1) rainDrops.value.splice(index, 1)
    }
  }, drop.triggerDelay)
}

const createSplash = (leftPos, bottomPercent, size, duration) => {
  const splash = {
    id: splashId++,
    style: {
      left: `${leftPos}%`,
      bottom: `${bottomPercent}vh`
    },
    size,
    duration
  }
  splashList.value.push(splash)
  setTimeout(() => {
    const index = splashList.value.findIndex(item => item.id === splash.id)
    if (index !== -1) splashList.value.splice(index, 1)
  }, duration * 1000)
}

const startRainGeneration = () => {
  if (rainTimer) clearInterval(rainTimer)
  rainTimer = setInterval(createRainDrop, 40)
}

const stopRainGeneration = () => {
  if (rainTimer) {
    clearInterval(rainTimer)
    rainTimer = null
  }
}

const toggleRainPlay = () => {
  if (!isRainShow.value) {
    isRainShow.value = true
    isRainPlaying.value = true
    startRainGeneration()
  } else {
    isRainPlaying.value = !isRainPlaying.value
    if (isRainPlaying.value && !rainTimer) {
      startRainGeneration()
    } 
    else if (!isRainPlaying.value) {
      stopRainGeneration()
    }
  }
}

const closeRain = () => {
  isRainPlaying.value = false
  isRainShow.value = false
  stopRainGeneration()
  rainDrops.value = []
  splashList.value = []
}

watch(isRainShow, (newVal) => {
  if (!newVal) {
    stopRainGeneration()
    rainDrops.value = []
    splashList.value = []
  }
})

</script>
    
  <style>

.app-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  overflow: hidden;
  position: relative;
}

.left-panel {
  width: 50%;
  height: 100%;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease;
  z-index: 1;
}

.left-panel.hidden {
  width: 0;
  opacity: 0;
  pointer-events: none;
}

.ripple-mask {
  position: absolute;
  top: 28px;
  right: 88px;
  width: 0;
  height: 0;
  border-radius: 50%;
  background-color: #0f172a;
  transform: translate(50%, -50%);
  transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1;
}

.ripple-mask.active {
  width: 200vmax;
  height: 200vmax;
}

.stars-container {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 2;
  opacity: 0;
  transition: opacity 0.3s ease 0.6s;
}

.left-panel.night-mode .stars-container {
  opacity: 1;
}

.star {
  position: absolute;
  width: 3px;
  height: 3px;
  background-color: white;
  border-radius: 50%;
  animation: twinkle 2s infinite ease-in-out;
}

@keyframes twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

.theme-toggle-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 8px 16px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  background-color: rgba(255,255,255,0.9);
  color: #333;
  transition: all 0.3s ease;
  z-index: 10;
}

.left-panel.night-mode .theme-toggle-btn {
  background-color: rgba(30, 41, 59, 0.9);
  color: white;
}

.login-form {
  width: 50rem;
  padding: 40px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.5s ease 0.3s;
  z-index: 5;
}

.left-panel.night-mode .login-form {
  background: #1e293b;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
}

.login-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
  transition: color 0.5s ease 0.3s;
}

.left-panel.night-mode .login-title {
  color: #f1f5f9;
}

.form-item {
  margin-bottom: 20px;
}

.form-item label {
  display: block;
  margin-bottom: 8px;
  color: #666;
  transition: color 0.5s ease 0.3s;
}

.left-panel.night-mode .form-item label {
  color: #cbd5e1;
}

.form-item input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  outline: none;
  transition: all 0.5s ease 0.3s;
}

.left-panel.night-mode .form-item input {
  background-color: #334155;
  border-color: #475569;
  color: white;
}

.login-btn {
  width: 100%;
  padding: 12px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.5s ease 0.3s;
}

.left-panel.night-mode .login-btn {
  background-color: #3b82f6;
}

.right-panel {
  position: absolute;
  right: 0;
  top: 0;
  width: 50%;
  height: 100%;
  background-color: #2c3e50;
  overflow: hidden;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 2;
}

.right-panel.fullscreen {
  width: 100%;
}

.rain-container {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  overflow: hidden;
  pointer-events: none;
}

.rain-drop {
  position: absolute;
  width: 2px;
  height: 20px;
  background-color: rgba(255, 255, 255, 0.6);
  top: -20px;
  animation: rainFall linear infinite;
}

@keyframes rainFall {
  0% { transform: translateY(0); }
  100% { transform: translateY(calc(85vh)); }
}

.splash {
  position: absolute;
  width: 20px;
  height: 8px;
  margin-left: -10px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-bottom: 2px solid transparent;
  animation: splashAnim ease-out forwards;
}

@keyframes splashAnim {
  0% {
    transform: scale(0);
    opacity: 1;
  }
  100% {
    transform: scale(2);
    opacity: 0;
  }
}

.toggle-btn {
  position: absolute;
  bottom: 40px;
  right: 40px;
  padding: 12px 24px;
  background-color: white;
  color: #2c3e50;
  border: none;
  border-radius: 24px;
  font-size: 16px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.5s ease;
  z-index: 10;
}

.right-panel.fullscreen .toggle-btn {
  top: 40px;
  left: 40px;
  bottom: auto;
  right: auto;
}

.rain-btn-group {
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  gap: 10px;
  z-index: 10;
}

.rain-control-btn {
  padding: 10px 16px;
  background-color: rgba(255,255,255,0.9);
  color: #2c3e50;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.rain-control-btn:hover {
  background-color: rgba(255,255,255,1);
}

.rain-control-btn.close-btn {
  background-color: rgba(239, 68, 68, 0.9);
  color: white;
}

.rain-control-btn.close-btn:hover {
  background-color: rgba(239, 68, 68, 1);
}

</style>
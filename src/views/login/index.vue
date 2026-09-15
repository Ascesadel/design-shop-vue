<template>
  <div class="login-container">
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
  </div>
</template>
  
  <script setup>
import requestUtil from '@/util/request'
import store from '@/store'
import { onMounted, ref, provide } from 'vue'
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
</script>
    
  <style>
.login-container {
  width: 100%;
  height: 100%;
}

.login-form {
  width: 100%;
  height: 100%;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: flex-end;
  background: url("@/assets/system/background.jpg") no-repeat;
  background-size: 100% 100%;
}

.login-title {
  color: #fff;
  text-align: center;
}

.login-page {
  -webkit-border-radius: 5px;
  border-radius: 5px;
  margin: 5em;
  width: 24em;
  padding: 2.25em 2.25em 1em;
  background-color: rgba(255, 255, 255, 0.1);
  -webkit-backdrop-filter: blur(10px) brightness(60%);
  backdrop-filter: blur(10px) brightness(60%);
  border: rgba(45, 58, 75, 0.7);
}

.login-footer {
  margin: 0 auto;
  width: 1180px;
  height: 2.5em;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875em;
  line-height: 0.875em;
  text-align: center;
}
</style>
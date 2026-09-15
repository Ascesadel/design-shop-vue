<template>
  <el-form ref="infoRef" :model="userInfoForm" :rules="registerRules" label-width="100px">
    <el-form-item label="姓名" prop="name">
      <el-input v-model="userInfoForm.name" style="max-width: 200px;" type="text" autocomplete="off" />
    </el-form-item>
    <el-form-item label="学校" prop="school">
      <el-select v-model="userInfoForm.school" style="max-width: 200px;" filterable remote reserve-keyword remote-show-suffix :remote-method="remoteMethod" :loading="loading" class="m-2" clearable placeholder="选择学校">
        <el-option v-for="item in schoolList" :key="item.id" :label="item.name" :value="item.name" />
      </el-select>
    </el-form-item>
    <el-form-item label="身份证" prop="idNumber">
      <el-input v-model="userInfoForm.idNumber" style="max-width: 200px;" type="text" autocomplete="off" />
    </el-form-item>

    <el-form-item class="registerBtn">
      <el-button type="primary" @click="handleRegister">提交</el-button>
      <el-button @click="resetForm" style="margin-left: 60px;">重置</el-button>
    </el-form-item>
  </el-form>
</template>
<script setup>
import requestUtil from '@/util/request'
import store from '@/store'
import { onMounted, ref, provide } from 'vue'
import { ElMessage } from 'element-plus'
import qs from "qs"
import router from '@/router'
import Icon from '@/components/Icon.vue'

const infoRef = ref(null)

// 学校列表数据
const schoolList = ref([])
// 存储所有数据
const list = ref([])
// 控制加载动画
const loading = ref(false)
// 搜索方法
const remoteMethod = (query) => {
  if (query) {
    loading.value = true
    setTimeout(() => {
      loading.value = false
      schoolList.value = list.value.filter((item) => {
        return item.name.includes(query);
      })
    }, 200)
  } else {
    // 如果查询为空，则恢复所有数据
    schoolList.value = [...list.value]
  }
}

const initUserList = async () => {
  const res = await requestUtil.get("no/verify/sys/user/self/info/" + currentUser.value.id);
  let data = res.data;
  if (data.code == 200) {
    userInfoForm.value = data.data.userInfo;
  } else {
    console.log(data.msg)
  }
}

// 表单提交数据
const userInfoForm = ref({
  name: "",
  school: "",
  idNumber: "",
})

// 身份证验证是否重复
const checkIdNum = async (rule, value, callback) => {
  const res = await requestUtil.post("no/verify/sys/user/" + currentUser.value.id + "/info/check/" + userInfoForm.value.idNumber);
  if (res.data.code == 500) {
    callback(new Error("该身份证已注册账号"));
  } else {
    callback();
  }
}

// 设置表单验证
const registerRules = ref({
  name: [{ required: true, trigger: "blur", message: "请输入您的真实姓名" }],
  idNumber: [{ required: true, trigger: "blur", message: "请输入您的身份证" },
  { required: true, validator: checkIdNum, trigger: "blur" }],
});

let currentUser = ref(store.getters.GET_USERINFO);

// 提交表单
const handleRegister = () => {
  infoRef.value.validate(async (vaild) => {
    if (vaild) {
      let result = await requestUtil.post("no/verify/sys/user/self/info/update?id=" + currentUser.value.id, userInfoForm.value);
      let data = result.data;
      if (data.code == 200) {
        ElMessage.success("提交成功");
        initUserList();
      } else {
        ElMessage.error(data.msg);
      }
    } else {
      console.log("注册数据不正确")
    }
  })
}
const initSchoolList = async () => {
  const res = await requestUtil.get("no/verify/school/get/all/list");
  let data = res.data;
  if (data.code == 200) {
    schoolList.value = res.data.data.list;
    list.value = [...schoolList.value]
  } else {
    ElMessage.error(data.msg);
  }
}

onMounted(() => {
  initSchoolList();
  initUserList();
})

const resetForm = () => {
  ElMessage.success("表单重置成功!");
  infoRef.value.resetFields();
}
</script>
<style>
</style>
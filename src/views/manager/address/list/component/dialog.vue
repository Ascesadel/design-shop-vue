<template>
  <el-dialog :modelValue="dialogVisible" :title="dialogTitle" center width="50%" @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">

      <el-form-item label="收货编号" prop="addressSn">
        <el-input disabled v-model="form.addressSn" />
      </el-form-item>

      <el-form-item label="用户编号" prop="userSn">
        <el-input disabled v-model="form.userSn" />
      </el-form-item>

      <el-form-item label="用户名" prop="userName">
        <el-input disabled v-model="form.userName" />
      </el-form-item>

      <el-form-item label="收货人姓名" prop="consigneeName">
        <el-input disabled v-model="form.consigneeName" />
      </el-form-item>

      <el-form-item label="地址备注" prop="addressMemo">
        <el-input disabled v-model="form.addressMemo" />
      </el-form-item>

      <el-form-item label="联系电话" prop="mobile">
        <el-input disabled v-model="form.mobile" />
      </el-form-item>

      <el-form-item label="省" prop="provinceName">
        <el-input disabled v-model="form.provinceName" />
      </el-form-item>

      <el-form-item label="市" prop="cityName">
        <el-input disabled v-model="form.cityName" />
      </el-form-item>

      <el-form-item label="区" prop="countyName">
        <el-input disabled v-model="form.countyName" />
      </el-form-item>

      <el-form-item label="详细地址" prop="detailInfo">
        <el-input disabled v-model="form.detailInfo" />
      </el-form-item>

      <el-form-item label="默认状态" prop="isDefault">
        <el-select disabled v-model="form.isDefault" placeholder="请选择审核状态" style="width: 240px">
          <el-option label="非默认" :value="'0'"/>
          <el-option label="默认地址" :value="'1'"/>
        </el-select>
      </el-form-item>

      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker disabled v-model="form.createTime" type="datetime" placeholder="选择日期" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" />
      </el-form-item>
      
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script setup>
import { defineEmits, defineProps, ref, watch } from "vue"
import requestUtil, { getServerUrl } from "@/util/request";
import { ElMessage } from 'element-plus';
import store from '@/store';
import editor from '@/components/editor.vue'

const props = defineProps(
  {
    id: {
      type: String,
      default: '-1',
      required: true
    },
    dialogTitle: {
      type: String,
      default: '',
      required: true
    },
    dialogVisible: {
      type: Boolean,
      default: false,
      required: true
    }
  }
)

const form = ref({
  id: '-1',
  addressSn: "",
  userSn: "",
  userName: "",
  consigneeName: "",
  addressMemo: "",
  mobile: "",
  provinceName: "",
  cityName: "",
  countyName: "",
  detailInfo: "",
  isDefault: "",
  createTime: ""
})

const rules = ref({
  shopName: [{ required: true, message: '请输入店铺名称' }],
  telephone: [{ required: true, message: "请输入店铺联系方式" }],
  shopDesc: [{ required: true, message: "请输入店铺描述" }]
})
const formRef = ref(null)
const initFormData = async (id) => {
  const res = await requestUtil.get("mall/address/info/" + id);
  let data = res.data;
  if (data.code == 200) {
    form.value = res.data.data.vo;
  } else {
    ElMessage.error(data.msg);
  }
}
watch(
  () => props.dialogVisible,
  () => {
    let id = props.id;
    console.log("id=" + id)
    if(props.dialogVisible){
      if (id != -1) {
        initFormData(id);
      } else {
        form.value = {
          id: '-1',
          addressSn: "",
          userSn: "",
          userName: "",
          consigneeName: "",
          addressMemo: "",
          mobile: "",
          provinceName: "",
          cityName: "",
          countyName: "",
          detailInfo: "",
          isDefault: "",
          createTime: ""
        }
      }
    }
    
  }
)
const emits = defineEmits(['update:modelValue', 'initUserList'])
const handleClose = () => {
  emits('update:modelValue', false)
}
</script>
<style ></style>
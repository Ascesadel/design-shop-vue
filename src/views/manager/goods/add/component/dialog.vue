<template>
  <el-dialog :modelValue="dialogVisible" :title="dialogTitle" width="50%" @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">

      <el-form-item label="店铺编号" prop="shopSn">
        <el-input disabled v-model="form.shopSn" />
      </el-form-item>
      <el-form-item label="店铺名称" prop="shopName">
        <el-input disabled v-model="form.shopName" />
      </el-form-item>

      <el-form-item label="店铺图片" prop="imgUrl">
        <el-image disabled v-if="form.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + form.imgUrl" 
        fit="cover" :preview-src-list="[getServerUrl() + form.imgUrl]" preview-teleported>
          <template #error>
            <div class="image-slot">
              <img src="@/assets/logo.png" width="50" height="50" />
            </div>
          </template>
        </el-image>
        <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
      </el-form-item>

      <el-form-item label="管理人员" prop="managerUsersId">
        <el-select v-model="form.managerUsersId" disabled multiple placeholder="请选择管理人员" style="width: 240px" collapse-tags collapse-tags-tooltip>
          <el-option v-for="item in userList" :key="item.id" :label="item.realName" :value="item.id" />
        </el-select>
      </el-form-item>

      <el-form-item label="店铺地址" prop="details">
        <el-input disabled v-model="form.details" />
      </el-form-item>

      <el-form-item label="联系电话" prop="telephone">
        <el-input disabled v-model="form.telephone" />
      </el-form-item>

      <el-form-item label="店铺描述" prop="shopDesc">
        <div v-html="form.shopDesc" />
      </el-form-item>

      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker disabled v-model="form.createTime" type="datetime" placeholder="选择日期" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" />
      </el-form-item>

      <el-form-item label="申请人" prop="applyer">
        <el-input disabled v-model="form.applyer" />
      </el-form-item>

      <el-form-item label="身份证号" prop="idCard">
        <el-input disabled v-model="form.idCard" />
      </el-form-item>

      <el-form-item label="身份证正面" prop="idCardFront">
        <el-image disabled v-if="form.idCardFront"style="width: 100px; height: 100px;" :src="getServerUrl() + form.idCardFront" 
        fit="cover" :preview-src-list="[getServerUrl() + form.idCardFront]" preview-teleported>
          <template #error>
            <div class="image-slot">
              <img src="@/assets/logo.png" width="50" height="50" />
            </div>
          </template>
        </el-image>
        <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
      </el-form-item>


      <el-form-item label="身份证反面" prop="idCardReverse">
        <el-image disabled v-if="form.idCardReverse" style="width: 100px; height: 100px;" :src="getServerUrl() + form.idCardReverse" 
        fit="cover" :preview-src-list="[getServerUrl() + form.idCardReverse]" preview-teleported>
          <template #error>
            <div class="image-slot">
              <img src="@/assets/logo.png" width="50" height="50" />
            </div>
          </template>
        </el-image>
        <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
      </el-form-item>

      <el-form-item label="公司名称" prop="companyName">
        <el-input disabled v-model="form.companyName" />
      </el-form-item>

      <el-form-item label="公司营业执照" prop="companyLicense">
        <el-image disabled v-if="form.companyLicense" style="width: 100px; height: 100px;" :src="getServerUrl() + form.companyLicense" 
        fit="cover" :preview-src-list="[getServerUrl() + form.companyLicense]" preview-teleported>
          <template #error>
            <div class="image-slot">
              <img src="@/assets/logo.png" width="50" height="50" />
            </div>
          </template>
        </el-image>
        <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
      </el-form-item>

      <el-form-item label="店铺描述" prop="shopIntroduction">
        <div v-html="form.shopIntroduction" />
      </el-form-item>

      <el-form-item label="服务保障" prop="serviceGuarantee">
        <div v-html="form.serviceGuarantee" />
      </el-form-item>

      <el-form-item label="请求类型" prop="reviewKind">
        <el-radio-group disabled v-model="form.reviewKind">
          <el-radio :value="'0'">店铺注册</el-radio>
          <el-radio :value="'1'">更新审核</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="审核状态" prop="reviewStatus">
        <el-select v-model="form.reviewStatus" placeholder="请选择审核状态" style="width: 240px">
          <el-option label="待审核" :value="'0'"/>
          <el-option label="通过" :value="'1'"/>
          <el-option label="不通过" :value="'2'"/>
        </el-select>
      </el-form-item>

      <el-form-item label="审核结果" prop="reviewReason">
        <el-input v-model="form.reviewReason" />
      </el-form-item>


      <el-form-item label="审核时间" prop="reviewTime">
        <el-date-picker disabled v-model="form.reviewTime" type="datetime" placeholder="选择日期" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" />
      </el-form-item>
      
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="handleConfirm">确认</el-button>
        <el-button @click="handleClose">取消</el-button>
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

const userList = ref([])

const initUserSelectList = async () => {
  const res = await requestUtil.post("sys/user/select/option/vo");
  let data = res.data;
  if (data.code == 200) {
    userList.value = data.data.list;
  } else {
    ElMessage.error(data.msg);
  }
}

const form = ref({
  reviewId: "-1",
  id: '-1',
  shopSn: "",
  shopName: "",
  imgUrl: "",
  managerUsersId: "",
  details: "",
  telephone: "",
  shopDesc: "",
  sort: "",
  createTime: "",
  applyer: "",
  applyStatus: "",
  idCard: "",
  idCardFront: "",
  idCardReverse: "",
  companyName: "",
  companyLicense: "",
  shopIntroduction: "",
  serviceGuarantee: "",
  reviewKind:"",
  reviewReason:"",
  reviewStatus:"",
  reviewTime:""
})

const rules = ref({
  reviewStatus: [{ required: true, message: '请选择审核状态' }],
  reviewReason: [{ required: true, message: "请输入审核原因" }]
})
const formRef = ref(null)
const initFormData = async (id) => {
  const res = await requestUtil.get("mall/shops/review/" + id);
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
          reviewId: "-1",
          id: '-1',
          shopSn: "",
          shopName: "",
          imgUrl: "",
          managerUsersId: "",
          details: "",
          telephone: "",
          shopDesc: "",
          sort: "",
          createTime: "",
          applyer: "",
          applyStatus: "",
          idCard: "",
          idCardFront: "",
          idCardReverse: "",
          companyName: "",
          companyLicense: "",
          shopIntroduction: "",
          serviceGuarantee: "",
          reviewKind:"",
          reviewReason:"",
          reviewStatus:"",
          reviewTime:""
        }
      }
      initUserSelectList();
    }
    
  }
)
const emits = defineEmits(['update:modelValue', 'initList'])
const handleClose = () => {
  emits('update:modelValue', false)
}
const handleConfirm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      let result = await requestUtil.post("mall/shops/review/audit", form.value);
      let data = result.data;
      if (data.code == 200) {
        ElMessage.success("执行成功！")
        formRef.value.resetFields();
        emits("initList")
        handleClose();
      } else {
        ElMessage.error(data.msg);
      }
    } else {
      console.log("fail")
    }
  })
}
</script>
<style ></style>
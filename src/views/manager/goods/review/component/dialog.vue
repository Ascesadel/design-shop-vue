<template>
  <el-dialog :modelValue="dialogVisible" :title="dialogTitle" width="50%" @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">

      <el-form-item label="商品编号" prop="goodsSn">
        <el-input disabled v-model="form.goodsSn" />
      </el-form-item>
      <el-form-item label="商品名称" prop="goodName">
        <el-input disabled v-model="form.goodName" />
      </el-form-item>

      <el-form-item label="商品图片" prop="imgUrl">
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

      <el-form-item label="库存" prop="goodsNumber">
        <el-input disabled v-model="form.goodsNumber" />
      </el-form-item>

      <el-form-item label="关键词" prop="keywords">
        <el-input disabled v-model="form.keywords" />
      </el-form-item>

      <el-form-item label="图片列表" prop="listPicUrl">
        <el-input disabled v-model="form.listPicUrl" />
      </el-form-item>

      <el-form-item label="商品描述" prop="goodsDesc">
        <div v-html="form.goodsDesc" />
      </el-form-item>

      <el-form-item label="商品状态" prop="auditStatus">
        <el-select v-model="form.auditStatus" placeholder="请选择审核状态" style="width: 240px">
          <el-option label="待审核" :value="'0'"/>
          <el-option label="通过" :value="'1'"/>
          <el-option label="不通过" :value="'2'"/>
        </el-select>
      </el-form-item>

      <el-form-item label="排序" prop="sort">
        <el-input disabled v-model="form.sort" />
      </el-form-item>

      <el-form-item label="销量" prop="sales">
        <el-input disabled v-model="form.sales" />
      </el-form-item>


      <el-form-item label="请求类型" prop="reviewKind">
        <el-radio-group disabled v-model="form.reviewKind">
          <el-radio :value="'0'">商品上架</el-radio>
          <el-radio :value="'1'">商品更新</el-radio>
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
    showKind: {
      type: Boolean,
      default: false,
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
  reviewId: "-1",
  id: '-1',
  goodsSn: "",
  goodName: "",
  imgUrl: "",
  goodsNumber: "",
  isOnSale: "",
  keywords: "",
  listPicUrl: "",
  goodsDesc: "",
  auditStatus: "",
  sort: "",
  sales: "",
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
  let res = null;
  if(props.showKind){
    res = await requestUtil.get("mall/goods/review/sale/" + id);
  }else{
    res = await requestUtil.get("mall/goods/review/" + id);
  } 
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
      let result = await requestUtil.post("mall/goods/review/audit", form.value);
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
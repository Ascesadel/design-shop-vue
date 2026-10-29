<template>
  <el-dialog :modelValue="sendDialogVisible" title="填写快递信息" center width="60%" @close="handleClose">
    <el-form ref="formRef" :model="sendTableData" :rules="rules" style="width: 100%">
      <el-form-item label="快递单号" prop="shippingNo">
        <el-input v-model="sendTableData.shippingNo"/>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" v-loading="sendDialogLoading" @click="handleConfirm">保存</el-button>
        <el-button @click="handleClose">取消</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script setup>
import { defineEmits, defineProps, ref, watch } from "vue"
import requestUtil from "@/util/request";
import { ElMessage } from 'element-plus';

const props = defineProps(
  {
    orderSn: {
      type: String,
      default: '-1',
      required: true
    },
    sendDialogVisible: {
      type: Boolean,
      default: false,
      required: true
    }
  }
)

const formRef = ref(null)

const sendTableData = ref({
  "detailSn":'',
  "shippingNo":''
});

const rules = ref({
  shippingNo: [
    { required: true, message: '请输入快递单号' }
  ],
})

watch(
  () => props.sendDialogVisible,
  () => {
    let sn = props.orderSn;
    if(props.sendDialogVisible){
      sendTableData.value.detailSn = sn;
    }else{
      sendTableData.value.detailSn = '';
      sendTableData.value.shippingNo = '';
    }
  }
)

const sendDialogLoading = ref(false)

const emits = defineEmits(['update:modelValue', 'initList'])
const handleClose = () => {
  emits('update:modelValue', false)
}
const handleConfirm = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
        sendDialogLoading.value = true;
        try{
          let result = await requestUtil.post("mall/order/detail/shop/delivery", sendTableData.value);
          let data = result.data;
          if (data.code == 200) {
            ElMessage.success("执行成功！")
            emits("initList")
            handleClose();
          } else {
            ElMessage.error(data.msg);
          }
        }catch (e){
          console.log(e)
          ElMessage.error("未知异常，请联系管理员");
        }finally{
          sendDialogLoading.value = false;
        }
    }else {
      console.log("fail")
    }
  })
}
</script>
<style ></style>
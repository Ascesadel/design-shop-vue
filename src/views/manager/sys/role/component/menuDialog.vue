<template>
  <el-dialog :modelValue="menuDialogVisible" title="分配权限" width="30%" @close="handleClose">
    <el-form ref="formRef" :model="form" label-width="100px">

      <el-tree ref="treeRef" :data="treeData" :props="defaultProps" show-checkbox :default-expand-all=true node-key="menuId" :check-strictly=true />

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
import { defineEmits, defineProps, ref, watch } from "vue";
import requestUtil, { getServerUrl } from "@/util/request";
import { ElMessage } from 'element-plus'
import store from '@/store';

const defaultProps = {
  children: 'children',
  label: 'name'
}

const props = defineProps(
  {
    id: {
      type: Number,
      default: -1,
      required: true
    },
    menuDialogVisible: {
      type: Boolean,
      default: false,
      required: true
    }
  }
)
const form = ref({
  id: -1
})
const treeData = ref([])
const treeRef = ref(null)
const formRef = ref(null)
const initFormData = async (id) => {
  // 获取到所有的角色
  const res = await requestUtil.get("sys/role/menu/" + id);
  let data = res.data;
  if (data.code == 200) {
    treeData.value = res.data.data.treeMenu;
    form.value.id = id;
    treeRef.value.setCheckedKeys(res.data.data.menuIdList);
  } else {
    ElMessage.error(data.msg);
  }
}
watch(
  () => props.menuDialogVisible,
  () => {
    // 权限角色id
    let id = props.id;
    if(props.menuDialogVisible){
      if (id != -1) {
        initFormData(id)
      }
    }
  }
)
const emits = defineEmits(['update:modelValue'])
const handleClose = () => {
  emits('update:modelValue', false)
}
const handleConfirm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      var menuIds = treeRef.value.getCheckedKeys();
      let result = await requestUtil.post("sys/role/menu/update/" + form.value.id, menuIds);
      let data = result.data;
      if (data.code == 200) {
        ElMessage.success("执行成功！")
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
<style scoped></style>
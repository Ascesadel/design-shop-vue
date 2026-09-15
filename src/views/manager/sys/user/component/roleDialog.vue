<template>
  <el-dialog model-value="roleDialogVisible" title="分配角色" width="30%" @close="handleClose">
    <el-form ref="formRef" :model="form" label-width="100px">
      <el-checkbox-group v-model="form.checkedRoles">
        <el-checkbox v-for="role in form.roleList" :id="role.id" :key="role.id" :label="role.id" :disabled="role.name === 'admin'" name="checkedRoles">{{ role.name }}</el-checkbox>
      </el-checkbox-group>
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
import { ElMessage } from 'element-plus';
import store from '@/store';

const props = defineProps(
  {
    id: {
      type: String,
      default: '-1',
      required: true
    },
    roleDialogVisible: {
      type: Boolean,
      default: false,
      required: true
    },
    sysRoleList: {
      type: Array,
      default: [],
      required: true
    }
  }
)
const form = ref({
  id: '-1',
  roleList: [],
  checkedRoles: []
})
const formRef = ref(null)
const initFormData = async (id) => {
  // 获取到所有的角色
  const res = await requestUtil.get("sys/role/listAll");
  let data = res.data;
  if (data.code == 200) {
    form.value.roleList = res.data.data.roleList;
    form.value.id = id;
  } else {
    ElMessage.error(data.msg);
  }
}
watch(
  () => props.roleDialogVisible,
  () => {
    // 用户id
    let id = props.id;
    console.log("id=" + id)
    console.log("list" + props.sysRoleList)
    if (id != -1) {
      form.value.checkedRoles = []
      // 遍历拥有的角色
      props.sysRoleList.forEach(item => {
        form.value.checkedRoles.push(item.id);
      })
      initFormData(id)
    }
  }
)
const emits = defineEmits(['update:modelValue', 'initUserList'])
const handleClose = () => {
  emits('update:modelValue', false)
}
const handleConfirm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      let result = await
        requestUtil.post("sys/role/grant/role/" + form.value.id, form.value.checkedRoles);
      let data = result.data;
      if (data.code == 200) {
        ElMessage.success("执行成功！")
        emits("initUserList")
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
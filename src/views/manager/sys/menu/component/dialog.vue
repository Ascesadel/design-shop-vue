<template>
  <el-dialog model-value="dialogVisible" :title="dialogTitle" width="30%" @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-form-item label="上级菜单" prop="parentId">
        <el-select v-model="form.parentId" placeholder="请选择上级菜单" @change="$forceUpdate()">
          <el-option label="一级菜单" value="0"></el-option>
          <template v-for="item in tableData" :key="item.menuId">
            <el-option :label="item.name" :value="item.menuId"></el-option>
            <template v-for="child in item.children" :key="child.menuId">
              <el-option :label="child.name" :value="child.menuId">
                <span>{{ " -- " + child.name }}</span>
              </el-option>
            </template>
          </template>
        </el-select>
      </el-form-item>
      <el-form-item label="菜单类型" prop="type" label-width="100px">
        <el-radio-group v-model="form.type">
          <el-radio :label="'M'">目录</el-radio>
          <el-radio :label="'C'">菜单</el-radio>
          <el-radio :label="'F'">按钮</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="菜单图标" prop="icon">
        <el-input v-model="form.icon" />
      </el-form-item>
      <el-form-item label="菜单名称" prop="name">
        <el-input v-model="form.name" />
      </el-form-item>
      <el-form-item label="权限标识" prop="perms">
        <el-input v-model="form.perms" />
      </el-form-item>
      <el-form-item label="访问url" prop="url">
        <el-input v-model="form.url" />
      </el-form-item>
      <el-form-item label="组件路径" prop="component">
        <el-input v-model="form.component" />
      </el-form-item>
      <el-form-item label="显示顺序" prop="orderNum">
        <el-input-number v-model="form.orderNum" :min="1" label="显示顺序"></el-input-number>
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
import { defineEmits, defineProps, ref, watch } from "vue";
import requestUtil, { getServerUrl } from "@/util/request";
import { ElMessage } from 'element-plus';
import store from '@/store';

const tableData = ref([])
const props = defineProps(
  {
    id: {
      type: Number,
      default: -1,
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
    },
    tableData: {
      type: Array,
      default: [],
      required: true
    }
  }
)
const form = ref({
  menuId: -1,
  parentId: '',
  type: "M",
  icon: '',
  name: '',
  perms: '',
  url: '',
  component: '',
  orderNum: 1
})
const rules = ref({
  parentId: [
    { required: true, message: '请选择上级菜单' }
  ],
  name: [{ required: true, message: "菜单名称不能为空", trigger: "blur" }]
})
const formRef = ref(null)
const initFormData = async (id) => {
  const res = await requestUtil.get("sys/menu/" + id);
  let data = res.data;
  if (data.code == 200) {
    form.value = res.data.data.sysMenu;
  } else {
    ElMessage.error(data.msg);
  }
}
watch(
  () => props.dialogVisible,
  () => {
    let id = props.id;
    tableData.value = props.tableData;
    if (id != -1) {
      initFormData(id)
    } else {
      form.value = {
        menuId: -1,
        parentId: '',
        type: "M",
        icon: '',
        name: '',
        perms: '',
        url: '',
        component: '',
        orderNum: 1
      }
    }
  }
)

const emits = defineEmits(['update:modelValue', 'initMenuList'])
const handleClose = () => {
  emits('update:modelValue', false)
}
const handleConfirm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      let result = null;
      if(form.value.menuId == -1 ){
        result = await requestUtil.post("sys/menu/add", form.value);
      }else{
        result = await requestUtil.post("sys/menu/update", form.value);
      }
      let data = result.data;
      if (data.code == 200) {
        ElMessage.success("执行成功！")
        formRef.value.resetFields();
        emits("initMenuList")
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
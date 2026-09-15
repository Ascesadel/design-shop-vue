<template>
  <el-dialog :modelValue="skuDialogVisible" title="编辑价格、库存" center width="60%" @close="handleClose">
    <el-table :data="skuTableData" stripe max-height="500" style="width: 100%">
          <el-table-column v-for="(specGroup, groupIndex) in skuTableColumns" :key="groupIndex" :label="specGroup.keyName" min-width="120" align="center">
            <template v-slot="scope"> 
              <div v-for="(attributeIdx, idx) in scope.row.templateList[groupIndex].attributeList" :key="idx"  class="drawer-sku-cell-content">
                {{ attributeIdx.attributeName }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="imgUrl" label="规格图片" width="120" align="center" >
            <template v-slot="scope">
                <el-image v-if="scope.row.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + scope.row.imgUrl" fit="cover" >
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">未上传图片</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="retailPrice" label="售价" width="200" min-width="200" align="center" >
            <template #default="scope">
              <el-input-number :precision="2" :min="0" v-model="scope.row.retailPrice" style="width: 120px" controls-position="right"/>
            </template>
          </el-table-column>
          <el-table-column prop="marketPrice" label="成本价" width="200" min-width="200" align="center">
            <template #default="scope">
              <el-input-number :precision="2" :min="0" v-model="scope.row.marketPrice" style="width: 120px" controls-position="right"/>
            </template>
          </el-table-column>
          <el-table-column prop="underlinePrice" label="划线价" show-overflow-tooltip width="200" align="center" >
            <template #default="scope">
              <el-input-number :precision="2" :min="0" v-model="scope.row.underlinePrice" style="width: 120px" controls-position="right"/>
            </template>
          </el-table-column>
          <el-table-column prop="goodsNumber" label="商品库存" show-overflow-tooltip width="200" align="center" >
            <template #default="scope">
              <el-input-number v-model="scope.row.goodsNumber" :min="0" style="width: 120px" controls-position="right"/>
            </template>
          </el-table-column>
          <el-table-column prop="minSell" label="起售数量" show-overflow-tooltip width="200" align="center" >
            <template #default="scope">
              <el-input-number v-model="scope.row.minSell" :min="1" style="width: 120px" controls-position="right"/>
            </template>
          </el-table-column>
        </el-table>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" v-loading="skuDialogLoading" @click="handleConfirm">保存</el-button>
        <el-button @click="handleClose">取消</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script setup>
import { defineEmits, defineProps, ref, watch, computed } from "vue"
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
    skuDialogVisible: {
      type: Boolean,
      default: false,
      required: true
    }
  }
)

const skuTableData = ref([]);

const currentGoodsId = ref(-1)

// 新增：计算属性，从第一行数据提取列定义
const skuTableColumns = computed(() => {
  if (skuTableData.value && skuTableData.value.length > 0) {
    return skuTableData.value[0].templateList || [];
  }
  return [];
});


const initFormData = async (id) => {
  const res = await requestUtil.post("mall/goods/sku/get/vo/list/by/" + id);
  let data = res.data;
  if (data.code == 200) {
    skuTableData.value = res.data.data.list;
  } else {
    ElMessage.error(data.msg);
  }
}
watch(
  () => props.skuDialogVisible,
  () => {
    let id = props.id;
    console.log("id=" + id)
    if(props.skuDialogVisible){
      if (id != -1) {
        currentGoodsId.value = id
        initFormData(id);
      }
    }
  }
)

const skuDialogLoading = ref(false)

const emits = defineEmits(['update:modelValue', 'initList'])
const handleClose = () => {
  emits('update:modelValue', false)
}
const handleConfirm = async () => {
  skuDialogLoading.value = true;
  try{
    let result = await requestUtil.post("mall/goods/sku/update/list/"+currentGoodsId.value , skuTableData.value);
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
    skuDialogLoading.value = false;
  }
}
</script>
<style ></style>
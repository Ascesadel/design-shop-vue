<template>
  <el-dialog :modelValue="dialogVisible" :title="dialogTitle" width="50%" center @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
      <!-- 1. 模板基础信息 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="模板名称" prop="keyName">
            <el-input v-model="form.keyName" placeholder="例如：手机配件模板" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="排序" prop="sort">
            <el-input-number v-model="form.sort" :min="1" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-divider content-position="left">规格设置</el-divider>

      <div ref="specListRef" class="spec-list-container"> 
        <!-- 2. 规格组列表 (valueList) -->
        <div v-for="(specGroup, groupIndex) in form.valueList" :key="groupIndex" class="spec-group-box">

          <div class="drag-list-container">
            <!-- 拖拽内容 -->
            <div style="flex: 1;">
              <div class="spec-group-body">
                <div class="drag-handle" style="cursor: move; padding: 10px 5px; color: #909399;">
                  <span>拖</span>
                </div>

                <el-space wrap :size="20">
                  <!-- 模式 A: 编辑状态 (输入框 + 确定/取消) -->
                  <div v-if="specGroupIndex === groupIndex" style="display: flex; align-items: center; gap: 8px;">
                    <el-form-item 
                      label="规格名" 
                      :prop="'valueList.' + groupIndex + '.keyName'"
                      :rules="{ required: true, message: '请输入规格名', trigger: 'blur' }"
                      style="margin-bottom: 0; flex: 1;"
                    >
                      <!-- 添加 ref 以便后续可能的聚焦操作，或者仅依靠用户点击 -->
                      <el-input 
                        v-model="specGroup.keyName" 
                        placeholder="例如：颜色" 
                        @keyup.enter="confirmSpecName(groupIndex)"
                      />
                    </el-form-item>
                    <el-button type="primary" size="small" @click="confirmSpecName(groupIndex)">确定</el-button>
                    <el-button size="small" @click="cancelSpecName(groupIndex)">取消</el-button>
                  </div>
                  
                  <!-- 模式 B: 查看状态 (文本 + 删除) -->
                  <div v-else style="display: flex; align-items: center; gap: 8px; width: 100%;">
                    <span style="font-weight: 500;">{{ specGroup.keyName }}</span>
                    <el-button type="danger" link @click="removeSpecGroup(groupIndex)">删除该规格组</el-button>
                  </div>
                </el-space>

              </div>
              

              <!-- 3. 规格值列表 (attributeList) -->
              <div class="attribute-list">
                <el-tag v-for="(attr, attrIndex) in specGroup.attributeList" :key="attrIndex" closable :disable-transitions="false" @close="handleTagClose(groupIndex, attrIndex)">
                  {{ attr.attributeName }}
                </el-tag>

                <el-input v-if="editingGroupIndex === groupIndex" ref="InputRef" v-model="inputValue" class="w-20" style="max-width: 200px;" size="small" @keyup.enter="handleInputConfirm(groupIndex)" @blur="handleInputConfirm(groupIndex)" />
                <el-button v-else link :disable="specGroupIndex === -1" size="small" @click="showInput(groupIndex)">
                  + 添加属性
                </el-button>
                
              </div>
            </div> 
          </div>
          
          
        </div>
      </div>
      

      <el-button type="primary" plain icon="Plus" @click="addSpecGroup" style="max-width: 240px; margin-top: 10px; width: 100%;">添加新的规格组</el-button>

    </el-form>   
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="handleConfirm">确认</el-button>
        <el-button @click="handleClose">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script setup>
import { defineEmits, defineProps, ref, watch, nextTick } from "vue"
import requestUtil, { getServerUrl } from "@/util/request";
import { ElMessage } from 'element-plus';
import store from '@/store';
import editor from '@/components/editor.vue';
import Sortable from 'sortablejs';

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
  parentId: '0', // 根据需求可能需要调整，如果是顶级模板通常为0或空
  keyName: "",
  sort: 1,
  valueList: [] 
})

// 初始化空数据结构
const getEmptyForm = () => ({
  id: '-1',
  parentId: '0', // 根据需求可能需要调整，如果是顶级模板通常为0或空
  keyName: "",
  sort: 1,
  valueList: [] 
})

// --- 动态表单操作逻辑 ---
const specInputValue = ref('')
const specInputRef = ref(null)
// 记录当前正在编辑的规格组索引，-1 表示没有正在编辑的
const specGroupIndex = ref(-1)

/**
 * 显示输入框
 */
const showSpecInput = (idx) => {
  specGroupIndex.value = idx;
  specInputValue.value = '';

  nextTick(() => {
    if(specInputRef.value){
      // 尝试直接调用 focus
      if (typeof specInputRef.value.focus === 'function') {
        specInputRef.value.focus();
      } 
      // 兼容某些版本或封装情况，可能需要访问 .input 或 .nativeElement
      else if (specInputRef.value.input && typeof specInputRef.value.input.focus === 'function') {
        specInputRef.value.input.focus();
      }
      else if (specInputRef.value.$el && typeof specInputRef.value.$el.querySelector === 'function') {
         // 最后的手段：查找内部 input 元素
         const inputElem = specInputRef.value.$el.querySelector('input');
         if(inputElem) inputElem.focus();
      }
    }
  
  })
}

// 添加规格组 (ValueList Item)
const addSpecGroup = () => {

  const newIndex = form.value.valueList.length;

  form.value.valueList.push({
    id: undefined, // 新增时暂无ID
    parentId: form.value.id === '-1' ? undefined : form.value.id, // 编辑时需关联模板ID，新增时可能由后端生成
    keyName: "",
    sort: form.value.valueList.length + 1,
    attributeList: []
  })

  specGroupIndex.value = newIndex;
  if(specListRefFlag.value){
    initSortable();
    specListRefFlag.value = false;
  }
}


/**
 * 确认规格名输入
 * @param {Number} index 规格组索引
 */
const confirmSpecName = (index) => {
  const group = form.value.valueList[index];
  if (!group.keyName || group.keyName.trim() === '') {
    ElMessage.warning('规格名不能为空');
    return;
  }

  // 2. 重复性检查
  const duplicate = form.value.valueList.some((item, idx) => {
    return idx !== index && item.keyName === group.keyName;
  });

  if (duplicate) {
    ElMessage.warning('规格名不能与其他规格组重复');
    return; // 阻止退出编辑模式，让用户修改
  }


  // 退出编辑模式
  specGroupIndex.value = -1;
}

/**
 * 取消规格名输入
 * @param {Number} index 规格组索引
 */
const cancelSpecName = (index) => {
  const group = form.value.valueList[index];
  // 如果名称为空，取消时直接删除该行，避免留下空数据
  if (!group.keyName || group.keyName.trim() === '') {
    removeSpecGroup(index);
  } else {
    // 如果有名称但用户想取消编辑，则保留名称并退出编辑模式
    specGroupIndex.value = -1;
  }
}

// 删除规格组
const removeSpecGroup = (index) => {
  form.value.valueList.splice(index, 1)
}

const specListRef = ref(null)
let sortableInstance = null;

const specListRefFlag = ref(true)
// 初始化拖拽排序
const initSortable = () => {

  if (!specListRef.value){
    console.log('initSortable 获取不到元素');
    return;
  }
  
  // 如果已经存在实例，先销毁（防止重复绑定）
  if (window.specSortable) {
    window.specSortable.destroy();
  }

  // 销毁旧实例
  if (sortableInstance) {
    sortableInstance.destroy();
  }

  console.log('initSortable 初始化拖拽排序');

  sortableInstance = Sortable.create(specListRef.value, {
    handle: '.drag-handle', // 指定只有点击 .drag-handle 才能拖拽
    animation: 150,         // 动画时长
    ghostClass: 'sortable-ghost', // 拖拽时的占位类名
    forceFallback: true,
    fallbackClass: 'card-fallback',
    onEnd: (evt) => {
      const { oldIndex, newIndex } = evt;
      
      // 如果位置没有变化，不处理
      if (oldIndex === newIndex) return;

      // 1. 获取当前数组
      const items = form.value.valueList;
      
      // 2. 移动数组中的元素 (Sortable 已经改变了 DOM，我们需要同步数据)
      // 注意：Sortable 的 index 是从 0 开始的，且可能包含非数据节点，但因为我们只绑定了数据循环，通常是对应的
      // 为了安全，我们直接操作数组
      const movedItem = items.splice(oldIndex, 1)[0];
      items.splice(newIndex, 0, movedItem);

      // 3. 重新计算所有项的 sort 值
      updateSortValues();
    }
  });
}

// 更新 sort 字段
const updateSortValues = () => {
  form.value.valueList.forEach((item, index) => {
    item.sort = index + 1;
  });
  // 可选：如果需要立即保存，可以在此调用接口，或者等到用户点击“确认”按钮
  console.log('排序已更新:', form.value.valueList);
}

// --- 第3层 tag 操作逻辑 ---
const inputValue = ref('')
const InputRef = ref(null)
// 记录当前正在编辑的规格组索引，-1 表示没有正在编辑的
const editingGroupIndex = ref(-1)


/**
 * 显示输入框
 */
const showInput = (groupIndex) => {
  editingGroupIndex.value = groupIndex;
  inputValue.value = '';

  nextTick(() => {
    if(InputRef.value){
      // 尝试直接调用 focus
      if (typeof InputRef.value.focus === 'function') {
        InputRef.value.focus();
      } 
      // 兼容某些版本或封装情况，可能需要访问 .input 或 .nativeElement
      else if (InputRef.value.input && typeof InputRef.value.input.focus === 'function') {
        InputRef.value.input.focus();
      }
      else if (InputRef.value.$el && typeof InputRef.value.$el.querySelector === 'function') {
         // 最后的手段：查找内部 input 元素
         const inputElem = InputRef.value.$el.querySelector('input');
         if(inputElem) inputElem.focus();
      }
    }
  
  })
}

/**
 * 确认输入
 */
const handleInputConfirm = (groupIndex) => {

  const val = inputValue.value.trim();

  // 1. 非空校验
  if (!val) {
    editingGroupIndex.value = -1;
    inputValue.value = '';
    return;
  }

  const currentList = form.value.valueList[groupIndex].attributeList;

  // 2. 重复性校验：检查当前规格组的 attributeList 中是否已存在相同名称
  const isDuplicate = currentList.some(item => item.attributeName === val);

  if (isDuplicate) {
    ElMessage.warning('该规格值已存在，请勿重复添加');
    // 可以选择保留输入框让用户修改，或者清空
    // 这里选择保留输入框焦点，方便用户修改
    nextTick(() => {
      if(InputRef.value) {
         // 尝试重新聚焦
         if (typeof InputRef.value.focus === 'function') InputRef.value.focus();
         else if (InputRef.value.input) InputRef.value.input.focus();
      }
    });
    return;
  }

  form.value.valueList[groupIndex].attributeList.push({
    id: undefined,
    templateId: undefined,
    attributeName: inputValue.value,
    sort: form.value.valueList[groupIndex].attributeList.length + 1
  })

  // if (inputValue.value) {
  //   form.value.valueList[groupIndex].attributeList.push({
  //     id: undefined,
  //     templateId: undefined,
  //     attributeName: inputValue.value,
  //     sort: form.value.valueList[groupIndex].attributeList.length + 1
  //   })
  // }
  editingGroupIndex.value = -1;
  inputValue.value = '';
}


/**
 * 删除第3层 tag
 * @param {Number} groupIndex 第2层索引
 * @param {Number} attrIndex 第3层索引
 */
const handleTagClose = (groupIndex, attrIndex) => {
  form.value.valueList[groupIndex].attributeList.splice(attrIndex, 1)
}

// 添加规格值 (AttributeList Item)
const addAttributeValue = (groupIndex) => {
  form.value.valueList[groupIndex].attributeList.push({
    id: undefined,
    templateId: undefined, // 对应 specGroup 的 ID
    attributeName: "",
    sort: 1
  })
}

// 删除规格值
const removeAttributeValue = (groupIndex, attrIndex) => {
  form.value.valueList[groupIndex].attributeList.splice(attrIndex, 1)
}

const rules = ref({
  categoryName: [{ required: true, message: '请输入分类名称' }],
  parentId: [{ required: true, message: "请选择父类" }]
})

const formRef = ref(null)
const initFormData = async (id) => {
  const res = await requestUtil.get("mall/goods/specification/template/" + id);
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
        initSortable();
      } else {
        form.value = {
          id: '-1',
          parentId: '0', // 根据需求可能需要调整，如果是顶级模板通常为0或空
          keyName: "",
          sort: 1,
          valueList: [] 
        }
      }
    }else{
      specListRefFlag.value = true;
      // 销毁旧实例
      if (sortableInstance) {
        sortableInstance.destroy();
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
      let result = await requestUtil.post("mall/goods/specification/template/update/template/attribute", form.value);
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
<style >

.description-box{
  box-sizing: border-box;
  padding: 20px;
}

.spec-list-container{
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.spec-group-box{
  padding-left: 2rem;
  box-sizing: border-box;
  display: flex;
  border: 1px solid #cbcbcba1;
  border-radius: 10px;
}

.spec-group-body{
  display: flex;
}

.attribute-list{
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  padding: 10px;
  box-sizing: border-box;
}

.sortable-ghost {
  opacity: 0.4;
  background-color: #f5f7fa;
  border: 1px dashed #409eff;
}

.drag-handle:hover {
  color: #409eff;
}

.card-ghost{
  width: 15%;
}

.card-fallback{
  box-shadow: 0 8px 24px rgba(24, 144, 255, 0.3);
  opacity: 0.9;
}
</style>
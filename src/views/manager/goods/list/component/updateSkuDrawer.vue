<template>
  <el-drawer :model-value="updateSkuDrawerVisible" title="编辑修改商品规格" size="80%">
    <el-form ref="specificationTemplateFormRef" :model="specificationTemplateForm" :rules="rules" label-width="120px">
      <el-form-item label="规格类型">
        <el-radio-group v-model="modelKind" @change="modelKindChange">
          <el-radio :value="'0'" border>自定义</el-radio>
          <el-radio :value="'1'" border>模板</el-radio>
        </el-radio-group>
        <div v-if="modelKind == '1'" style="margin-left: 20px;">
          <el-select v-model="specificationTemplateSelectedId" clearable filterable placeholder="请选择分类的模板" @change="getSpecificationTemplateSelectOption" style="width: 240px">
            <el-option v-for="item in specificationTemplateSelectList" :key="item.id" :label="item.keyName" :value="item.id"/>
          </el-select>
        </div>
      </el-form-item>
      <el-form-item v-if="modelKind == '0'" label="模板名称" prop="keyName">
        <div style="margin-left: 20px;">
          <el-input class="common-input"  placeholder="请输入自定义的模板名称..." style="max-width:240px" v-model="specificationTemplateForm.keyName" clearable></el-input>
        </div>
      </el-form-item>
      <el-divider content-position="left">规格模板</el-divider>
      <div>
        <div ref="specListRef" v-loading="specificationTemplateFlag" class="goods-spec-list-container"> 
          <!-- 2. 规格组列表 (valueList) -->
          <div v-for="(specGroup, groupIndex) in specificationTemplateForm.valueList" :key="specGroup.id || groupIndex" class="goods-spec-group-box">

            <div class="drag-handle" style="cursor: move; width: 30px; padding: 10px 5px; color: #909399;">
              <span>拖</span>
            </div>
            <div class="drag-list-container">
              <!-- 拖拽内容 -->
              <div style="flex: 1;">
                <div class="spec-group-body">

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
                      <el-input v-model="specGroup.keyName" style="width: 240px" disabled maxlength="32" placeholder="Please input" show-word-limit type="text"/>
                      <el-button type="danger" link @click="removeSpecGroup(groupIndex)">删除该规格组</el-button>
                    </div>
                  </el-space>

                </div>

                <div class="goods-spec-attribute-header">
                  <div class="goods-line-box"></div>
                  <!-- 3. 规格值列表 (attributeList) -->
                  <div class="goods-attribute-list">
                    <el-tag v-for="(attr, attrIndex) in specGroup.attributeList" :key="attrIndex" effect="plain" closable :disable-transitions="false" @close="handleTagClose(groupIndex, attrIndex)">
                      {{ attr.attributeName }}
                    </el-tag>

                    <el-input v-if="editingGroupIndex === groupIndex" ref="InputRef" v-model="inputValue" class="w-20" style="max-width: 200px;" size="small" maxlength="32" show-word-limit @keyup.enter="handleInputConfirm(groupIndex)" @blur="handleInputConfirm(groupIndex)" />
                    <el-button v-else link :disable="specGroupIndex === -1" size="small" @click="showInput(groupIndex)">
                      + 添加属性
                    </el-button>
                    
                  </div>
                </div>
                
              </div> 
            </div>
            
          </div>
        </div>
      </div>
    </el-form>
    <el-button type="primary" plain @click="addSpecGroup" style="max-width: 160px; margin-top: 10px; width: 100%;">添加新的规格组</el-button>
    <el-button type="primary" plain @click="handleSpecificationTemplateConfirm" style="max-width: 160px; margin-top: 10px; width: 100%;">更新规格组</el-button>
    <el-button plain @click="buildSkuTable" color="#626aef" :disabled="specificationTemplateForm.id == null || specificationTemplateForm.id == '-1'"  style="max-width: 160px; margin-top: 10px; width: 100%;">构建属性表格</el-button>
    <el-divider content-position="left">规格属性表格</el-divider>
    <el-row class="header">
      <el-button type="primary" @click="handleConfirm">保存规格</el-button>
      <el-popconfirm title="您确定批量删除这些商品规格吗？" @confirm="handleDelete(null)">
        <template #reference>
          <el-button class="common-double-border-btn" type="danger" :disabled="delBtnStatus">
            <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
          </el-button>
        </template>
        <el-button type="primary" @click="handleConfirm">保存规格</el-button>
      </el-popconfirm>
    </el-row>
    <!-- 标签信息 -->
      <el-table :data="skuTableData" stripe max-height="500" style="width: 100%"  @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column v-for="(specGroup, groupIndex) in skuTableColumns" :key="specGroup.id || groupIndex" :label="specGroup.keyName" min-width="120" align="center">
          <template v-slot="scope"> 
            <div v-for="(attributeIdx, idx) in scope.row.templateList[groupIndex].attributeList" :key="idx"  class="drawer-sku-cell-content">
              {{ attributeIdx.attributeName }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="imgUrl" label="规格图片" width="80" align="center" >
          <template v-slot="scope">
            <el-upload :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/GoodsCoverUpload')" 
              :show-file-list="false" :on-success="(res) => handleUploadSkuSuccess(res,scope.$index)" :before-upload="beforeAvatarUpload" >
              <el-image v-if="scope.row.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + scope.row.imgUrl" fit="cover" >
                <template #error>
                  <div class="image-slot">
                    <img src="@/assets/logo.png" width="50" height="50" />
                  </div>
                </template>
              </el-image>
              <el-tag v-else effect="dark">上传图片</el-tag>
            </el-upload>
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
  </el-drawer>
</template>
<script setup>
import { defineEmits, defineProps, ref, watch, computed , nextTick } from "vue"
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
    updateSkuDrawerVisible: {
      type: Boolean,
      default: false,
      required: true
    }
  }
)

const currentGoodId = ref('')

const headers = ref({
  token: store.getters.GET_TOKEN
})

/**
 * 获取拼接后的请求url
 * @param {String} path - 请求url
 */
const getUploadAction = (path) => {
  return getServerUrl() + path;
}

/**
 * 通用图片上传成功回调
 * @param {Object} res - 上传接口返回的结果
 * @param {Number} rowIndex - 当前上传的图片索引
 */
const handleUploadSkuSuccess = (res, rowIndex ) => {
  if (res.code == 200) {
    console.log("Upload index", rowIndex);
    // 假设后端返回结构为 { code: 200, data: { src: 'xxx.jpg' } } 
    // 请根据实际后端返回调整取值逻辑，如果是直接返回字符串则用 res.data
    const imgPath = res.data.src || res.data; 
    // 动态更新 skuTableData 中对应的字段
    
    skuTableData.value[rowIndex].imgUrl = imgPath;
    
    ElMessage.success("图片上传成功");
  } else {
    ElMessage.error(res.msg || "上传失败");
  }
}

/**
 * 通用图片上传前校验
 * @param {Object} file - 上传文件
 */
const beforeAvatarUpload = (file) => {
  const isJPG = file.type === 'image/jpeg'
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isJPG) {
    ElMessage.error('图片必须是jpg格式')
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过2M!')
  }
  return isJPG && isLt2M
}


// sku表单
const skuTableData = ref([]);

const skuTableDataFlag = ref(false)

/**
 * 构建 sku 表单
 */
const buildSkuTable = () =>{
  skuTableDataFlag.value = true;

  // 先校验规格名是否为空等基础逻辑
  if (specificationTemplateForm.value.valueList.length === 0) {
    ElMessage.warning("请至少添加一个规格组");
    skuTableDataFlag.value = false;
    return;
  }
  
  // 检查是否有规格组没有填写名称或没有属性
  const isValid = specificationTemplateForm.value.valueList.every(group => 
    group.keyName && group.keyName.trim() !== '' && group.attributeList.length > 0
  );

  if (!isValid) {
    ElMessage.warning("请完善所有规格组的名称和属性值");
    skuTableDataFlag.value = false;
    return;
  }

  const specList = specificationTemplateForm.value.valueList;

  // 例如: [['红', '蓝'], ['S', 'M']]
  const specValuesMatrix = specList.map(group => {
    return group.attributeList.map(attr => ({
      id: attr.id,          // 规格值ID (如果是新建的可能为 undefined)
      name: attr.attributeName, // 规格值名称
      keyName: group.keyName    // 所属规格组名 (方便后续调试或映射)
    }));
  });

  // 计算笛卡尔积
  const combinations = getCartesianProduct(specValuesMatrix);

  // 构建表格数据
  skuTableData.value = combinations.map((combo, index) => {
    const row = {
      id: index + 1, // 临时ID
      imgUrl: '', // 默认图片为空
      retailPrice: 0.00, // 默认售价
      marketPrice: 0.00, // 默认成本价
      underlinePrice: 0.00, // 默认划线价
      goodsNumber: 0, // 默认库存
      minSell: 1, // 默认起售数量
      attributeList: [],
    };

    // 将规格值动态绑定到行数据上
    // key 使用规格名 (例如: "颜色": "红")
    specList.forEach((specObj, groupIndex) => {
      const group = specList[groupIndex];
      // 确保 combo[groupIndex] 存在
      if (group && specObj) {
        row[group.keyName] = combo[groupIndex];
        row.attributeList.push(combo[groupIndex].id);
      }

    });

    return row;
  });

  skuTableDataFlag.value = false;
}

/**
 * 商品模板类型 0自定义 1 选择模板
 */
const modelKind = ref('0')


const specificationTemplateSelectList = ref([])

/**
 * 选择模板后 重置表单
 */
function modelKindChange (){
  if(modelKind.value == '0'){
    specificationTemplateForm.value.id = '-1';
    specificationTemplateForm.value.valueList = [];
  }
  if(modelKind.value == '1'){
    if (specificationTemplateSelectedId.value ){
      getSpecificationTemplateSelectOption();
    }
  }
}
/**
 * 初始化商品分类树
 */
const initSpecificationTemplateSelectList = async () => {
  const res = await requestUtil.get("mall/goods/specification/template/get/parent/option/list");
  let data = res.data;
  if (data.code == 200) {
    specificationTemplateSelectList.value = res.data.data.list;
  } else {
    ElMessage.error(res ? data.msg : "请求失败");
  }
}

/**
 * 选择的商品分类模板
 */
const specificationTemplateSelectedId = ref('')

const specificationTemplateForm = ref({
  id: '-1',
  parentId: '0',
  keyName: "",
  sort: 1,
  valueList: [] 
})

/**
 * 初始化 获取 商品设置的规格模板数据
 * @param id 商品id
 */
const initSpecificationTemplateSelectForm = async (id) => {
  try{
      specificationTemplateFlag.value = true;
      const res = await requestUtil.get("mall/goods/specification/template/sku/info/show/" + id);
      let data = res.data;
      if (data.code == 200) {
        specificationTemplateForm.value = res.data.data.vo;
      } else {
        ElMessage.error(data.msg);
      }
  }catch(e){
    ElMessage.error(e.message);
  }finally{
    specificationTemplateFlag.value = false;
  }
}


const specificationTemplateFlag = ref(false)

const getSpecificationTemplateSelectOption = async () => {
  if(specificationTemplateSelectedId.value){
    try{
        specificationTemplateFlag.value = true;
        let id = specificationTemplateSelectedId.value;
        const res = await requestUtil.get("mall/goods/specification/template/" + id);
        let data = res.data;
        if (data.code == 200) {
          specificationTemplateForm.value = res.data.data.vo;
        } else {
          ElMessage.error(data.msg);
        }
    }catch(e){
      ElMessage.error(e.message);
    }finally{
      specificationTemplateFlag.value = false;
    }
  }else{
    specificationTemplateForm.value.id = '-1';
    specificationTemplateForm.value.valueList = [];
  }
}



/**
 * 删除商品sku
 */
const delBtnStatus = ref(true)
const multipleSelection = ref([])

const handleSelectionChange = (selection) => {
  multipleSelection.value = selection;
  delBtnStatus.value = selection.length == 0;
}

/**
 * 删除 进入回收站
 * @param {*} id
 */
const handleDelete = async (id) => {
  var ids = []
  if (id) {
    // 单行
    ids.push(id)
  } else {
    // 批量删除,遍历
    multipleSelection.value.forEach(row => {
      ids.push(row.id)
    })
  }
  const res = await requestUtil.post("mall/goods/sku/delete/and/link/by/ids", ids)
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '删除执行成功!'
    })
    initSkuFormData(currentGoodId.value);
  } else {
    ElMessage({
      type: 'error',
      message: res.data.msg,
    })
  }
}

// --- 动态表单操作逻辑 ---
const specInputValue = ref('')
const specInputRef = ref(null)
// 记录当前正在编辑的规格组索引，-1 表示没有正在编辑的
const specGroupIndex = ref(-1)

// 添加规格组 (ValueList Item)
const addSpecGroup = () => {

  const newIndex = specificationTemplateForm.value.valueList.length;

  specificationTemplateForm.value.valueList.push({
    id: undefined, // 新增时暂无ID
    parentId: specificationTemplateForm.value.id === '-1' ? undefined : specificationTemplateForm.value.id, // 编辑时需关联模板ID，新增时可能由后端生成
    keyName: "",
    sort: specificationTemplateForm.value.valueList.length + 1,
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
  const group = specificationTemplateForm.value.valueList[index];
  if (!group.keyName || group.keyName.trim() === '') {
    ElMessage.warning('规格名不能为空');
    return;
  }
  // 2. 重复性检查
  const duplicate = specificationTemplateForm.value.valueList.some((item, idx) => {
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
  const group = specificationTemplateForm.value.valueList[index];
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
  specificationTemplateForm.value.valueList.splice(index, 1)
}

const specListRef = ref(null)
let sortableInstance = null;
/**
 * 是否初始化拖拽排序
 */
const initSortableFlag = ref(false)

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
      const items = specificationTemplateForm.value.valueList;
      // 2. 移动数组中的元素 (Sortable 已经改变了 DOM，我们需要同步数据)
      // 注意：Sortable 的 index 是从 0 开始的，且可能包含非数据节点，但因为我们只绑定了数据循环，通常是对应的
      // 为了安全，我们直接操作数组
      const movedItem = items.splice(oldIndex, 1)[0];
      items.splice(newIndex, 0, movedItem);

      // 3. 重新计算所有项的 sort 值
      updateSortValues();
    }
  });

  initSortableFlag.value = true;
}

// 更新 sort 字段
const updateSortValues = () => {
  specificationTemplateForm.value.valueList.forEach((item, index) => {
    item.sort = index + 1;
  });
  console.log('排序已更新:');
  specificationTemplateForm.value.valueList.forEach(function(item) {
    console.log(item);
  });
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
  const currentList = specificationTemplateForm.value.valueList[groupIndex].attributeList;
  // 2. 重复性校验：检查当前规格组的 attributeList 中是否已存在相同名称
  const isDuplicate = currentList.some(item => item.attributeName === val);

  if (isDuplicate) {
    ElMessage.warning('该规格值已存在，请勿重复添加');
    nextTick(() => {
      if(InputRef.value) {
         // 尝试重新聚焦
         if (typeof InputRef.value.focus === 'function') InputRef.value.focus();
         else if (InputRef.value.input) InputRef.value.input.focus();
      }
    });
    return;
  }

  specificationTemplateForm.value.valueList[groupIndex].attributeList.push({
    id: undefined,
    templateId: undefined,
    attributeName: inputValue.value,
    sort: specificationTemplateForm.value.valueList[groupIndex].attributeList.length + 1
  })

  editingGroupIndex.value = -1;
  inputValue.value = '';
}

/**
 * 删除第3层 tag
 * @param {Number} groupIndex 第2层索引
 * @param {Number} attrIndex 第3层索引
 */
const handleTagClose = (groupIndex, attrIndex) => {
  specificationTemplateForm.value.valueList[groupIndex].attributeList.splice(attrIndex, 1)
}

/**
 * specificationTemplateForm 校验规则
 */
const rules = ref({
  keyName: [{ required: true, message: '请输入自定义模板名称', trigger: 'blur' }],
})

const specificationTemplateFormRef = ref(null)
/**
 * 校验sku是否使用之后，保存 规格模板
 */
const handleSpecificationTemplateConfirm = () => {
  specificationTemplateFormRef.value.validate(async (valid) => {
    if (valid) {
      console.log("current tem:"+ JSON.stringify(specificationTemplateForm.value));
      // let result = await requestUtil.post("mall/goods/specification/template/check/and/update/template/attribute", specificationTemplateForm.value);
      // let data = result.data;
      // if (data.code == 200) {
      //   ElMessage.success("保存 规格模板执行成功！")
      // } else {
      //   ElMessage.error(data.msg);
      // }
    } else {
      console.log("fail")
    }
  })
}

const currentPane = ref('0')

const queryForm = ref({
  query: '',
  startTime: '',
  endTime: '',
  pageNum: 1,
  pageSize: 5
})

// 新增：计算属性，从第一行数据提取列定义
const skuTableColumns = computed(() => {
  if (skuTableData.value && skuTableData.value.length > 0) {
    return skuTableData.value[0].templateList || [];
  }
  return [];
});

/**
 * 根据商品id获取规格列表
 * @param id 商品id
 */
const initSkuFormData = async (id) => {
  const res = await requestUtil.post("mall/goods/sku/get/vo/list/by/" + id);
  let data = res.data;
  if (data.code == 200) {
    skuTableData.value = res.data.data.list;
  } else {
    ElMessage.error(data.msg);
  }
}

/**
 * 监听 规格样式
 */
watch(() => specificationTemplateForm.value.valueList, () => {
  if(specificationTemplateForm.value.valueList){
    //  判断是否init ，不需要重复 init
    if(!initSortableFlag.value){
      nextTick(() => {
        initSortable();
      })
    } 
  }
}, { deep: true });

/**
 * 监听 抽屉绑定的展示
 */
watch(
  () => props.updateSkuDrawerVisible,
  () => {
    let goodsId = props.id;
    currentGoodId.value = goodsId;
    
    queryForm.value.query = goodsId;
    currentPane.value = '0';

    if(props.updateSkuDrawerVisible){
      if (goodsId != -1) {
        initSkuFormData(goodsId);
        initSpecificationTemplateSelectForm(goodsId);
        initSpecificationTemplateSelectList();
      } else {
      }  
    }else{
      initSortableFlag.value = false;
      if (sortableInstance) {
        console.log('onUnmounted 销毁拖拽排序');
        sortableInstance.destroy();
      }
    }
  }
)



const emits = defineEmits(['update:updateSkuDrawerVisible'])
const handleClose = () => {
  emits('update:updateSkuDrawerVisible', false)
}
const size = ref('default')
const blockMargin = computed(() => {
  const marginMap = {
    large: '32px',
    default: '28px',
    small: '24px',
  }
  return {
    marginTop: marginMap[size.value] || marginMap.default,
  }
})
</script>
<style >
.header {
  padding: 10px 20px;
  background-color: #fff;
  box-sizing: border-box;
  border-radius: 10px;
  margin-bottom: 16px;
  display: flex;
  gap: 10px;
}

.add-goods-tabs{
  background-color: white;
  padding: 10px 20px 5px 20px;
  box-sizing: border-box;
  border-radius: 10px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
}

.goods-spec-list-container{
  display: flex;
  flex-direction: column;
  padding: 0 20px;
  box-sizing: border-box;
  gap: 10px;
  border-radius: 20px;
}

.goods-spec-group-box{
  display: flex;
  padding: 10px 10px;
  position: relative;
  background-color: #fafafa;
  -webkit-transition: all 0.1s;
  transition: all 0.1s;
}

.goods-line-box{
  width: 30px;
  height: 45px;
  border-radius: 6px;
  border-left: 2px solid #dcdfe6;
  border-bottom: 2px solid #dcdfe6;
}

.goods-spec-attribute-header{
  display: flex;
  flex-direction: row;
  padding-left: 20px;
}

.goods-attribute-list{
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-height: 90px;
}

</style>
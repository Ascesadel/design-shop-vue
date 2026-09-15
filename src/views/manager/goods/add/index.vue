<template>
  <div class="app-container">
    <!--搜索框-->
    <el-row class="header">
      <el-page-header @back="goBack">
        <template #content>
          <span class="text-large font-600 mr-3"> 添加商品 </span>
        </template>
      </el-page-header>
    </el-row>

    <el-tabs v-model="tabsFlag" class="add-goods-tabs">
      <el-tab-pane label="商品信息" :name="'0'">
        <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
          <el-form-item label="商品编号" prop="goodsSn">
            <el-input disabled style="max-width:240px" v-model="form.goodsSn" />
          </el-form-item>
          <el-form-item label="商品名称" prop="goodName">
            <el-input style="max-width:240px" v-model="form.goodName" />
          </el-form-item>

          <el-form-item label="商品封面" prop="imgUrl">
            <el-upload :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/GoodsCoverUpload')" 
                :show-file-list="false" :on-success="(res) => handleUploadSuccess(res, 'imgUrl')":before-upload="beforeAvatarUpload">
                    <el-image v-if="form.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + form.imgUrl" fit="cover" >
                      <template #error>
                        <div class="image-slot">
                          <img src="@/assets/logo.png" width="50" height="50" />
                        </div>
                      </template>
                    </el-image>
                    <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
            </el-upload>
          </el-form-item>

          <el-form-item label="商品关键词" prop="keywords">
            <el-input style="max-width:240px" v-model="form.keywords" />
          </el-form-item>

          <el-form-item label="商品关键词" prop="categoryId">
            <el-cascader
              v-model="selectedCategoryPath"
              :options="categoryTreeList"
              :props="{ value: 'id', label: 'categoryName', children: 'children' , checkStrictly: false}"
              clearable
              :show-all-levels="false"
              placeholder="请选择分类"
              style="width: 240px"
              @change="handleCascaderChange"
            />
          </el-form-item>

          <el-form-item label="排序" prop="sort">
            <el-input-number v-model="form.sort" :min="1" />
          </el-form-item>

          <el-form-item label="展示图片" prop="listPicUrl">
            <el-upload :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/GoodsCoverUpload')" 
                :show-file-list="true" :on-success="(res) => handleMultiUploadSuccess(res)" :on-remove="handleRemove" :before-upload="beforeAvatarUpload" list-type="picture-card">
                    <el-tag effect="dark">上传图片</el-tag>
            </el-upload>
          </el-form-item>

          <el-form-item label="上架状态" prop="isOnSale">
            <el-radio-group disabled v-model="form.isOnSale">
              <el-radio :value="'0'">下架状态</el-radio>
              <el-radio :value="'1'">上架状态</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="审核状态" prop="auditStatus">
            <el-select v-model="form.auditStatus" placeholder="请选择审核状态" style="width: 240px">
              <el-option label="待审核" :value="'0'"/>
              <el-option label="通过" :value="'1'"/>
              <el-option label="不通过" :value="'2'"/>
            </el-select>
          </el-form-item>
          <el-form-item >
            <div>
              <span class="dialog-footer">
                <el-button type="primary" @click="handlePanechange('1')">下一步</el-button>
              </span>
            </div>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="规格库存" :name="'1'">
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
          <el-divider content-position="left">规格属性模板</el-divider>
          <div >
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

              <el-button type="primary" plain @click="addSpecGroup" style="max-width: 160px; margin-top: 10px; width: 100%;">添加新的规格组</el-button>
              <el-button type="primary" plain @click="handleSpecificationTemplateConfirm" style="max-width: 160px; margin-top: 10px; width: 100%;">保存规格组</el-button>
              <el-button plain @click="buildSkuTable" color="#626aef" :disabled="specificationTemplateForm.id == null || specificationTemplateForm.id == '-1'"  style="max-width: 160px; margin-top: 10px; width: 100%;">构建属性表格</el-button>
          </div>
          <el-divider content-position="left">规格属性表格</el-divider>
          <div v-loading="skuTableDataFlag">
            <el-table :data="skuTableData" stripe max-height="500" style="width: 100%">
              <el-table-column v-for="(specGroup, groupIndex) in specificationTemplateForm.valueList" :key="groupIndex" :label="specGroup.keyName" min-width="120" align="center">
                <template #default="scope">
                  <div class="spec-cell-content">
                    {{ scope.row[specGroup.keyName].name }}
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
          </div>
        </el-form>
        <el-divider ></el-divider>
          <div>
            <span class="dialog-footer">
              <el-button type="primary" @click="handlePanechange('0')">上一步</el-button>
              <el-button type="primary" @click="handlePanechange('2')">下一步</el-button>
            </span>
          </div>
      </el-tab-pane>
      <el-tab-pane label="商品详情" :name="'2'">
        <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
          <el-form-item label="商品详情" prop="goodsDesc">
            <editor v-model="form.goodsDesc" :modelUrl="modelUrl" />
          </el-form-item>
          <el-form-item >
            <div>
              <span class="dialog-footer">
                <el-button type="primary" @click="handlePanechange('1')">上一步</el-button>
                <el-button type="primary" @click="handlePanechange('3')">下一步</el-button>
              </span>
            </div>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="其他设置" :name="'3'">
        <div>
            <span class="dialog-footer">
              <el-button type="primary" @click="handlePanechange('2')">上一步</el-button>
              <el-button type="primary" @click="handleConfirm">提交</el-button>
            </span>
          </div>
      </el-tab-pane>
    </el-tabs>

  </div>
  <Dialog v-model="dialogVisible" :dialogVisible="dialogVisible" :id="id" :dialogTitle="dialogTitle" @initList="initList" />
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, onMounted, nextTick, onUnmounted} from 'vue';
import Icon from "@/components/Icon.vue";
import Dialog from './component/dialog.vue';
import { ElMessage } from 'element-plus';
import store from '@/store';
import { useRouter } from 'vue-router';
import editor from '@/components/editor.vue';
import Sortable from 'sortablejs';

const router = useRouter();
/**
 * 返回
 */
const goBack = () => {
  router.back();
}

const tabsFlag = ref('0');

const form = ref({
  id: '-1',
  goodsSn: "",
  goodName: "",
  categoryId: "",
  imgUrl: "",
  keywords: "",
  sort: "",
  listPicUrl: "",
  isOnSale: '0',
  auditStatus: '0',
  goodsDesc: "",
  skuList:[]
})

const rules = ref({
  reviewStatus: [{ required: true, message: '请选择审核状态' }],
  reviewReason: [{ required: true, message: "请输入审核原因" }]
})
const formRef = ref(null)

const categoryTreeList = ref([])
/**
 * 初始化商品分类树
 */
const initCategoryTreeList = async () => {
  const res = await requestUtil.get("mall/category/get/tree/option/list");
  let data = res.data;
  if (data.code == 200) {
    categoryTreeList.value = res.data.data.list;
  } else {
    ElMessage.error(res ? data.msg : "请求失败");
  }
}

const selectedCategoryPath = ref([]); // 用于绑定 cascader 的值，通常是 [parentId, childId] 或 [parentId]

const handleCascaderChange = (value) => {
  // value 是选中的节点 ID 数组，例如 [1, 2] 表示选了父级1和子级2
  if (value && value.length > 0) {
    if (value.length === 1) {
      // 只选了一级
      form.value.categoryId = '';
    } else if (value.length === 2) {
      // 选了二级
      form.value.categoryId = value[1];
    }
  } else {
    // 清空
    form.value.categoryId = '';
  }
};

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
 * @param {String} field - 需要更新的 form 中的字段名 (例如 'idCardFront', 'imgUrl')
 */
const handleUploadSuccess = (res, field) => {
  if (res.code == 200) {
    // 假设后端返回结构为 { code: 200, data: { src: 'xxx.jpg' } } 
    // 请根据实际后端返回调整取值逻辑，如果是直接返回字符串则用 res.data
    const imgPath = res.data.src || res.data; 
    
    // 动态更新 form 中对应的字段
    // 如果后端返回的是相对路径，可能需要拼接 getServerUrl()，这里先存原始值或完整URL
    // 建议：如果后端只返回文件名，这里存文件名；如果返回完整URL，存URL。
    // 为了回显方便，通常存后端返回的相对路径，前端展示时再拼接，或者存完整URL。
    // 这里假设我们存相对路径，展示时再拼接（参考下面的 template 修改）
    form.value[field] = imgPath;
    
    ElMessage.success("图片上传成功");
  } else {
    ElMessage.error(res.msg || "上传失败");
  }
}

/**
 * 通用图片上传成功回调 (listPicUrl 存储集合)
 * @param {Object} res - 上传接口返回的结果
 */
const handleMultiUploadSuccess = (res) => {
  if (res.code == 200) {
    const imgPath = res.data.src || res.data;
    if (form.value.listPicUrl) {
      form.value.listPicUrl += ',' + imgPath;
    } else {
      form.value.listPicUrl = imgPath;
    }
    ElMessage.success("图片上传成功");
  } else {
    ElMessage.error(res.msg || "上传失败");
  }
}


const handleRemove = (file, fileList) => {
  // 提取所有有效的图片路径
  const urls = fileList.map(f => {
    // 情况A：刚上传成功的，数据在 f.response 中
    if (f.response && f.response.code === 200) {
       return f.response.data.src || f.response.data;
    }
    // 情况B：已经存在于列表中的（比如回显的），通常在 f.url 中
    if (f.url) {
       // 如果 f.url 是完整路径，去掉前缀存入库（根据你后端需求调整）
       return f.url.replace(getServerUrl(), '');
    }
    return '';
  }).filter(u => u); // 过滤空字符串

  form.value.listPicUrl = urls.join(',');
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

const modelUrl = ref('/common/upload/img')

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
}

// 更新 sort 字段
const updateSortValues = () => {
  specificationTemplateForm.value.valueList.forEach((item, index) => {
    item.sort = index + 1;
  });
  // 可选：如果需要立即保存，可以在此调用接口，或者等到用户点击“确认”按钮
  console.log('排序已更新:');
  // specificationTemplateForm.value.valueList.forEach(function(item) {
  //   console.log(item);
  // });
  // specificationTemplateForm.value.valueList = [... specificationTemplateForm.value.valueList]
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

const specificationTemplateFormRef = ref(null)
/**
 * 校验sku是否使用之后，保存 规格模板
 */
const handleSpecificationTemplateConfirm = () => {
  specificationTemplateFormRef.value.validate(async (valid) => {
    if (valid) {
      if(modelKind.value == '1'){
        specificationTemplateForm.value.id = null;
      }
      let result = await requestUtil.post("mall/goods/specification/template/check/and/update/template/attribute", specificationTemplateForm.value);
      let data = result.data;
      if (data.code == 200) {
        ElMessage.success("保存 规格模板执行成功！")
      } else {
        ElMessage.error(data.msg);
      }
    } else {
      console.log("fail")
    }
  })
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
 * 辅助函数：计算多个数组的笛卡尔积
 * @param {Array<Array>} arrays - 二维数组，例如 [['红','蓝'], ['S','M']]
 * @returns {Array<Array>} - 组合后的二维数组，例如 [['红','S'], ['红','M'], ['蓝','S'], ['蓝','M']]
 */
const getCartesianProduct = (arrays) => {
  if (!arrays || arrays.length === 0) return [];
  
  return arrays.reduce((acc, curr) => {
    if (acc.length === 0) {
      // 第一次迭代，直接返回当前数组的每个元素作为子数组
      return curr.map(item => [item]);
    }
    
    // 后续迭代，将现有组合与当前数组的元素进行拼接
    return acc.flatMap(a => curr.map(b => [...a, b]));
  }, []);
};


const handlePanechange = (step) => {
  tabsFlag.value = step;
}


const handleConfirm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      form.value.skuList = skuTableData.value;
      // console.log(form.value);
      // console.log("--------");
      // console.log(JSON.stringify(form.value.skuList));
      let result = await requestUtil.post("mall/goods/build/add", form.value);
      let data = result.data;
      if (data.code == 200) {
        ElMessage.success("执行成功！")
        router.push({
          path: '/goods/list',
        });
      } else {
        ElMessage.error(data.msg);
      }
    } else {
      console.log("fail")
    }
  })
}

onMounted(() => {
  initCategoryTreeList();
  initSpecificationTemplateSelectList();
  initSortable();
});

onUnmounted(() => {
  if (sortableInstance) {
    console.log('onUnmounted 销毁拖拽排序');
    sortableInstance.destroy();
  }
});

</script>
<style scoped>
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
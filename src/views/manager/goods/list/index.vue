<template>
  <div class="app-container">
    <!--搜索框-->
    <el-row class="header">
      <el-col :span="7">
        <span>商品名称：</span>
        <el-input class="common-input" placeholder="请输入商品名称..." style="max-width:240px" v-model="queryForm.goodName" clearable></el-input>
      </el-col>
      <el-col :span="7">
        <span>审核状态：</span>
        <el-select v-model="queryForm.auditStatus" clearable placeholder="请选择审核状态" style="width: 240px">
          <el-option label="待审核" :value="'0'"/>
          <el-option label="通过" :value="'1'"/>
          <el-option label="不通过" :value="'2'"/>
        </el-select>
      </el-col>
      <el-col :span="7">
        <span>上架状态：</span>
        <el-select v-model="queryForm.auditStatus" placeholder="请选择审核状态" style="width: 240px">
          <el-option label="上架" :value="'0'"/>
          <el-option label="下架" :value="'1'"/>
        </el-select>
      </el-col>
      <el-col :span="7">
        <span>商品分类：</span>
        <el-cascader
          v-model="selectedCategoryPath"
          :options="categoryTreeList"
          :props="{ value: 'id', label: 'categoryName', children: 'children' , checkStrictly: true, checkOnClickNode: true}"
          clearable
          :show-all-levels="false"
          placeholder="请选择分类"
          style="width: 240px"
          @change="handleCascaderChange"
        />
      </el-col>
      <el-button class="common-double-border-btn" type="primary" @click="initList">
        <Icon :iconHref="'#icon-sousuotianchong-copy'" />&nbsp;&nbsp;搜索
      </el-button>
      <el-button class="common-double-border-btn" type="success" @click="handleAdd">
        <Icon :iconHref="'#icon-sousuotianchong-copy'" />&nbsp;&nbsp;新增
      </el-button>
    </el-row>

    <el-tabs v-model="queryForm.isDelete" type="border-card" @tab-change="handlePaneClick">
      <el-tab-pane label="出售中的商品" :name="'0'">
        <el-row class="header">
          <el-popconfirm title="您确定批量删除这些商品信息吗？会进入回收站。" @confirm="handleDelete(null)">
            <template #reference>
              <el-button class="common-double-border-btn" type="danger" :disabled="delBtnStatus">
                <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
              </el-button>
            </template>
          </el-popconfirm>
        </el-row>
        <el-table :data="tableData" stripe max-height="500" style="width: 100%" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" />
          <el-table-column prop="imgUrl" label="商品图片" width="80" align="center" >
            <template v-slot="scope">
              <el-image style="width: 50px; height: 50px;" :src="getServerUrl() + scope.row.imgUrl"
                fit="cover" :preview-src-list="[getServerUrl() + scope.row.imgUrl]" preview-teleported >
                <template #error>
                  <div class="image-slot">
                    <img src="@/assets/logo.png" width="50" height="50" />
                  </div>
                </template>
              </el-image>
            </template>
          </el-table-column>
          <el-table-column prop="goodName" label="名称" show-overflow-tooltip width="100" align="center" />
          <el-table-column prop="keywords" label="关键词" width="200" show-overflow-tooltip min-width="200" align="center" />
          <el-table-column prop="goodsDesc" label="商品描述" show-overflow-tooltip width="300" min-width="300" align="center" />
          <el-table-column prop="goodsNumber" label="库存" show-overflow-tooltip width="100" align="center"  />
          <el-table-column prop="sort" label="排序" show-overflow-tooltip width="100" align="center"  />
          <el-table-column prop="sales" label="销量" show-overflow-tooltip width="100" align="center"  />
          <el-table-column prop="auditStatus" label="审核状态" width="200" show-overflow-tooltip min-width="200" align="center">
            <template v-slot="scope">
              <el-select disabled v-model="scope.row.auditStatus" placeholder="请选择审核状态" style="width: 180px">
                  <el-option label="待审核" :value="'0'"/>
                  <el-option label="通过" :value="'1'"/>
                  <el-option label="不通过" :value="'2'"/>
                </el-select>
            </template>  
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" show-overflow-tooltip width="200" min-width="200" align="center" />
          <el-table-column prop="isOnSale" label="是否上架" width="180" fixed="right" min-width="180" align="center">
            <template v-slot="scope">
              <el-switch v-model="scope.row.isOnSale" inline-prompt active-text="上架" inactive-text="下架" :loading="isLoading(scope.row.id)" :before-change="() => onSaleChangeHandle(scope.row)"  :active-value="'0'" :inactive-value="'1'"/>
            </template>  
          </el-table-column>
          <el-table-column prop="action" label="操作" width="420" min-width="420" fixed="right" align="center" >
            <template v-slot="scope">
              <el-button type="info" text @click="handleDrawerValue(scope.row.id)">
                详情
              </el-button>
              <el-button type="primary" text @click="handleDialogValue(scope.row.id)">
                编辑
              </el-button>
              <el-button type="primary" text @click="handleSkuDialogValue(scope.row.id)">
                编辑价格
              </el-button>
              <el-button type="warning" text @click="handleUpdateSkuDrawerValue(scope.row.id)">
                编辑规格
              </el-button>
              <el-popconfirm title="您确定要删除这条商品吗？" @confirm="handleDelete(scope.row.id)">
                <template #reference>
                  <el-button type="danger" text>
                   删除
                  </el-button>
                </template>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination v-model:currentPage="queryForm.pageNum" v-model:page-size="queryForm.pageSize" :page-sizes="[15, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange" />
      </el-tab-pane>
      <el-tab-pane label="回收站的商品" :name="'1'">
        <el-row class="header">
          <el-popconfirm title="您确定批量恢复这些商品信息吗？。" @confirm="handleRestores(null)">
            <template #reference>
              <el-button class="common-double-border-btn" type="primary" :disabled="delBtnStatus">
                <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量恢复
              </el-button>
            </template>
          </el-popconfirm>
          <el-popconfirm title="您确定彻底删除这些商品信息吗？其他规格也会删除。" @confirm="handlePhysicalDelete(null)">
            <template #reference>
              <el-button class="common-double-border-btn" type="danger" :disabled="delBtnStatus">
                <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;彻底删除
              </el-button>
            </template>
          </el-popconfirm>
        </el-row>
        <el-table :data="tableData" stripe max-height="500" style="width: 100%" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" />
          <el-table-column prop="imgUrl" label="商品图片" width="80" align="center" >
            <template v-slot="scope">
              <el-image style="width: 50px; height: 50px;" :src="getServerUrl() + scope.row.imgUrl"
                fit="cover" :preview-src-list="[getServerUrl() + scope.row.imgUrl]" preview-teleported >
                <template #error>
                  <div class="image-slot">
                    <img src="@/assets/logo.png" width="50" height="50" />
                  </div>
                </template>
              </el-image>
            </template>
          </el-table-column>
          <el-table-column prop="goodName" label="名称" show-overflow-tooltip width="100" align="center" />
          <el-table-column prop="keywords" label="关键词" width="200" show-overflow-tooltip min-width="200" align="center" />
          <el-table-column prop="goodsDesc" label="商品描述" show-overflow-tooltip width="300" min-width="300" align="center" />
          <el-table-column prop="goodsNumber" label="库存" show-overflow-tooltip width="100" align="center"  />
          <el-table-column prop="sort" label="排序" show-overflow-tooltip width="100" align="center"  />
          <el-table-column prop="sales" label="销量" show-overflow-tooltip width="100" align="center"  />
          <el-table-column prop="auditStatus" label="审核状态" width="200" show-overflow-tooltip min-width="200" align="center">
            <template v-slot="scope">
              <el-select disabled v-model="scope.row.auditStatus" placeholder="请选择审核状态" style="width: 180px">
                  <el-option label="待审核" :value="'0'"/>
                  <el-option label="通过" :value="'1'"/>
                  <el-option label="不通过" :value="'2'"/>
                </el-select>
            </template>  
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" show-overflow-tooltip width="200" min-width="200" align="center" />
          <el-table-column prop="action" label="操作" width="350" min-width="350" fixed="right" align="center" >
            <template v-slot="scope">
              <el-button type="primary" text @click="handleDrawerValue(scope.row.id)">
                详情
              </el-button>
              <el-button type="primary" text @click="handleRestores(scope.row.id)">
                恢复
              </el-button>
              <el-popconfirm title="您确定要彻底删除这条商品吗？" @confirm="handlePhysicalDelete(scope.row.id)">
                <template #reference>
                  <el-button type="danger">
                    <Icon :iconHref="'#icon-shanchu-copy'" />
                  </el-button>
                </template>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

  </div>
  <Dialog v-model="dialogVisible" :dialogVisible="dialogVisible" :id="id" :dialogTitle="dialogTitle" @initList="initList" />
  <InfoDrawer v-model="infoDrawerVisible" :infoDrawerVisible="infoDrawerVisible" :id="id" />
  <SkuDialog v-model="skuDialogVisible" :skuDialogVisible="skuDialogVisible" :id="id" @initList="initList"/>
  <updateDrawer v-model="updateSkuDrawerVisible" :updateSkuDrawerVisible="updateSkuDrawerVisible" :id="id"/>
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, onMounted} from 'vue';
import Icon from "@/components/Icon.vue";
import Dialog from './component/dialog.vue';
import InfoDrawer from './component/infoDrawer.vue';
import SkuDialog from './component/skuDialog.vue';
import updateDrawer from './component/updateSkuDrawer.vue';
import { ElMessage } from 'element-plus';
import store from '@/store';
import { useRouter } from 'vue-router';

const tableData = ref([]);
const total = ref(0)
const queryForm = ref({
  goodName: '',
  isDelete: '0',
  parentCategoryId: '',
  categoryId: '',
  isOnSale:'',
  auditStatus: '',
  pageNum: 1,
  pageSize: 15
})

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
      queryForm.value.parentCategoryId = value[0];
      queryForm.value.categoryId = '';
    } else if (value.length === 2) {
      // 选了二级
      queryForm.value.parentCategoryId = '';
      queryForm.value.categoryId = value[1];
    }
  } else {
    // 清空
    queryForm.value.parentCategoryId = '';
    queryForm.value.categoryId = '';
  }
};


const handlePaneClick = (tab, event) => {
  queryForm.value.pageNum = 1;
  queryForm.value.pageSize = 15;
  initList();
}

/**
 * 分页查询
 */
const initList = async () => {
  const res = await requestUtil.post("mall/goods/list", queryForm.value);
  let data = res.data;
  if (data.code == 200) {
    tableData.value = res.data.data.list.records;
    total.value = res.data.data.list.total;
  } else {
    ElMessage.error(res ? data.msg : "请求失败");
  }
}
const handleSizeChange = (pageSize) => {
  queryForm.value.pageNum = 1;
  queryForm.value.pageSize = pageSize;
  initList()
}
const handleCurrentChange = (pageNum) => {
  queryForm.value.pageNum = pageNum;
  initList()
}

const dialogVisible = ref(false)
const dialogTitle = ref("")
const id = ref(-1)

const delBtnStatus = ref(true)
const multipleSelection = ref([])

const handleDialogValue = (userId) => {
  if (userId) {
    id.value = userId;
    dialogTitle.value = "商品基本信息修改"
  } else {
    id.value = -1;
    dialogTitle.value = "商品基本信息新增"
  }
  dialogVisible.value = true
}

/**
 * 编辑规格 打开 dialog
 */
const skuDialogVisible = ref(false)

const handleSkuDialogValue = (goodsId) => {
  id.value = goodsId;
  skuDialogVisible.value = true
}

/**
 * 商品详情信息 打开 drawer
 */
const infoDrawerVisible = ref(false)

const handleDrawerValue = (currentId) => {
  id.value = currentId;
  infoDrawerVisible.value = true
}

/**
 * 商品规格列表打开 drawer
 */
const updateSkuDrawerVisible = ref(false)

const handleUpdateSkuDrawerValue = (currentId) => {
  id.value = currentId;
  updateSkuDrawerVisible.value = true
}



const handleSelectionChange = (selection) => {
  console.log("勾选了")
  console.log(selection)
  multipleSelection.value = selection;
  delBtnStatus.value = selection.length == 0;
}


const router = useRouter();

/**
 * 新增商品 - 跳转到新增页面
 */
const handleAdd = () => {
  // 假设新增页面的路由路径是 /manager/goods/add
  // 如果需要传参，例如 id=0 表示新增，或者不传参
  router.push({
    path: '/goods/add',
  });
};


// 用于存储正在加载的行 ID 的集合
const loadingIds = ref(new Set());
/**
 * 是否显示 开关的加载动画
 */
const isLoading = (id) => {
  return loadingIds.value.has(id);
};

const onSaleChangeForm = ref({
  id: '',
  isOnSale: '',
  kind: '0'
})

/*
 * 状态切换 (管理员专用)
 * @param {*} row 当前一行
 */
const onSaleChangeHandle = async (row) => {

  // 1. 开启加载状态：将当前行 ID 加入加载集合
  loadingIds.value.add(row.id);
  
  // 记录开始时间
  const startTime = Date.now();
  const minDuration = 2000; // 最小持续时间 2000ms

  return new Promise(async (resolve, reject) => {
    try {
        // 2. 发起 Axios 请求
        onSaleChangeForm.value.id = row.id;
        onSaleChangeForm.value.isOnSale = row.isShow;
        const res = await requestUtil.post("mall/goods/update/on/sale", onSaleChangeForm.value);
        if (res.data.code == 200) {
          ElMessage.success('更新成功');
          resolve(true);
        } else {
          ElMessage.error(res.data.msg || '更新状态失败');
          // 失败，回滚 row.isShow 的值
          reject(new Error(res.data.msg));
        }
      } catch (error) {
        console.error(error);
        ElMessage.error('网络请求异常');
        // 可选：回滚状态
        reject(error);
      } finally {
        // 3. 计算剩余需要等待的时间
        const elapsedTime = Date.now() - startTime;
        const remainingTime = Math.max(0, minDuration - elapsedTime);

        // 4. 等待剩余时间（如果请求耗时超过2s，remainingTime为0，立即执行）
        await new Promise(resolve => setTimeout(resolve, remainingTime));

        // 5. 关闭加载状态：从集合中移除当前行 ID
        loadingIds.value.delete(row.id);
        
        // 强制触发视图更新（因为 Set 的修改可能不会自动触发 Vue 的响应式更新，具体取决于 Vue 版本和实现）
        // 更稳妥的方式是使用一个新的 Set 或者使用 ref({}) 对象
        loadingIds.value = new Set(loadingIds.value);
      }
  });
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
  const res = await requestUtil.post("mall/goods/recycle", ids)
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '删除执行成功!'
    })
    initList();
  } else {
    ElMessage({
      type: 'error',
      message: res.data.msg,
    })
  }
}


/**
 * 恢复
 * @param {*} id
 */
const handleRestores = async (id) => {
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
  const res = await requestUtil.post("mall/goods/restores", ids)
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '恢复执行成功!'
    })
    initList();
  } else {
    ElMessage({
      type: 'error',
      message: res.data.msg,
    })
  }
}

/**
 * 彻底删除
 * @param {*} id
 */
const handlePhysicalDelete = async (id) => {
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
  const res = await requestUtil.post("mall/goods/physical/delete", ids)
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '彻底删除执行成功!'
    })
    initList();
  } else {
    ElMessage({
      type: 'error',
      message: res.data.msg,
    })
  }
}


onMounted(() => {
  initList();
  initCategoryTreeList();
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

.el-pagination {
  float: right;
  padding: 20px;
  box-sizing: border-box;
}

.el-table th.el-table__cell {
  word-break: break-word;
  background-color: #f8f8f9 !important;
  color: #515a6e;
  height: 40px;
  font-size: 13px;
}

.el-tag--small {
  margin-left: 5px;
}
</style>
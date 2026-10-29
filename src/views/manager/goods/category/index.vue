<template>
  <div class="goods-category-container">
    <SearchForm v-model="queryParams" @query="initList">
      <SearchItem label="分类状态">
        <el-select v-model="queryForm.isShow" clearable placeholder="请选择分类状态">
          <el-option label="显示" :value="'1'" />
          <el-option label="隐藏" :value="'0'" />
        </el-select>
      </SearchItem>
      <SearchItem label="分类名称">
        <el-input class="common-input" placeholder="请输入分类名称..." v-model="queryForm.categoryName" clearable></el-input>
      </SearchItem>
      <SearchItem >
        <el-button class="common-double-border-btn" type="success" @click="handleDialogValue()">
          <Icon :iconHref="'#icon-xinjian'" />&nbsp;&nbsp;新增
        </el-button>
      </SearchItem>
      <SearchItem >
        <el-popconfirm title="您确定批量删除这些商品分类吗？" @confirm="handleDelete(null)">
          <template #reference>
            <el-button class="common-double-border-btn" type="danger" :disabled="delBtnStatus">
              <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
            </el-button>
          </template>
        </el-popconfirm>
      </SearchItem>
    </SearchForm>

    <el-table :data="tableData" stripe max-height="500" style="width: 100%" @selection-change="handleSelectionChange" row-key="id" default-expand-all :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="categoryName" label="分类名称" show-overflow-tooltip width="200" min-width="200" align="center" />
      <el-table-column prop="categorySn" label="分类编号" show-overflow-tooltip width="200" min-width="200" align="center" />
      <el-table-column prop="sort" label="排序" show-overflow-tooltip width="200" min-width="200" align="center" />
      <el-table-column prop="iconUrl" label="分类小图标" width="80" align="center" >
        <template v-slot="scope">
          <el-image
            style="width: 50px; height: 50px;"
            :src="getServerUrl() + scope.row.iconUrl"
            fit="cover"
            :preview-src-list="[getServerUrl() + scope.row.iconUrl]"
            preview-teleported
          >
            <template #error>
              <div class="image-slot">
                <img src="@/assets/logo.png" width="50" height="50" />
              </div>
            </template>
          </el-image>
        </template>
      </el-table-column>
      
      <el-table-column prop="isShow" label="是否显示" width="200" show-overflow-tooltip min-width="200" align="center">
        <template v-slot="scope">
          <el-switch v-model="scope.row.isShow" inline-prompt active-text="展示" inactive-text="隐藏" :loading="isLoading(scope.row.id)" :before-change="() => statusChangeHandle(scope.row)"  :active-value="'1'" :inactive-value="'0'"/>
        </template>  
      </el-table-column>
      <el-table-column prop="imgUrl" label="分类顶部大图" width="80" align="center" >
        <template v-slot="scope">
          <el-image
            style="width: 50px; height: 50px;"
            :src="getServerUrl() + scope.row.imgUrl"
            fit="cover"
            :preview-src-list="[getServerUrl() + scope.row.imgUrl]"
            preview-teleported
          >
            <template #error>
              <div class="image-slot">
                <img src="@/assets/logo.png" width="50" height="50" />
              </div>
            </template>
          </el-image>
        </template>
      </el-table-column>
      <el-table-column prop="imgShow" label="展示大图" width="200" show-overflow-tooltip min-width="200" align="center">
        <template v-slot="scope">
          <el-switch v-model="scope.row.imgShow" inline-prompt active-text="展示" inactive-text="隐藏" loading :active-value="'1'" :inactive-value="'0'"/>
        </template>  
      </el-table-column>
      <el-table-column prop="action" label="操作" width="300" min-width="300" fixed="right" align="center" >
        <template v-slot="scope">
          <el-button type="primary" @click="handleDialogValue(scope.row.id)">
            <Icon :iconHref="'#icon-bianji-copy'" />&nbsp;&nbsp;编辑
          </el-button>
          <el-popconfirm title="您确定要删除这个商品分类吗？" @confirm="handleDelete(scope.row.id)">
            <template #reference>
              <el-button type="danger">
                <Icon :iconHref="'#icon-shanchu-copy'" />
              </el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
  </div>
  <Dialog v-model="dialogVisible" :dialogVisible="dialogVisible" :id="id" :dialogTitle="dialogTitle" @initList="initList" />
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, onMounted} from 'vue';
import Icon from "@/components/Icon.vue";
import Dialog from './component/dialog.vue';
import { ElMessage } from 'element-plus';
import store from '@/store';
import SearchForm from '@/components/HeaderSearchCompont.vue';
import SearchItem from '@/components/HeaderSearchItemCompont.vue';

const tableData = ref([]);

const queryForm = ref({
  isShow:'',
  categoryName: ''
})

/**
 * 分页查询
 */
const initList = async () => {
  const res = await requestUtil.post("mall/category/manage/tree/list", queryForm.value);
  let data = res.data;
  if (data.code == 200) {
    tableData.value = res.data.data.list;
  } else {
    ElMessage.error(res ? data.msg : "请求失败");
  }
}

const dialogVisible = ref(false)
const dialogTitle = ref("")
const id = ref(-1)

const delBtnStatus = ref(true)
const multipleSelection = ref([])

const handleDialogValue = (categoryId) => {
  if (categoryId) {
    id.value = categoryId;
    dialogTitle.value = "商品分类详情"
  } else {
    id.value = '-1';
    dialogTitle.value = "商品分类添加"
  }
  dialogVisible.value = true
}

const handleSelectionChange = (selection) => {
  console.log("勾选了")
  console.log(selection)
  multipleSelection.value = selection;
  delBtnStatus.value = selection.length == 0;
}

/**
 * 删除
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
  const res = await requestUtil.post("mall/category/delete", ids)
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


// 用于存储正在加载的行 ID 的集合
const loadingIds = ref(new Set());
/**
 * 是否显示 开关的加载动画
 */
const isLoading = (id) => {
  return loadingIds.value.has(id);
};
/*
 * 状态切换
 * @param {*} row 当前一行
 */
const statusChangeHandle = async (row) => {

  // 1. 开启加载状态：将当前行 ID 加入加载集合
  loadingIds.value.add(row.id);
  
  // 记录开始时间
  const startTime = Date.now();
  const minDuration = 2000; // 最小持续时间 2000ms

  return new Promise(async (resolve, reject) => {
    try {
        // 2. 发起 Axios 请求
        // 假设接口为 mall/category/update/status，参数根据实际后端要求调整
        const res = await requestUtil.get("mall/category/update/show/"+row.id+"/"+row.isShow);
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

onMounted(() => {
  initList();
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
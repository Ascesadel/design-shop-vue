<template>
  <div class="sys-log-container">
    <SearchForm v-model="queryParams" @query="initLogList">
      <SearchItem label="用户名">
        <el-input placeholder="请输入要查询的用户名..." v-model="queryForm.query" clearable></el-input>
      </SearchItem>
      <SearchItem >
        <el-popconfirm title="您确定批量删除这些日志记录吗？" @confirm="handleDelete(null)">
          <template #reference>
            <el-button type="danger" :disabled="delBtnStatus">
              <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
            </el-button>
          </template>
        </el-popconfirm>
      </SearchItem>
      <SearchItem >
        <el-button text @click="columnVisible = true">
        <Icon :iconHref="'#icon-shezhi'" />&nbsp;&nbsp;隐藏
      </el-button>
      </SearchItem>
    </SearchForm>
    <el-table :data="tableData" max-height="500" style="width: 100%" @selection-change="handleSelectionChange" :row-class-name="tableRowClassName">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="userName" label="用户名" show-overflow-tooltip width="200" align="center" />
      <el-table-column prop="operaUrl" label="请求url" show-overflow-tooltip min-width="200" v-if="showColumn.operaUrl" align="center" />
      <el-table-column prop="operaIp" label="操作地址" min-width="200" v-if="showColumn.operaIp" align="center" />
      <el-table-column prop="status" label="操作状态" min-width="200" v-if="showColumn.status" align="center">
        <template v-slot="{ row }">
          <el-tag type="success" v-model="row.status" v-if="row.status == 0" effect="dark" class="ml-2">正常</el-tag>
          <el-tag type="danger" v-model="row.status" v-else effect="dark" class="ml-2">异常</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="errorMsg" label="返回消息" min-width="200" show-overflow-tooltip v-if="showColumn.errorMsg" align="center" />
      <el-table-column prop="operaTime" label="操作时间" min-width="200" show-overflow-tooltip v-if="showColumn.operaTime" align="center" />
      <el-table-column prop="costTime" label="消耗时间(ms)" min-width="100" v-if="showColumn.costTime" align="center" />
      <el-table-column prop="action" label="操作" width="100" min-width="100" fixed="right" align="center">
        <template v-slot="scope">
          <el-popconfirm title="您确定要删除这条日志记录吗？" @confirm="handleDelete(scope.row.logId)">
            <template #reference>
              <el-button type="danger">
                <Icon :iconHref="'#icon-shanchu-copy'" />
              </el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:currentPage="queryForm.pageNum" v-model:page-size="queryForm.pageSize" :page-sizes="[50, 100, 500, 1000]" layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange" />
    <el-dialog title="字段配置" v-model="columnVisible" center align-center>
      <transition name="fade">
        <div>
          <div style="text-align: center;">选择显示字段</div>
          <div>
            <el-checkbox v-model="showColumn.operaUrl">业务类型</el-checkbox>
            <el-checkbox v-model="showColumn.operaIp">操作地址</el-checkbox>
            <el-checkbox v-model="showColumn.status">操作状态</el-checkbox>
            <el-checkbox v-model="showColumn.errorMsg">返回消息</el-checkbox>
            <el-checkbox v-model="showColumn.operaTime">操作时间</el-checkbox>
            <el-checkbox v-model="showColumn.costTime">消耗时间</el-checkbox>
            <el-checkbox v-model="showColumn.action" disabled>操作</el-checkbox>
          </div>
        </div>
      </transition>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="columnVisible = false">取 消</el-button>
          <el-button type="primary" @click="saveColumn">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
  <script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, reactive, onMounted } from 'vue';
import Icon from "@/components/Icon.vue";
import SearchForm from '@/components/HeaderSearchCompont.vue';
import SearchItem from '@/components/HeaderSearchItemCompont.vue';
import { ElMessage, ElMessageBox } from 'element-plus'
import store from "@/store";
/**带状态表格 */
const tableRowClassName = ({ row }) => {
  if (row.status == 1) {
    return 'dangrous-row'
  } else if (row.costTime <= 10) {
    return 'success-row'
  } else if (row.costTime > 30) {
    return 'warning-row'
  }
  return ''
}

const tableData = ref([]);
const total = ref(0)
const queryForm = ref({
  query: '',
  pageNum: 1,
  pageSize: 50
})
const initLogList = async () => {
  const res = await requestUtil.post("sys/log/list", queryForm.value);
  let data = res.data;
  if (data.code == 200) {
    tableData.value = data.data.list;
    total.value = data.data.total;
  } else {
    ElMessage.error(data.msg);
  }

}
// initLogList();
const handleSizeChange = (pageSize) => {
  queryForm.value.pageNum = 1;
  queryForm.value.pageSize = pageSize;
  initLogList()
}
const handleCurrentChange = (pageNum) => {
  queryForm.value.pageNum = pageNum;
  initLogList()
}

const columnVisible = ref(false)

const showColumn = reactive({
  operaUrl: true,
  operaIp: true,
  status: true,
  errorMsg: true,
  operaTime: true,
  costTime: true,
  action: true,
});

function saveColumn() {
  localStorage.setItem("columnLogSet", JSON.stringify(showColumn.value));
  columnVisible.value = false;
}

onMounted(() => {
  initLogList();
  if (localStorage.getItem("columnLogSet")) {
    showColumn.value = JSON.parse(localStorage.getItem("columnLogSet"))
  } else {
    showColumn.value = {
      operaUrl: true,
      operaIp: true,
      status: true,
      errorMsg: true,
      operaTime: true,
      costTime: true,
      action: true,
    };
  }
})

const delBtnStatus = ref(true)
// 选中的行
const multipleSelection = ref([])

const handleSelectionChange = (selection) => {
  console.log("勾选了")
  console.log(selection)
  multipleSelection.value = selection;
  delBtnStatus.value = selection.length == 0;
}

const handleDelete = async (id) => {
  var ids = []
  if (id) {
    // 单行
    ids.push(id)
  } else {
    // 批量删除,遍历
    multipleSelection.value.forEach(row => {
      ids.push(row.logId)
    })
  }
  const res = await requestUtil.post("sys/log/delete", ids)
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '执行成功!'
    })
    initLogList();
  } else {
    ElMessage({
      type: 'error',
      message: res.data.msg,
    })
  }
}
  </script>
  <style>
.header {
  padding-bottom: 16px;
  box-sizing: border-box;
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

.el-table .warning-row {
  --el-table-tr-bg-color: var(--el-color-warning-light-9);
}

.el-table .success-row {
  --el-table-tr-bg-color: var(--el-color-success-light-9);
}

.el-table .dangrous-row {
  --el-table-tr-bg-color: rgba(228, 71, 71, 0.823);
}

/**尖耳朵样式 */
.catBtn {
  position: relative;
  border: none;
  cursor: pointer;
  transition: all 0.3s;
}

.catBtn::before,
.catBtn::after {
  content: "";
  position: absolute;
  background-color: inherit;
  transition: all 0.3s;
}

.catBtn::before {
  clip-path: polygon(50% 0, 30% 100%, 80% 100%);
  width: 20px;
  height: 20px;
  left: -17px;
  top: 0px;
  rotate: -50deg;
}

.catBtn::after {
  clip-path: polygon(50% 0, 30% 100%, 80% 100%);
  width: 20px;
  height: 20px;
  right: -17px;
  top: 0px;
  rotate: 50deg;
}

/**圆耳朵样式 */

.bearBtn {
  position: relative;
  border: none;
  cursor: pointer;
  transition: all 0.3s;
}

.bearBtn::before,
.bearBtn::after {
  content: "";
  position: absolute;
  background-color: inherit;
  transition: all 0.3s;
}

.bearBtn::before {
  clip-path: ellipse(15% 50% at 50% 50%);
  width: 20px;
  height: 20px;
  left: -17px;
  top: 0px;
  rotate: -50deg;
}

.bearBtn::after {
  clip-path: ellipse(15% 50% at 50% 50%);
  width: 20px;
  height: 20px;
  right: -17px;
  top: 0px;
  rotate: 50deg;
}
</style>
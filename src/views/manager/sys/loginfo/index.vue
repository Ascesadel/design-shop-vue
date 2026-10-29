<template>
  <div class="sys-log-info-container">
    <SearchForm v-model="queryParams" @query="initLoginInfoList">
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
    </SearchForm>
    <el-table :data="tableData" stripe max-height="500px" style="width: 100%" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="userName" label="用户名" show-overflow-tooltip width="200" align="center" />
      <el-table-column prop="ipaddr" label="登录IP地址" min-width="200" align="center" />
      <el-table-column prop="loginLocation" label="登录地点" min-width="200" align="center" />
      <el-table-column prop="browser" label="浏览器类型" min-width="120" align="center" />
      <el-table-column prop="os" label="操作系统" min-width="200" align="center" />
      <el-table-column prop="msg" label="提示消息" min-width="200" align="center" />
      <el-table-column prop="status" label="操作状态" min-width="200" align="center">
        <template v-slot="{ row }">
          <el-tag type="success" v-model="row.status" v-if="row.status == 0" effect="dark" class="ml-2">成功</el-tag>
          <el-tag type="danger" v-model="row.status" v-else effect="dark" class="ml-2">失败</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="loginTime" label="访问时间" min-width="200" align="center" />
      <el-table-column prop="action" label="操作" width="100" min-width="100" fixed="right" align="center">
        <template v-slot="scope">
          <el-popconfirm title="您确定要删除这条日志记录吗？" @confirm="handleDelete(scope.row.infoId)">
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

const tableData = ref([]);
const total = ref(0)
const queryForm = ref({
  query: '',
  pageNum: 1,
  pageSize: 50
})
const initLoginInfoList = async () => {
  const res = await requestUtil.post("sys/login/info/list", queryForm.value);
  let data = res.data;
  if (data.code == 200) {
    tableData.value = data.data.list;
    total.value = data.data.total;
  } else {
    ElMessage.error(data.msg);
  }

}
const handleSizeChange = (pageSize) => {
  queryForm.value.pageNum = 1;
  queryForm.value.pageSize = pageSize;
  initLoginInfoList()
}
const handleCurrentChange = (pageNum) => {
  queryForm.value.pageNum = pageNum;
  initLoginInfoList()
}

onMounted(() => {
  initLoginInfoList();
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
      ids.push(row.infoId)
    })
  }
  const res = await requestUtil.post("sys/login/info/delete", ids)
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '执行成功!'
    })
    initLoginInfoList();
  } else {
    ElMessage({
      type: 'error',
      message: res.data.msg,
    })
  }
}
  </script>
  <style scoped>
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
</style>
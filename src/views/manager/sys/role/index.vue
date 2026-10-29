<template>
  <div class="sys-rolr-container">
    <SearchForm v-model="queryParams" @query="initRoleList">
      <SearchItem label="角色名">
        <el-input placeholder="请输入要查询的角色名..." v-model="queryForm.query" clearable></el-input>
      </SearchItem>
      <SearchItem >
        <el-button type="success" @click="handleDialogValue()">
          <Icon :iconHref="'#icon-xinjian'" />&nbsp;&nbsp;新增
        </el-button>
      </SearchItem>
      <SearchItem >
        <el-popconfirm title="您确定批量删除这些权限角色吗？" @confirm="handleDelete(null)">
          <template #reference>
            <el-button type="danger" :disabled="delBtnStatus">
              <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
            </el-button>
          </template>
        </el-popconfirm>
      </SearchItem>
    </SearchForm>
    <el-table :data="tableData" stripe max-height="500" style="width: 100%" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />

      <el-table-column prop="roleName" label="权限字符" width="200" align="center" />
      <el-table-column prop="updateTime" label="创建时间" width="200" align="center" />

      <el-table-column prop="remark" label="备注" show-overflow-tooltip width="200" align="center" />
      <el-table-column prop="action" label="操作" min-width="400" fixed="right" align="center">
        <template v-slot="scope">
          <el-button type="primary" @click="handleMenuDialogValue(scope.row.roleId)">
            <Icon :iconHref="'#icon-gongjuxiang-copy'" />&nbsp;&nbsp;分配权限
          </el-button>
          <el-button v-if="scope.row.code != 'admin'" type="primary" @click="handleDialogValue(scope.row.roleId)">
            <Icon :iconHref="'#icon-bianji-copy'" />&nbsp;&nbsp;
          </el-button>
          <el-popconfirm title="您确定要删除这个权限角色吗？" @confirm="handleDelete(scope.row.roleId)">
            <template #reference>
              <el-button type="danger">
                <Icon :iconHref="'#icon-shanchu-copy'" />
              </el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:currentPage="queryForm.pageNum" v-model:page-size="queryForm.pageSize" :page-sizes="[5, 10, 15, 20]" layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange" />
  </div>
  <Dialog v-model="dialogVisible" :dialogVisible="dialogVisible" :id="id" :dialogTitle="dialogTitle" @initRoleList="initRoleList" />
  <MenuDialog v-model="menuDialogVisible" :menuDialogVisible="menuDialogVisible" :id="id"/>
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, reactive, onMounted } from 'vue';
import Icon from "@/components/Icon.vue";
import SearchForm from '@/components/HeaderSearchCompont.vue';
import SearchItem from '@/components/HeaderSearchItemCompont.vue';
import Dialog from './component/dialog.vue';
import MenuDialog from './component/menuDialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus'
import store from '@/store';

const tableData = ref([]);
const total = ref(0)
const queryForm = ref({
  query: '',
  pageNum: 1,
  pageSize: 5
})
const initRoleList = async () => {
  const res = await requestUtil.post("sys/role/list", queryForm.value);
  let data = res.data;
  if (data.code == 200) {
    tableData.value = data.data.list.records;
    total.value = data.data.list.total;
  } else {
    ElMessage.error(data.msg);
  }
}

const handleSizeChange = (pageSize) => {
  queryForm.value.pageNum = 1;
  queryForm.value.pageSize = pageSize;
  initRoleList()
}
const handleCurrentChange = (pageNum) => {
  queryForm.value.pageNum = pageNum;
  initRoleList()
}
const dialogVisible = ref(false)
const dialogTitle = ref("")
const id = ref(-1)

const delBtnStatus = ref(true)
const multipleSelection = ref([])

const handleDialogValue = (roleId) => {
  if (roleId) {
    id.value = roleId;
    dialogTitle.value = "角色修改"
  } else {
    id.value = -1;
    dialogTitle.value = "角色添加"
  }
  dialogVisible.value = true
}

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
      ids.push(row.id)
    })
  }
  const res = await requestUtil.post("sys/role/delete", ids)
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '执行成功!'
    })
    initRoleList();
  } else {
    ElMessage({
      type: 'error',
      message: res.data.msg,
    })
  }
}

const menuDialogVisible = ref(false)

const handleMenuDialogValue = (roleId) => {
  id.value = roleId;
  menuDialogVisible.value = true
}

onMounted(() => {
  initRoleList();
});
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

.el-table /deep/ th.el-table__cell {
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
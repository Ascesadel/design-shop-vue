<template>
  <div class="sys-user-container">
    <SearchForm v-model="queryParams" @query="initUserList">
      <SearchItem label="角色名">
        <el-input class="common-input" placeholder="请输入用户名..." v-model="queryForm.query" clearable></el-input>
      </SearchItem>
      <SearchItem >
        <el-button class="common-double-border-btn" type="success" @click="handleDialogValue()">
          <Icon :iconHref="'#icon-xinjian'" />&nbsp;&nbsp;新增
        </el-button>
      </SearchItem>
      <SearchItem >
        <el-popconfirm title="您确定批量删除这些记录吗？" @confirm="handleDelete(null)">
          <template #reference>
            <el-button class="common-double-border-btn" type="danger" :disabled="delBtnStatus">
              <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
            </el-button>
          </template>
        </el-popconfirm>
      </SearchItem>
      <SearchItem >
        <el-button class="common-double-border-btn" text @click="columnVisible = true">
          <Icon :iconHref="'#icon-shezhi'" />&nbsp;&nbsp;隐藏
        </el-button>
      </SearchItem>
    </SearchForm>
    <el-table :data="tableData" class="common-table" stripe max-height="500" style="width: 100%" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="img" label="头像" width="80" align="center" v-if="showColumn.img">
        <template v-slot="scope">
          <img :src="getServerUrl() + 'image/userAvatar/' + scope.row.img" width="50" height="50" />
        </template>
      </el-table-column>
      <el-table-column prop="nickname" label="昵称" show-overflow-tooltip width="100" align="center" />
      <el-table-column prop="username" label="用户名" show-overflow-tooltip width="100" align="center" v-if="showColumn.username" />
      <el-table-column prop="roles" label="拥有权限角色" width="200" min-width="200" align="center" v-if="showColumn.roles">
        <template v-slot="scope">
          <el-tag size="small" type="warning" v-for="item in scope.row.sysRoleList" :key="item.name"> {{ item.name }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="email" label="邮箱" width="200" show-overflow-tooltip min-width="200" align="center" v-if="showColumn.email" />
      <el-table-column prop="phone" label="手机号" width="120" min-width="120" align="center" v-if="showColumn.phone" />
      <el-table-column prop="status" label="状态？" width="200" min-width="200" align="center" v-if="showColumn.status">
        <template v-slot="{ row }">
          <el-switch class="common-switch" v-model="row.status" @change="statusChangeHandle(row)" inline-prompt active-text="正常" inactive-text="禁用" active-value="0" inactive-value="1">
          </el-switch>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" show-overflow-tooltip width="200" min-width="200" align="center" v-if="showColumn.createTime" />
      <el-table-column prop="lastLoginTime" label="最后登录时间" show-overflow-tooltip width="200" min-width="200" align="center" v-if="showColumn.lastLoginTime" />
      <el-table-column prop="remark" label="备注" v-if="showColumn.remark" />
      <el-table-column prop="action" label="操作" width="400" min-width="400" fixed="right" align="center" v-if="showColumn.action">
        <template v-slot="scope">
          <el-button type="primary" @click="handleRoleDialogValue(scope.row.id, scope.row.sysRoleList)">
            <Icon :iconHref="'#icon-gongjuxiang-copy'" />&nbsp;&nbsp;分配角色
          </el-button>
          <el-button v-if="scope.row.username != 'admin'" type="primary" @click="handleDialogValue(scope.row.id)">
            <Icon :iconHref="'#icon-bianji-copy'" />&nbsp;&nbsp;
          </el-button>
          <el-popconfirm v-if="scope.row.username != 'admin'" title="您确定要删除这条记录吗？" @confirm="handleDelete(scope.row.id)">
            <template #reference>
              <el-button type="danger">
                <Icon :iconHref="'#icon-shanchu-copy'" />
              </el-button>
            </template>
          </el-popconfirm>
          <el-popconfirm v-if="scope.row.username != 'admin'" title="您确定要对这个用户重置密码吗？" @confirm="handleResetPassword(scope.row.id)">
            <template #reference>
              <el-button type="warning" class="iconfont icon-zhongzhimima">&nbsp;&nbsp;重置密码</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:currentPage="queryForm.pageNum" v-model:page-size="queryForm.pageSize" :page-sizes="[15, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange" />
    <el-dialog title="字段配置" v-model="columnVisible" center align-center>
      <transition name="fade">
        <div>
          <div style="text-align: center;">选择显示字段</div>
          <div>
            <el-checkbox v-model="showColumn.img" disabled>头像</el-checkbox>
            <el-checkbox v-model="showColumn.username" disabled>用户名</el-checkbox>
            <el-checkbox v-model="showColumn.roles">拥有角色</el-checkbox>
            <el-checkbox v-model="showColumn.email">邮箱</el-checkbox>
            <el-checkbox v-model="showColumn.phone">手机号</el-checkbox>
            <el-checkbox v-model="showColumn.status">状态？</el-checkbox>
            <el-checkbox v-model="showColumn.createTime">创建时间</el-checkbox>
            <el-checkbox v-model="showColumn.lastLoginTime">最后登录时间</el-checkbox>
            <el-checkbox v-model="showColumn.remark">备注</el-checkbox>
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
  <Dialog v-model="dialogVisible" :dialogVisible="dialogVisible" :id="id" :dialogTitle="dialogTitle" @initUserList="initUserList" />
  <RoleDialog v-model="roleDialogVisible" :sysRoleList="sysRoleList" :roleDialogVisible="roleDialogVisible" :id="id" @initUserList="initUserList">
  </RoleDialog>
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, reactive, onMounted, watch, h } from 'vue';
import Icon from "@/components/Icon.vue";
import SearchForm from '@/components/HeaderSearchCompont.vue';
import SearchItem from '@/components/HeaderSearchItemCompont.vue';
import Dialog from './component/dialog.vue';
import RoleDialog from './component/roleDialog.vue';
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus';
import store from '@/store';

const tableData = ref([]);
const total = ref(0)
const queryForm = ref({
  query: '',
  username: '',
  pageNum: 1,
  pageSize: 15
})

// 学校列表数据
const schoolList = ref([])

const initSchoolList = async () => {
  const res = await requestUtil.get("school/get/all/list");
  let data = res.data;
  if (data.code == 200) {
    schoolList.value = data.data.list;
  } else {
    ElMessage.error(data.msg);
  }

}
let currentUser = ref(store.getters.GET_USERINFO);
const initUserList = async () => {

  let res;
  queryForm.value.username = currentUser.value.username;

  if (currentUser.value.roles == '高级管理员') {
    console.log("api1");
    res = await requestUtil.post("sys/user/list", queryForm.value);
  } else if (currentUser.value.roles == '超级管理员') {
    console.log("api2");
    res = await requestUtil.post("sys/user/list/layer3", queryForm.value);
  } else if (currentUser.value.roles == '管理员') {
    console.log("api3");
    res = await requestUtil.post("sys/user/list/layer2", queryForm.value);
  } else if (currentUser.value.roles == '学校管理员') {
    console.log("api4");
    res = await requestUtil.post("sys/user/list/layer", queryForm.value);
  } else {
    // 待完善
    console.log("api5");
    res = await requestUtil.post("sys/user/list", queryForm.value);
  }

  // const res = await requestUtil.post("sys/user/list", queryForm.value);
  let data = res.data;
  if (data.code == 200) {
    tableData.value = res.data.data.userList;
    total.value = res.data.data.total;
  } else {
    ElMessage.error(res ? data.msg : "请求失败");
  }
}
const handleSizeChange = (pageSize) => {
  queryForm.value.pageNum = 1;
  queryForm.value.pageSize = pageSize;
  initUserList()
}
const handleCurrentChange = (pageNum) => {
  queryForm.value.pageNum = pageNum;
  initUserList()
}

const columnVisible = ref(false)

const showColumn = reactive({
  img: true,
  username: true,
  roles: true,
  email: true,
  address: true,
  phone: true,
  status: true,
  createTime: true,
  lastLoginTime: true,
  remark: true,
  action: true,
});

const dialogVisible = ref(false)
const dialogTitle = ref("")
const id = ref(-1)

const delBtnStatus = ref(true)
const multipleSelection = ref([])

const sysRoleList = ref([])
const roleDialogVisible = ref(false)

function saveColumn() {
  localStorage.setItem("columnSet", JSON.stringify(showColumn.value));
  columnVisible.value = false;
}

const handleDialogValue = (userId) => {
  if (userId) {
    id.value = userId;
    dialogTitle.value = "用户修改"
  } else {
    id.value = -1;
    dialogTitle.value = "用户添加"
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
  const res = await requestUtil.post("sys/user/delete", ids)
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '删除执行成功!'
    })
    initUserList();
  } else {
    ElMessage({
      type: 'error',
      message: res.data.msg,
    })
  }
}

const handleResetPassword = async (id) => {
  const res = await requestUtil.get("sys/user/reset/password/" + id)
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '重置密码成功!'
    })
    initUserList();
  } else {
    ElMessage({
      type: 'error',
      message: res.data.msg,
    })
  }
}

const statusChangeHandle = async (row) => {
  let res = await
    requestUtil.get("sys/user/update/status/" + row.id + "/status/" + row.status);
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '执行成功!'
    })
  } else {
    ElMessage({
      type: 'error',
      message: res.data.msg,
    })
    initUserList();
  }
}

const handleRoleDialogValue = (userId, roleList) => {
  console.log("userId=" + userId)
  id.value = userId;
  sysRoleList.value = roleList;
  roleDialogVisible.value = true
}

onMounted(() => {
  // 发请求得到showColumnInitData的列的名字
  if (localStorage.getItem("columnSet")) {
    showColumn.value = JSON.parse(localStorage.getItem("columnSet"))
  } else {
    showColumn.value = {
      img: true,
      username: true,
      roles: true,
      email: true,
      address: true,
      phone: true,
      status: true,
      createTime: true,
      lastLoginTime: true,
      remark: true,
      action: true,
    };
  }
  initUserList();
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
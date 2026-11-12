<template>
  <div class="menu-app-container">
    <el-row class="header">
      <el-button type="success" @click="handleDialogValue()">
        <Icon :iconHref="'#icon-xinjian'" />&nbsp;&nbsp;新增
      </el-button>
      <el-button text @click="menuColumnVisible = true">
        <Icon :iconHref="'#icon-shezhi'" />&nbsp;&nbsp;隐藏
      </el-button>
    </el-row>
    <el-table :data="tableData" row-key="menuId" stripe max-height="500" style="width: 100%; margin-bottom:20px ;" border default-expand-all :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
      <el-table-column prop="name" label="菜单名称" width="250" v-if="showColumn.name" />
      <el-table-column prop="icon" label="图标" width="70" align="center" v-if="showColumn.icon">
        <template v-slot="scope">
          <Icon :iconHref="scope.row.icon" />
        </template>
      </el-table-column>
      <el-table-column prop="orderNum" label="排序" width="70" align="center" v-if="showColumn.orderNum" />
      <el-table-column prop="perms" label="权限标识" width="200" v-if="showColumn.perms" />
      <el-table-column prop="url" label="路由地址" width="180" v-if="showColumn.path" />
      <el-table-column prop="component" label="组件路径" width="180" />
      <el-table-column prop="type" label="菜单类型" width="120" align="center" v-if="showColumn.menuType">
        <template v-slot="scope">
          <el-tag size="small" v-if="scope.row.type === 'M'" type="danger" effect="dark">目录</el-tag>
          <el-tag size="small" v-else-if="scope.row.type === 'C'" type="success" effect="dark">菜单</el-tag>
          <el-tag size="small" v-else-if="scope.row.type === 'F'" type="warning" effect="dark">按钮</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="action" label="操作" width="400" fixed="right" align="center" v-if="showColumn.action">
        <template v-slot="scope">
          <el-button type="primary" @click="handleDialogValue(scope.row.menuId)">
            <Icon :iconHref="'#icon-bianji-copy'" />&nbsp;&nbsp;
          </el-button>
          <el-popconfirm title="您确定要删除这条记录吗？" @confirm="handleDelete(scope.row.menuId)">
            <template #reference>
              <el-button type="danger">
                <Icon :iconHref="'#icon-shanchu-copy'" />
              </el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="字段配置" v-model="menuColumnVisible" center align-center>
      <transition name="fade">
        <div>
          <div style="text-align: center;">选择显示字段</div>
          <div>
            <el-checkbox v-model="showColumn.name" disabled>菜单名称</el-checkbox>
            <el-checkbox v-model="showColumn.icon">图标</el-checkbox>
            <el-checkbox v-model="showColumn.orderNum">排序</el-checkbox>
            <el-checkbox v-model="showColumn.perms">权限标识</el-checkbox>
            <el-checkbox v-model="showColumn.path">组件路径</el-checkbox>
            <el-checkbox v-model="showColumn.menuType">菜单类型</el-checkbox>
            <el-checkbox v-model="showColumn.createTime">创建时间</el-checkbox>
            <el-checkbox v-model="showColumn.action" disabled>操作</el-checkbox>
          </div>
        </div>
      </transition>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="menuColumnVisible = false">取 消</el-button>
          <el-button type="primary" @click="saveColumn">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
  <Dialog v-model="dialogVisible" :tableData="tableData" :dialogVisible="dialogVisible" :id="id" :dialogTitle="dialogTitle" @initMenuList="initMenuList" />
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, reactive, onMounted } from 'vue';
import Icon from "@/components/Icon.vue";
import Dialog from './component/dialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus'
import store from '@/store';

const tableData = ref([]);

const initMenuList = async () => {
  const res = await requestUtil.get("sys/menu/tree/list");
  let data = res.data;
  if (data.code == 200) {
    tableData.value = res.data.data.treeMenu;
  } else {
    ElMessage.error(data.msg);
  }
}
initMenuList();

const menuColumnVisible = ref(false)

const showColumn = reactive({
  name: true,
  icon: true,
  orderNum: true,
  perms: true,
  path: true,
  menuType: true,
  createTime: true,
  action: true,
});

const dialogVisible = ref(false)
const dialogTitle = ref("")
const id = ref(-1)

function saveColumn() {
  localStorage.setItem("menuColumnSet", JSON.stringify(showColumn.value));
  menuColumnVisible.value = false;
}

const handleDialogValue = (menuId) => {
  if (menuId) {
    id.value = menuId;
    dialogTitle.value = "菜单修改"
  } else {
    id.value = -1;
    dialogTitle.value = "菜单添加"
  }
  dialogVisible.value = true
}

const handleDelete = async (id) => {
  const res = await requestUtil.get("sys/menu/delete/" + id)
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '执行成功!'
    })
    initMenuList();
  } else {
    ElMessage({
      type: 'error',
      message: res.data.msg,
    })
  }
}

onMounted(() => {
  // 发请求得到showColumnInitData的列的名字
  if (localStorage.getItem("menuColumnSet")) {
    showColumn.value = JSON.parse(localStorage.getItem("menuColumnSet"))
  } else {
    showColumn.value = {
      name: true,
      icon: true,
      orderNum: true,
      perms: true,
      path: true,
      menuType: true,
      createTime: true,
      action: true,
    };
  }
});
</script>
<style scoped>
.menu-app-container{
  width: 100vw;
  height: 100vh;
  display: flex;
  overflow: hidden;
  position: relative;
  flex-direction: column;
}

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
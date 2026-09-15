<template>
  <div class="app-container">
    <!--搜索框-->
    <el-row class="header">
      <el-col :span="7">
        <span>用户名：</span>
        <el-input class="common-input" placeholder="请输入用户名..." style="max-width:240px" v-model="queryForm.query" clearable></el-input>
      </el-col>
      <el-col :span="7">
        <span>店铺名称：</span>
        <el-input class="common-input" placeholder="请输入店铺名称..." style="max-width:240px" v-model="queryForm.shopName" clearable></el-input>
      </el-col>
      <el-col :span="7">
        <span>联系电话：</span>
        <el-input class="common-input" placeholder="请输入联系电话..." style="max-width:240px" v-model="queryForm.telephone" clearable></el-input>
      </el-col>
      <el-col :span="7">
        <span>审核状态：</span>
        <el-select v-model="queryForm.applyStatus" placeholder="请选择审核状态" style="width: 240px">
          <el-option label="待审核" :value="'0'"/>
          <el-option label="通过" :value="'1'"/>
          <el-option label="不通过" :value="'2'"/>
        </el-select>
      </el-col>
      <el-button class="common-double-border-btn" type="primary" @click="initList">
        <Icon :iconHref="'#icon-sousuotianchong-copy'" />&nbsp;&nbsp;搜索
      </el-button>
      <el-button class="common-double-border-btn" type="success" @click="handleDialogValue()">
        <Icon :iconHref="'#icon-xinjian'" />&nbsp;&nbsp;新增
      </el-button>
      <!-- <el-popconfirm title="您确定批量删除这些店铺记录吗？会进入回收站。" @confirm="handleDelete(null)">
        <template #reference>
          <el-button class="common-double-border-btn" type="danger" :disabled="delBtnStatus">
            <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
          </el-button>
        </template>
      </el-popconfirm> -->
    </el-row>

    <el-tabs v-model="queryForm.isDelete" type="border-card" @tab-change="handlePaneClick">
      <el-tab-pane label="正常" :name="'0'">
        <el-row class="header">
          <el-popconfirm title="您确定批量删除这些店铺记录吗？会进入回收站。" @confirm="handleDelete(null)">
            <template #reference>
              <el-button class="common-double-border-btn" type="danger" :disabled="delBtnStatus">
                <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
              </el-button>
            </template>
          </el-popconfirm>
        </el-row>
        <el-table :data="tableData" stripe max-height="500" style="width: 100%" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" />
          <el-table-column prop="imgUrl" label="店铺图片" width="80" align="center" >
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
          <el-table-column prop="shopName" label="店铺名称" show-overflow-tooltip width="100" align="center" />
          <el-table-column prop="username" label="用户名" show-overflow-tooltip width="100" align="center"  />
          <el-table-column prop="details" label="详细地址" width="200" show-overflow-tooltip min-width="200" align="center" />
          <el-table-column prop="telephone" label="联系电话" width="120" min-width="120" align="center" />

          <el-table-column prop="shopDesc" label="店铺描述" show-overflow-tooltip width="100" align="center" />
          <el-table-column prop="applyer" label="申请人" show-overflow-tooltip width="100" align="center"  />
          <el-table-column prop="applyStatus" label="审核状态" width="200" show-overflow-tooltip min-width="200" align="center">
            <template v-slot="scope">
              <el-select disabled v-model="scope.row.applyStatus" placeholder="请选择审核状态" style="width: 180px">
                  <el-option label="待审核" :value="'0'"/>
                  <el-option label="通过" :value="'1'"/>
                  <el-option label="不通过" :value="'2'"/>
                </el-select>
            </template>  
          </el-table-column>
          <el-table-column prop="idCard" label="身份证号" width="120" min-width="120" align="center" />

          <el-table-column prop="idCardFront" label="身份证正面" width="100" align="center" >
            <template v-slot="scope">
              <el-image style="width: 50px; height: 50px;" :src="getServerUrl() + scope.row.idCardFront"
                fit="cover" :preview-src-list="[getServerUrl() + scope.row.idCardFront]" preview-teleported >
                <template #error>
                  <div class="image-slot">
                    <img src="@/assets/logo.png" width="50" height="50" />
                  </div>
                </template>
              </el-image>
            </template>
          </el-table-column>
          <el-table-column prop="idCardReverse" label="身份证反面" width="100" align="center" >
            <template v-slot="scope">
              <el-image style="width: 50px; height: 50px;" :src="getServerUrl() + scope.row.idCardReverse"
                fit="cover" :preview-src-list="[getServerUrl() + scope.row.idCardReverse]" preview-teleported >
                <template #error>
                  <div class="image-slot">
                    <img src="@/assets/logo.png" width="50" height="50" />
                  </div>
                </template>
              </el-image>
            </template>
          </el-table-column>

          <el-table-column prop="companyName" label="公司名称" show-overflow-tooltip width="100" align="center" />
          <el-table-column prop="companyLicense" label="营业执照" width="80" align="center" >
            <template v-slot="scope">
              <el-image style="width: 50px; height: 50px;" :src="getServerUrl() + scope.row.companyLicense"
                fit="cover" :preview-src-list="[getServerUrl() + scope.row.companyLicense]" preview-teleported >
                <template #error>
                  <div class="image-slot">
                    <img src="@/assets/logo.png" width="50" height="50" />
                  </div>
                </template>
              </el-image>
            </template>
          </el-table-column>
          <el-table-column prop="shopIntroduction" label="店铺介绍" show-overflow-tooltip width="100" align="center" />
          <el-table-column prop="serviceGuarantee" label="服务保障" show-overflow-tooltip width="100" align="center" />

          <el-table-column prop="createTime" label="创建时间" show-overflow-tooltip width="200" min-width="200" align="center" />
          <el-table-column prop="action" label="操作" width="300" min-width="300" fixed="right" align="center" >
            <template v-slot="scope">
              <el-button type="primary" @click="handleDialogValue(scope.row.id)">
                <Icon :iconHref="'#icon-bianji-copy'" />&nbsp;&nbsp;编辑
              </el-button>
              <el-button type="primary" @click="handleDrawerValue(scope.row.id)">
                <Icon :iconHref="'#icon-bianji-copy'" />&nbsp;&nbsp;详情
              </el-button>
              <el-popconfirm title="您确定要删除这条店铺记录吗？会进入回收站。" @confirm="handleDelete(scope.row.id)">
                <template #reference>
                  <el-button type="danger">
                    <Icon :iconHref="'#icon-shanchu-copy'" />
                  </el-button>
                </template>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination v-model:currentPage="queryForm.pageNum" v-model:page-size="queryForm.pageSize" :page-sizes="[15, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange" />
      </el-tab-pane>
      <el-tab-pane label="回收站" :name="'1'">
        <el-row class="header">
          <el-popconfirm title="您确定批量彻底删除这些店铺记录吗？无法还原。" @confirm="handlePhysicalDelete(null)">
            <template #reference>
              <el-button class="common-double-border-btn" type="danger" :disabled="delBtnStatus">
                <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
              </el-button>
            </template>
          </el-popconfirm>
        </el-row>
        <el-table :data="tableData" stripe max-height="500" style="width: 100%" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" />
          <el-table-column prop="imgUrl" label="店铺图片" width="80" align="center" >
            <template v-slot="scope">
              <el-image style="width: 50px; height: 50px;" :src="getServerUrl() + scope.row.imgUrl" fit="cover" 
              :preview-src-list="[getServerUrl() + scope.row.imgUrl]" preview-teleported >
                <template #error>
                  <div class="image-slot">
                    <img src="@/assets/logo.png" width="50" height="50" />
                  </div>
                </template>
              </el-image>
            </template>
          </el-table-column>
          <el-table-column prop="shopName" label="店铺名称" show-overflow-tooltip width="100" align="center" />
          <el-table-column prop="username" label="用户名" show-overflow-tooltip width="100" align="center"  />
          <el-table-column prop="details" label="详细地址" width="200" show-overflow-tooltip min-width="200" align="center" />
          <el-table-column prop="telephone" label="联系电话" width="120" min-width="120" align="center" />

          <el-table-column prop="shopDesc" label="店铺描述" show-overflow-tooltip width="100" align="center" />
          <el-table-column prop="applyer" label="申请人" show-overflow-tooltip width="100" align="center"  />
          <el-table-column prop="applyStatus" label="审核状态" width="200" show-overflow-tooltip min-width="200" align="center">
            <template v-slot="scope">
              <el-select disabled v-model="scope.row.applyStatus" placeholder="请选择审核状态" style="width: 180px">
                  <el-option label="待审核" :value="'0'"/>
                  <el-option label="通过" :value="'1'"/>
                  <el-option label="不通过" :value="'2'"/>
                </el-select>
            </template>  
          </el-table-column>
          <el-table-column prop="idCard" label="身份证号" width="120" min-width="120" align="center" />

          <el-table-column prop="idCardFront" label="身份证正面" width="100" align="center" >
            <template v-slot="scope">
              <el-image style="width: 50px; height: 50px;" :src="getServerUrl() + scope.row.idCardFront"
                fit="cover" :preview-src-list="[getServerUrl() + scope.row.idCardFront]" preview-teleported >
                <template #error>
                  <div class="image-slot">
                    <img src="@/assets/logo.png" width="50" height="50" />
                  </div>
                </template>
              </el-image>
            </template>
          </el-table-column>
          <el-table-column prop="idCardReverse" label="身份证反面" width="100" align="center" >
            <template v-slot="scope">
              <el-image style="width: 50px; height: 50px;" :src="getServerUrl() + scope.row.idCardReverse"
                fit="cover" :preview-src-list="[getServerUrl() + scope.row.idCardReverse]" preview-teleported >
                <template #error>
                  <div class="image-slot">
                    <img src="@/assets/logo.png" width="50" height="50" />
                  </div>
                </template>
              </el-image>
            </template>
          </el-table-column>

          <el-table-column prop="companyName" label="公司名称" show-overflow-tooltip width="100" align="center" />
          <el-table-column prop="companyLicense" label="营业执照" width="80" align="center" >
            <template v-slot="scope">
              <el-image style="width: 50px; height: 50px;" :src="getServerUrl() + scope.row.companyLicense"
                fit="cover" :preview-src-list="[getServerUrl() + scope.row.companyLicense]" preview-teleported >
                <template #error>
                  <div class="image-slot">
                    <img src="@/assets/logo.png" width="50" height="50" />
                  </div>
                </template>
              </el-image>
            </template>
          </el-table-column>
          <el-table-column prop="shopIntroduction" label="店铺介绍" show-overflow-tooltip width="100" align="center" />
          <el-table-column prop="serviceGuarantee" label="服务保障" show-overflow-tooltip width="100" align="center" />

          <el-table-column prop="createTime" label="创建时间" show-overflow-tooltip width="200" min-width="200" align="center" />
          <el-table-column prop="action" label="操作" width="200" min-width="200" fixed="right" align="center" >
            <template v-slot="scope">
              <el-button type="primary" @click="handleRestores(scope.row.id)">
                恢复
              </el-button>
              <el-popconfirm title="您确定要彻底删除这条店铺记录吗？无法还原。" @confirm="handlePhysicalDelete(scope.row.id)">
                <template #reference>
                  <el-button type="danger">
                    <Icon :iconHref="'#icon-shanchu-copy'" />
                  </el-button>
                </template>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination v-model:currentPage="queryForm.pageNum" v-model:page-size="queryForm.pageSize" :page-sizes="[15, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange" />
      </el-tab-pane>
    </el-tabs>

  </div>
  <Dialog v-model="dialogVisible" :dialogVisible="dialogVisible" :id="id" :dialogTitle="dialogTitle" @initList="initList" />
  <Drawer v-model="drawerVisible" :drawerVisible="drawerVisible" :id="id" />
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, onMounted} from 'vue';
import Icon from "@/components/Icon.vue";
import Dialog from './component/dialog.vue';
import Drawer from './component/drawer.vue';
import { ElMessage } from 'element-plus';
import store from '@/store';

const tableData = ref([]);
const total = ref(0)
const queryForm = ref({
  query: '',
  shopName: '',
  isDelete: '0',
  createUserId: '',
  applyStatus: '',
  telephone: '',
  pageNum: 1,
  pageSize: 15
})

const handlePaneClick = (tab, event) => {
  queryForm.value.pageNum = 1;
  queryForm.value.pageSize = 15;
  initList();
}

/**
 * 分页查询
 */
const initList = async () => {
  const res = await requestUtil.post("mall/shop/list", queryForm.value);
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

const drawerVisible = ref(false)

const delBtnStatus = ref(true)
const multipleSelection = ref([])

const handleDialogValue = (userId) => {
  if (userId) {
    id.value = userId;
    dialogTitle.value = "店铺修改"
  } else {
    id.value = -1;
    dialogTitle.value = "店铺添加"
  }
  dialogVisible.value = true
}


const handleDrawerValue = (currentId) => {
  id.value = currentId;
  drawerVisible.value = true
}


const handleSelectionChange = (selection) => {
  console.log("勾选了")
  console.log(selection)
  multipleSelection.value = selection;
  delBtnStatus.value = selection.length == 0;
}

/**
 * 软删除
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
  const res = await requestUtil.post("mall/shop/delete", ids)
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
 * 恢复删除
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
  const res = await requestUtil.post("mall/shop/restores", ids)
  if (res.data.code == 200) {
    ElMessage({
      type: 'success',
      message: '恢复删除执行成功!'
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
  const res = await requestUtil.post("mall/shop/physical/delete", ids)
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
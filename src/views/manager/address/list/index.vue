<template>
  <div class="app-container">
    <!--搜索框-->
    <el-row class="header">
      <el-col :span="7">
        <span>用户编号：</span>
        <el-input class="common-input" placeholder="请输入用户编号..." style="max-width:240px" v-model="queryForm.userSn" clearable></el-input>
      </el-col>
      <el-col :span="7">
        <span>用户名：</span>
        <el-input class="common-input" placeholder="请输入用户名..." style="max-width:240px" v-model="queryForm.userName" clearable></el-input>
      </el-col>
      <el-col :span="7">
        <span>收货人姓名：</span>
        <el-input class="common-input" placeholder="请输入收货人姓名..." style="max-width:240px" v-model="queryForm.consigneeName" clearable></el-input>
      </el-col>
      <el-col :span="7">
        <span>地址备注：</span>
        <el-input class="common-input" placeholder="请输入地址备注..." style="max-width:240px" v-model="queryForm.addressMemo" clearable></el-input>
      </el-col>
      <el-col :span="7">
        <span>默认地址状态：</span>
        <el-select v-model="queryForm.isDefault" placeholder="请选择默认地址状态" style="width: 240px">
          <el-option label="非默认" :value="'0'"/>
          <el-option label="默认地址" :value="'1'"/>
        </el-select>
      </el-col>
      <el-button class="common-double-border-btn" type="primary" @click="initList">
        <Icon :iconHref="'#icon-sousuotianchong-copy'" />&nbsp;&nbsp;搜索
      </el-button>
      <!-- <el-button class="common-double-border-btn" type="success" @click="handleDialogValue()">
        <Icon :iconHref="'#icon-xinjian'" />&nbsp;&nbsp;新增
      </el-button> -->
      <el-popconfirm title="您确定批量删除这些收货地址吗？会进入回收站。" @confirm="handleDelete(null)">
        <template #reference>
          <el-button class="common-double-border-btn" type="danger" :disabled="delBtnStatus">
            <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
          </el-button>
        </template>
      </el-popconfirm>
    </el-row>

    <SearchForm v-model="queryParams" @query="initList">
      <SearchItem label="用户编号">
        <el-input class="common-input" v-model="queryForm.userSn" placeholder="请输入用户编号..." clearable/>
      </SearchItem>
      <SearchItem label="用户名">
        <el-input class="common-input" v-model="queryForm.userName" placeholder="请输入用户名..." clearable/>
      </SearchItem>
      <SearchItem label="收货人姓名">
        <el-input class="common-input" v-model="queryForm.consigneeName" placeholder="请输入收货人姓名..." clearable/>
      </SearchItem>
      <SearchItem label="地址备注">
        <el-input class="common-input" v-model="queryForm.addressMemo" placeholder="请输入地址备注..." clearable/>
      </SearchItem>
      <SearchItem label="默认地址状态">
        <el-select v-model="queryForm.isDefault" placeholder="请选择默认地址状态" clearable>
          <el-option label="非默认" :value="'0'"/>
          <el-option label="默认地址" :value="'1'"/>
        </el-select>
      </SearchItem>
      <el-popconfirm title="您确定批量删除这些收货地址吗？会进入回收站。" @confirm="handleDelete(null)">
        <template #reference>
          <el-button class="common-double-border-btn" type="danger" :disabled="delBtnStatus">
            <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
          </el-button>
        </template>
      </el-popconfirm>
    </SearchForm>

    <el-table :data="tableData" stripe max-height="500" style="width: 100%" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="addressSn" label="地址编号" show-overflow-tooltip width="100" align="center" />
      <el-table-column prop="userName" label="用户名" show-overflow-tooltip width="100" align="center"  />
      <el-table-column prop="consigneeName" label="收货人姓名" width="200" show-overflow-tooltip min-width="200" align="center" />
      <el-table-column prop="addressMemo" label="地址备注" width="120" min-width="120" align="center" />
      <el-table-column prop="mobile" label="联系电话" show-overflow-tooltip width="100" align="center" />
      <el-table-column prop="provinceName" label="省" show-overflow-tooltip width="100" align="center"  />
      <el-table-column prop="cityName" label="市" show-overflow-tooltip width="100" align="center" />
      <el-table-column prop="countyName" label="区" show-overflow-tooltip width="100" align="center"  />
      <el-table-column prop="detailInfo" label="收货地址信息" show-overflow-tooltip width="120" align="center" />
      <el-table-column prop="createTime" label="创建时间" show-overflow-tooltip width="200" min-width="200" align="center" />
      <el-table-column prop="action" label="操作" width="300" min-width="300" fixed="right" align="center" >
        <template v-slot="scope">
          <el-button type="primary" @click="handleDialogValue(scope.row.id)">
            <Icon :iconHref="'#icon-bianji-copy'" />&nbsp;&nbsp;编辑
          </el-button>
          <el-popconfirm title="您确定要删除这条收货地址吗？会进入回收站。" @confirm="handleDelete(scope.row.id)">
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

  </div>
  <Dialog v-model="dialogVisible" :dialogVisible="dialogVisible" :id="id" :dialogTitle="dialogTitle" @initList="initList" />
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, onMounted, reactive} from 'vue';
import Icon from "@/components/Icon.vue";
import Dialog from './component/dialog.vue';
import { ElMessage } from 'element-plus';
import SearchForm from '@/components/HeaderSearchCompont.vue';
import SearchItem from '@/components/HeaderSearchItemCompont.vue';

const tableData = ref([]);
const total = ref(0)
const queryForm = ref({
  userSn: '',
  userName: '',
  addressMemo: '',
  consigneeName: '',
  isDefault: '',
  pageNum: 1,
  pageSize: 15
})

const queryParams = reactive({
  userSn: '',
  userName: '',
  addressMemo: '',
  consigneeName: '',
  isDefault: '',
})

/**
 * 分页查询
 */
const initList = async () => {
  const res = await requestUtil.post("mall/address/manage/list", queryForm.value);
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
    dialogTitle.value = "收货地址详情"
  } else {
    id.value = -1;
    dialogTitle.value = "收货地址添加"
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
  const res = await requestUtil.post("mall/address/delete/ids", ids)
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
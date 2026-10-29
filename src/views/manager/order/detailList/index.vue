<template>
  <!-- 店铺分页查询订单详情 -->
  <div class="shop-order-detail-container">
    <SearchForm v-model="queryParams" @query="initList">
      <SearchItem label="用户账号">
        <el-input class="common-input" v-model="queryForm.userName" placeholder="请输入用户名..." clearable/>
      </SearchItem>
      <SearchItem label="商品名">
        <el-input class="common-input" v-model="queryForm.goodsName" placeholder="请输入收货人姓名..." clearable/>
      </SearchItem>
      <SearchItem label="物流单号">
        <el-input class="common-input" v-model="queryForm.shippingNo" placeholder="请输入地址备注..." clearable/>
      </SearchItem>
      <SearchItem label="起始时间">
        <el-date-picker v-model="queryForm.startTime" type="datetime" placeholder="起始时间"format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" clearable/>
      </SearchItem>
      <SearchItem label="结束时间">
        <el-date-picker v-model="queryForm.endTime" type="datetime" placeholder="结束时间"format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" clearable/>
      </SearchItem>
    </SearchForm>

    <el-tabs v-model="queryForm.shippingStatus" type="border-card" @tab-change="handlePaneClick">
      
      
      <!-- 等待发货 -->
      <el-tab-pane label="待发货" :name="'1'">
        <el-table :data="tableData" stripe max-height="500" style="width: 100%" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" />

          <el-table-column prop="userName" label="用户名" width="200" show-overflow-tooltip min-width="200" align="center" />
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
          <el-table-column prop="goodName" label="名称" show-overflow-tooltip width="300" min-width="300" align="center" />
          <el-table-column prop="goodNumber" label="购买数量" show-overflow-tooltip width="100" align="center"  />
          <el-table-column prop="actualPrice" label="支付金额" show-overflow-tooltip width="150" align="center"  />
          <el-table-column prop="orderStatus" label="订单状态" show-overflow-tooltip width="350" align="center">
            <template v-slot="scope">
              <el-tag type="info">
                {{ orderStatusMap[scope.row.orderStatus] }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="updateTime" label="更新时间" show-overflow-tooltip width="200" min-width="200" align="center" />
          <el-table-column prop="action" label="操作" width="200" min-width="200" fixed="right" align="center" >
            <template v-slot="scope">
              <el-button type="info" text @click="handleDrawerValue(scope.row.detailSn)">
                详情
              </el-button>
              <el-button v-if="scope.row.orderStatus == 201" type="primary" text @click="handleSendDialogValue(scope.row.detailSn)">
                设置发货
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination v-model:currentPage="queryForm.pageNum" v-model:page-size="queryForm.pageSize" :page-sizes="[15, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange" />
      </el-tab-pane>


      <!-- 已发货 -->
      <el-tab-pane label="已发货" :name="'2'">
      </el-tab-pane>

      <!-- 已收货 -->
      <el-tab-pane label="已收货" :name="'3'">
      </el-tab-pane>

      <!-- 退货 -->
      <el-tab-pane label="退货" :name="'4'">
      </el-tab-pane>
    </el-tabs>

  </div>
  <InfoDrawer v-model="infoDrawerVisible" :infoDrawerVisible="infoDrawerVisible" :orderSn="orderSn" />
  <SendDialog v-model="sendDialogVisible" :sendDialogVisible="sendDialogVisible" :orderSn="orderSn" @initList="initList"/>
</template>
<script setup>
import requestUtil, { getServerUrl } from "@/util/request";
import { ref, onMounted} from 'vue';
import Icon from "@/components/Icon.vue";
import SearchForm from '@/components/HeaderSearchCompont.vue';
import SearchItem from '@/components/HeaderSearchItemCompont.vue';
import InfoDrawer from './component/infoDrawer.vue';
import SendDialog from "./component/sendDialog.vue";
import { ElMessage } from 'element-plus';
import store from '@/store';
import { useRouter } from 'vue-router';

const tableData = ref([]);
const total = ref(0)
const queryForm = ref({
  userName: '',
  goodSn: '',
  goodsName: '',
  shopSn: '',
  shippingNo: '',
  shippingStatus: '1',
  startTime:'',
  endTime: '',
  pageNum: 1,
  pageSize: 15
})

/**
 * SearchBar 查询条件配置
 */
const searchFields = [
  { prop: 'userName', label: '用户名', type: 'input', placeholder: '请输入用户名' },
  { prop: 'goodsName', label: '商品名', type: 'input', placeholder: '请输入商品名' },
  { prop: 'shippingNo', label: '快递单号', type: 'input', placeholder: '请输入快递单号' },
  { prop: 'startTime', label: '开始时间', type: 'datetime', placeholder: '选择开始时间' },
  { prop: 'endTime', label: '结束时间', type: 'datetime', placeholder: '选择结束时间' }
]

/**
 * 重置查询：回到第一页
 */
const handleResetQuery = () => {
  queryForm.value.pageNum = 1;
  initList();
}

const orderStatusMap = {
  0:'订单创建成功等待付款', 
  100:'订单超时已过期', 
  101:'订单已取消' ,
  102:'订单已删除', 
  201:'订单已付款,等待发货', 
  300:'订单已发货', 
  301:'用户确认收货', 
  400:'申请退款', 
  401:'没有发货，退款',
  402:'已收货，退款退货'
}

const payStatusMap = {
  1: '未付款',
  2: '付款中', 
  3: '已付款',
  4: '退款'
}

const shippingStatusMap = {
  1: '待发货',
  2: '已发货', 
  3: '已收货',
  4: '退货'
}

const handlePaneClick = (tab, event) => {
  queryForm.value.pageNum = 1;
  queryForm.value.pageSize = 15;
  initList();
}

/**
 * 分页查询
 */
const initList = async () => {
  const res = await requestUtil.post("mall/order/detail/shop/page/list", queryForm.value);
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

const delBtnStatus = ref(true)
const multipleSelection = ref([])

const orderSn = ref('')
/**
 * 发货 打开 dialog
 */
const sendDialogVisible = ref(false)

const handleSendDialogValue = (sn) => {
  orderSn.value = sn;
  sendDialogVisible.value = true
}

/**
 * 商品详情信息 打开 drawer
 */
const infoDrawerVisible = ref(false)

const handleDrawerValue = (sn) => {
  orderSn.value = sn;
  infoDrawerVisible.value = true
}


const handleSelectionChange = (selection) => {
  console.log("勾选了")
  console.log(selection)
  multipleSelection.value = selection;
  delBtnStatus.value = selection.length == 0;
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
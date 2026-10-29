<template>
  <el-drawer :model-value="infoDrawerVisible" size="80%">
    <!-- 抽屉头部 -->
    <template #header="{ close }">
      <div class="shop_header_box">
        <div class="shop_header_box_left">
          <el-image v-if="form.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + form.imgUrl" fit="cover"  >
            <template #error>
              <div class="image-slot">
                <img src="@/assets/logo.png" width="50" height="50" />
              </div>
            </template>
          </el-image>
          <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
        </div>
        <div class="shop_header_box_right">
          <div class="shop_header_box_right_details">商品编号:{{form.detailSn}}</div>
        </div>
      </div>
    </template>

    <!-- 基本信息描述 -->
    <el-descriptions direction="vertical" :column="4" align="center" border>
      <el-descriptions-item label="订单状态" align="center">{{ orderStatusMap[form.orderStatus] || '-'}}</el-descriptions-item>
      <el-descriptions-item label="付款状态" align="center">{{payStatusMap[form.payStatus] || '-' }}</el-descriptions-item>
      <el-descriptions-item label="支付金额" align="center">{{form.actualPrice}}</el-descriptions-item>
      <el-descriptions-item label="更新时间" align="center">{{form.updateTime}}</el-descriptions-item>
    </el-descriptions>

    <el-divider />
    <!-- 标签信息 -->
    <el-tabs v-model="currentPane" type="border-card" @tab-change="handlePaneClick">
      <el-tab-pane label="订单信息" :name="'0'">
        <div class="drawer_shop_label_title">用户信息</div>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="用户名称" align="center">
            {{ form.nickname }}
          </el-descriptions-item>
          <el-descriptions-item label="用户电话" align="center">
            {{ form.phone }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider />

        <div class="drawer_shop_label_title">收货信息</div>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="收货人" align="center">
            {{ form.consignee }}
          </el-descriptions-item>
          <el-descriptions-item label="收货电话" align="center">
            {{ form.consigneePhone }}
          </el-descriptions-item>
          <el-descriptions-item label="收货地址" align="center">
            {{ form.detailAddress }}
          </el-descriptions-item>
          <el-descriptions-item label="快递单号" align="center">
            {{ form.shippingNo ? form.shippingNo : '-'}}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider />

        <div class="drawer_shop_label_title">订单信息</div>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="购买数量" align="center">
            {{ form.goodNumber ? form.goodNumber : '-'}}
          </el-descriptions-item>
          <el-descriptions-item label="发货状态" align="center">
            {{ shippingStatusMap[form.shippingStatus] ? payStatusMap[form.shippingStatus] : '-'}}
          </el-descriptions-item>
          <el-descriptions-item label="活动类型" align="center">
            {{ form.activityKind ? form.activityKind : '-'}}
          </el-descriptions-item>
          <el-descriptions-item label="活动编号" align="center">
            {{ form.activitySn ? form.activitySn : '-'}}
          </el-descriptions-item>
        </el-descriptions>

      </el-tab-pane>

      <el-tab-pane label="商品信息" :name="'1'">
        <el-descriptions direction="vertical" :column="3" align="center" border>
          <el-descriptions-item label="商品信息" align="center">
            <div class="order_detail_pane_good_box">
              <div class="order_detail_pane_good_box_img">
                <el-image v-if="form.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + form.imgUrl" fit="cover"  >
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </div>
              <div class="order_detail_pane_good_box_info">
                <div class="order_detail_pane_good_box_info_title">
                  {{ form.goodName }}
                </div>
                <div v-if="form.attributeList.length > 0" class="order_detail_pane_good_box_info_detail">
                  <div v-for="item in form.attributeList" :key="item" class="order_detail_pane_good_box_info_detail_item">
                    {{ item }}
                  </div>
                </div>
              </div>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="售价" align="center">{{form.retailPrice}}</el-descriptions-item>
          <el-descriptions-item label="购买数量" align="center">{{form.goodNumber}}</el-descriptions-item>
        </el-descriptions>
      </el-tab-pane>

      <el-tab-pane label="操作日志" :name="'2'">
        <div v-if="currentPane == '3'">
          <el-row class="header">
            <el-space wrap>
              <el-date-picker v-model="queryFormLog.startTime" type="datetime" placeholder="开始时间"format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"/>
              <el-date-picker v-model="queryFormLog.endTime" type="datetime" placeholder="结束时间"format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"/>
              <el-button class="common-double-border-btn" type="primary" @click="initLogList">
                <Icon :iconHref="'#icon-sousuotianchong-copy'" />&nbsp;&nbsp;搜索
              </el-button>
            </el-space>
          </el-row>
          <el-table :data="tableDataLog" stripe max-height="500" style="width: 100%">
            <el-table-column prop="createTime" label="操作时间" show-overflow-tooltip min-width="200" align="center" />
            <el-table-column prop="actionKind" label="操作类型" show-overflow-tooltip width="200" align="center" >
              <template #default="scope">
                <el-tag v-if="scope.row.actionKind == '0'" effect="plain" type="primary">新增商品</el-tag>
                <el-tag v-if="scope.row.actionKind == '1'" effect="plain" type="info">修改商品</el-tag>
                <el-tag v-if="scope.row.actionKind == '2'" effect="plain" type="danger">删除商品</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="memo" label="操作日志" show-overflow-tooltip width="200" align="center" />
            <el-table-column prop="userName" label="操作用户" show-overflow-tooltip width="200" align="center"  />
            <el-table-column prop="applyResultDesc" label="审核结果" min-width="120" align="center" />
          </el-table>
          <el-divider />
          <el-pagination v-model:currentPage="queryFormLog.pageNum" v-model:page-size="queryFormLog.pageSize" :page-sizes="[15, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="totalLog" @size-change="handleLogSizeChange" @current-change="handleLogCurrentChange" />
        </div>
      </el-tab-pane>
    </el-tabs>

  </el-drawer>
</template>
<script setup>
import { defineEmits, defineProps, ref, watch, computed  } from "vue"
import requestUtil, { getServerUrl } from "@/util/request";
import { ElMessage } from 'element-plus';

const props = defineProps(
  {
    orderSn: {
      type: String,
      default: '-1',
      required: true
    },
    infoDrawerVisible: {
      type: Boolean,
      default: false,
      required: true
    }
  }
)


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
  1: '未发货',
  2: '已发货', 
  3: '已收货',
  4: '退货'
}

const currentPane = ref('0')

const handlePaneClick = (tab, event) => {
  if(currentPane.value == '2'){
    queryFormLog.value.pageNum = 1;
    queryFormLog.value.pageSize = 15;
    initLogList();
  }
}

/**
 * 店铺信息
 */
const form = ref({
  detailSn: "",
  orderSn: "",
  orderStatus: "",
  payStatus: "",
  actualPrice: "",
  updateTime: "",
  nickname: "",
  phone: "",
  consignee: "",
  consigneePhone: "",
  detailAddress: "",
  shippingNo: "",
  goodNumber: "",
  shippingStatus: "",
  activityKind: "",
  activitySn: "",
  imgUrl: "",
  goodName: "",
  attributeList: [],
  retailPrice: ""
})

/**
 * 根据订单sku获取规格列表
 */
const initFormData = async (sn) => {
  const res = await requestUtil.get("mall/order/detail/simple/" + sn);
  let data = res.data;
  if (data.code == 200) {
    form.value = res.data.data.vo;
  } else {
    ElMessage.error(data.msg);
  }
}

/** 商品操作日志 */
const tableDataLog = ref([]);
const totalLog = ref(0)
const queryFormLog = ref({
  detailSn: '',
  startTime: '',
  endTime: '',
  pageNum: 1,
  pageSize: 5
})

const handleLogSizeChange = (pageSize) => {
  queryFormLog.value.pageNum = 1;
  queryFormLog.value.pageSize = pageSize;
  initLogList();
}
const handleLogCurrentChange = (pageNum) => {
  queryFormLog.value.pageNum = pageNum;
  initLogList();
}

const initLogList = async () => {
  const res = await requestUtil.post("mall/order/log/simple/list", queryFormLog.value);
  let data = res.data;
  if (data.code == 200) {
    tableDataLog.value = res.data.data.list.records;
    totalLog.value = res.data.data.list.total;
  } else {
    ElMessage.error(res ? data.msg : "请求失败");
  }
}

watch(
  () => props.infoDrawerVisible,
  () => {
    let goodsId = props.orderSn;
    
    queryFormLog.value.detailSn = goodsId;
    currentPane.value = '0';

    if(props.infoDrawerVisible){
        initFormData(goodsId);
    }else{
      form.value = {
          detailSn: "",
          orderSn: "",
          orderStatus: "",
          payStatus: "",
          actualPrice: "",
          updateTime: "",
          nickname: "",
          phone: "",
          consignee: "",
          consigneePhone: "",
          detailAddress: "",
          shippingNo: "",
          goodNumber: "",
          shippingStatus: "",
          activityKind: "",
          activitySn: "",
          imgUrl: "",
          goodName: "",
          attributeList: [],
          retailPrice: ""
        }
    }
    
  }
)
const emits = defineEmits(['update:infoDrawerVisible'])
const handleClose = () => {
  emits('update:infoDrawerVisible', false)
}
</script>
<style >
.shop_header_box{
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10px;
}

.shop_header_box_right{
  display: flex;
  flex-direction: column;
  gap: 5px;
  vertical-align: baseline;

}

.shop_header_box_right_name{
  font-size: 24px;
  font-weight: 700;
  line-height: 16px;
  color: #282828;
}

.shop_header_box_right_details{
  color: #606266;
}

.shop_label{
  padding-left: 10px;
  border-left: 3px solid #4073FA;
  font-size: 15px;
  line-height: 15px;
  color: #303133;
}

.drawer_shop_label_title{
  margin-bottom: 1rem;
  color: #303133;
  font-weight: 500;
  font-size: 1rem;
  padding-left: 0.75rem;
  border-left: 3px solid #4073FA;
  font-size: 15px;
  line-height: 1rem;
}

.order_detail_pane_good_box{
  display: flex;
  flex-direction: row;
  gap: 1rem;
}

.order_detail_pane_good_box_info{
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
}

.order_detail_pane_good_box_info_title{
  font-size: 2rem;
  box-sizing: border-box;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order_detail_pane_good_box_info_detail{
  display: flex;
  gap: 0.75rem;
}

.order_detail_pane_good_box_info_detail_item{
  font-size: 1.5rem;
  box-sizing: border-box;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #909399;
}

</style>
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
          <div class="shop_header_box_right_name">{{form.goodName}}</div>
          <div class="shop_header_box_right_details">商品编号:{{form.goodsSn}}</div>
        </div>
      </div>
    </template>

    <!-- 基本信息描述 -->
    <el-descriptions direction="vertical" :column="4" align="center" border>
      <el-descriptions-item label="店铺" align="center">{{form.shopName}}</el-descriptions-item>
      <el-descriptions-item label="创建用户" align="center">{{form.createUserName}}</el-descriptions-item>
      <el-descriptions-item label="状态" align="center">
        <el-select disabled v-model="form.auditStatus" placeholder="请选择审核状态" style="width: 180px">
          <el-option label="待审核" :value="'0'"/>
          <el-option label="通过" :value="'1'"/>
          <el-option label="不通过" :value="'2'"/>
        </el-select>
      </el-descriptions-item>
      <el-descriptions-item label="创建时间" align="center">{{form.createTime}}</el-descriptions-item>
    </el-descriptions>

    <el-divider />
    <!-- 标签信息 -->
    <el-tabs v-model="currentPane" type="border-card" @tab-change="handlePaneClick">
      <el-tab-pane label="商品信息" :name="'0'">
        <el-descriptions direction="vertical" :column="5" :style="blockMargin" border>
          <el-descriptions-item label="商品关键词" align="center">
            {{ form.keywords }}
          </el-descriptions-item>
          <el-descriptions-item label="商品排序" align="center">
            {{ form.sort }}
          </el-descriptions-item>
          <el-descriptions-item label="商品销量" align="center">
            {{ form.sales }}
          </el-descriptions-item>
          <el-descriptions-item label="商品库存" align="center">
            {{ form.goodsNumber }}
          </el-descriptions-item>
          <el-descriptions-item label="上架状态" align="left">
            <el-switch v-model="form.isOnSale" disabled inline-prompt active-text="上架" inactive-text="下架"  :active-value="'0'" :inactive-value="'1'"/>
          </el-descriptions-item>
          <el-divider />
          <el-descriptions-item label-class-name="shop_label" label="图片列表" align="left" :span="5">
            <div v-if="form.listPicUrl">
              <el-carousel :interval="5000" arrow="always">
                <el-carousel-item v-for="item in form.carouselList" :key="item">
                  <el-image v-if="item" style="width: 100%; height: 100%;" :src="getServerUrl() + item" fit="fill"  >
                    <template #error>
                      <div class="image-slot">
                        <img src="@/assets/logo.png" width="50" height="50" />
                      </div>
                    </template>
                  </el-image>
                  <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
                </el-carousel-item>
              </el-carousel>
            </div>
          </el-descriptions-item>
          <el-divider />
          <el-descriptions-item label-class-name="shop_label" label="商品描述" align="left" :span="5">
            <div v-html="form.goodsDesc" />
          </el-descriptions-item>
        </el-descriptions>
      </el-tab-pane>
      <el-tab-pane label="审核列表" :name="'1'">
        <div v-if="currentPane == '1'">
          <el-row class="header">
            <el-space wrap>
              <el-date-picker v-model="queryFormReview.startTime" type="datetime" placeholder="开始时间"format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"/>
              <el-date-picker v-model="queryFormReview.endTime" type="datetime" placeholder="结束时间"format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"/>
              <el-button class="common-double-border-btn" type="primary" @click="initReviewList">
                <Icon :iconHref="'#icon-sousuotianchong-copy'" />&nbsp;&nbsp;搜索
              </el-button>
            </el-space>
          </el-row>
          <el-table :data="tableDataReview" stripe max-height="500" style="width: 100%">
            <el-table-column prop="reviewTime" label="审核时间" show-overflow-tooltip min-width="200" align="center" />
            <el-table-column prop="reviewKind" label="审核类型" show-overflow-tooltip width="200" align="center" >
              <template #default="scope">
                <el-tag v-if="scope.row.reviewKind == '0'" effect="plain" type="primary">商品上架</el-tag>
                <el-tag v-if="scope.row.reviewKind == '1'" effect="plain" type="info">商品更新</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="reviewStatus" label="审核状态" show-overflow-tooltip width="200" align="center" >
              <template #default="scope">
                <el-tag v-if="scope.row.reviewStatus == '0'" effect="plain" type="primary">待审核</el-tag>
                <el-tag v-if="scope.row.reviewStatus == '1'" effect="plain" type="info">已通过</el-tag>
                <el-tag v-if="scope.row.reviewStatus == '2'" effect="plain" type="success">被驳回</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="reviewReason" label="审核原因" show-overflow-tooltip width="200" align="center" />
            <el-table-column prop="reviewUserName" label="操作用户" show-overflow-tooltip width="200" align="center"  />
          </el-table>
          <el-divider />
          <el-pagination v-model:currentPage="queryFormReview.pageNum" v-model:page-size="queryFormReview.pageSize" :page-sizes="[15, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="totalReview" @size-change="handleReviewSizeChange" @current-change="handleReviewCurrentChange" />
        </div>
      </el-tab-pane>
      <el-tab-pane label="规格列表" :name="'2'">
        <el-table :data="skuTableData" stripe max-height="500" style="width: 100%">
          <el-table-column v-for="(specGroup, groupIndex) in skuTableColumns" :key="groupIndex" :label="specGroup.keyName" min-width="120" align="center">
            <template v-slot="scope"> 
              <div v-for="(attributeIdx, idx) in scope.row.templateList[groupIndex].attributeList" :key="idx"  class="drawer-sku-cell-content">
                {{ attributeIdx.attributeName }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="imgUrl" label="规格图片" width="120" align="center" >
            <template v-slot="scope">
                <el-image v-if="scope.row.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + scope.row.imgUrl" fit="cover" >
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">未上传图片</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="retailPrice" label="售价" width="200" min-width="200" align="center" >
            <template #default="scope">
              <el-input-number disabled :precision="2" :min="0" v-model="scope.row.retailPrice" style="width: 120px" controls-position="right"/>
            </template>
          </el-table-column>
          <el-table-column prop="marketPrice" label="成本价" width="200" min-width="200" align="center">
            <template #default="scope">
              <el-input-number disabled :precision="2" :min="0" v-model="scope.row.marketPrice" style="width: 120px" controls-position="right"/>
            </template>
          </el-table-column>
          <el-table-column prop="underlinePrice" label="划线价" show-overflow-tooltip width="200" align="center" >
            <template #default="scope">
              <el-input-number disabled :precision="2" :min="0" v-model="scope.row.underlinePrice" style="width: 120px" controls-position="right"/>
            </template>
          </el-table-column>
          <el-table-column prop="goodsNumber" label="商品库存" show-overflow-tooltip width="200" align="center" >
            <template #default="scope">
              <el-input-number disabled v-model="scope.row.goodsNumber" :min="0" style="width: 120px" controls-position="right"/>
            </template>
          </el-table-column>
          <el-table-column prop="minSell" label="起售数量" show-overflow-tooltip width="200" align="center" >
            <template #default="scope">
              <el-input-number disabled v-model="scope.row.minSell" :min="1" style="width: 120px" controls-position="right"/>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="操作日志" :name="'3'">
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
import store from '@/store';
import editor from '@/components/editor.vue'

const props = defineProps(
  {
    id: {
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

const currentPane = ref('0')

const tableData = ref([]);
const total = ref(0)
const queryForm = ref({
  query: '',
  startTime: '',
  endTime: '',
  pageNum: 1,
  pageSize: 5
})

const handleSizeChange = (pageSize) => {
  queryForm.value.pageNum = 1;
  queryForm.value.pageSize = pageSize;
  initList()
}
const handleCurrentChange = (pageNum) => {
  queryForm.value.pageNum = pageNum;
  initList()
}

const initList = async () => {
  const res = await requestUtil.post("mall/shops/log/manage/list", queryForm.value);
  let data = res.data;
  if (data.code == 200) {
    tableData.value = res.data.data.list.records;
    total.value = res.data.data.list.total;
  } else {
    ElMessage.error(res ? data.msg : "请求失败");
  }
}

const handlePaneClick = (tab, event) => {
  if(currentPane.value == '1'){
    queryFormReview.value.pageNum = 1;
    queryFormReview.value.pageSize = 15;
    initReviewList();
  }
  
  if(currentPane.value == '3'){
    queryFormLog.value.pageNum = 1;
    queryFormLog.value.pageSize = 15;
    initLogList();
  }
  
}

/**
 * 店铺信息
 */
const form = ref({
  id: '-1',
  goodsSn: "",
  goodName: "",
  imgUrl: "",
  goodsNumber: "",
  isOnSale: "",
  keywords: "",
  goodsDesc: "",
  sort: "",
  createTime: "",
  auditStatus: "",
  sales: "",
  listPicUrl: "",
  shopName: "",
  createUserName: "",
  carouselList: ""
})

/**
 * 根据id获取表单信息
 */
const initFormData = async (id) => {
  const res = await requestUtil.get("mall/goods/get/info/" + id);
  let data = res.data;
  if (data.code == 200) {
    form.value = res.data.data.vo;
  } else {
    ElMessage.error(data.msg);
  }
}



const skuTableData = ref([]);

// 新增：计算属性，从第一行数据提取列定义
const skuTableColumns = computed(() => {
  if (skuTableData.value && skuTableData.value.length > 0) {
    return skuTableData.value[0].templateList || [];
  }
  return [];
});

/**
 * 根据商品id获取规格列表
 * @param id 商品id
 */
const initSkuFormData = async (id) => {
  const res = await requestUtil.post("mall/goods/sku/get/vo/list/by/" + id);
  let data = res.data;
  if (data.code == 200) {
    skuTableData.value = res.data.data.list;
  } else {
    ElMessage.error(data.msg);
  }
}


/** 商品审核操作日志 */
const tableDataReview = ref([]);
const totalReview = ref(0)
const queryFormReview = ref({
  query: '',
  goodsId: '',
  startTime: '',
  endTime: '',
  pageNum: 1,
  pageSize: 5
})

const handleReviewSizeChange = (pageSize) => {
  queryFormReview.value.pageNum = 1;
  queryFormReview.value.pageSize = pageSize;
  initReviewList();
}
const handleReviewCurrentChange = (pageNum) => {
  queryFormReview.value.pageNum = pageNum;
  initReviewList();
}

const initReviewList = async () => {
  const res = await requestUtil.post("mall/goods/review/simple/list", queryFormReview.value);
  let data = res.data;
  if (data.code == 200) {
    tableDataReview.value = res.data.data.list.records;
    totalReview.value = res.data.data.list.total;
  } else {
    ElMessage.error(res ? data.msg : "请求失败");
  }
}

/** 商品操作日志 */
const tableDataLog = ref([]);
const totalLog = ref(0)
const queryFormLog = ref({
  query: '',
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
  const res = await requestUtil.post("mall/goods/log/manage/list", queryFormLog.value);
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
    let goodsId = props.id;
    console.log("id=" + goodsId)
    
    queryForm.value.query = goodsId;
    queryFormLog.value.query = goodsId;
    queryFormReview.value.goodsId = goodsId;
    currentPane.value = '0';

    if(props.infoDrawerVisible){
      if (goodsId != -1) {
        initFormData(goodsId);
        initSkuFormData(goodsId);
      } else {
        form.value = {
          id: '-1',
          goodsSn: "",
          goodName: "",
          imgUrl: "",
          goodsNumber: "",
          isOnSale: "",
          keywords: "",
          goodsDesc: "",
          sort: "",
          createTime: "",
          auditStatus: "",
          sales: ""
        }
      }  
    }
    
  }
)
const emits = defineEmits(['update:infoDrawerVisible'])
const handleClose = () => {
  emits('update:infoDrawerVisible', false)
}
const size = ref('default')
const blockMargin = computed(() => {
  const marginMap = {
    large: '32px',
    default: '28px',
    small: '24px',
  }
  return {
    marginTop: marginMap[size.value] || marginMap.default,
  }
})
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

</style>
<template>
  <el-drawer :model-value="drawerVisible" size="60%">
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
          <div class="shop_header_box_right_name">{{form.shopName}}</div>
          <div class="shop_header_box_right_details">{{form.details}}</div>
        </div>
      </div>
    </template>

    <!-- 基本信息描述 -->
    <el-descriptions direction="vertical" :column="4" align="center" border>
      <el-descriptions-item label="联系人" align="center">{{form.applyer}}</el-descriptions-item>
      <el-descriptions-item label="联系电话" align="center">{{form.telephone}}</el-descriptions-item>
      <el-descriptions-item label="状态" align="center">
        <el-select disabled v-model="form.applyStatus" placeholder="请选择审核状态" style="width: 180px">
          <el-option label="待审核" :value="'0'"/>
          <el-option label="通过" :value="'1'"/>
          <el-option label="不通过" :value="'2'"/>
        </el-select>
      </el-descriptions-item>
      <el-descriptions-item label="入驻时间" align="center">{{form.createTime}}</el-descriptions-item>
    </el-descriptions>

    <el-divider />
    <!-- 标签信息 -->
    <el-tabs v-model="currentPane" type="border-card" @tab-change="handlePaneClick">
      <el-tab-pane label="介绍信息" :name="'0'">
        <el-descriptions direction="vertical" :column="2" :style="blockMargin">
          <el-descriptions-item label-class-name="shop_label" label="店铺描述" align="left" :span="2">
            <div v-html="form.shopDesc" />
          </el-descriptions-item>
          <el-divider />
          <el-descriptions-item label-class-name="shop_label" label="店铺介绍" align="left" :span="2">
            <div v-html="form.shopIntroduction" />
          </el-descriptions-item>
          <el-divider />
          <el-descriptions-item label-class-name="shop_label" label="服务保障" align="left" :span="2">
            <div v-html="form.serviceGuarantee" />
          </el-descriptions-item>
        </el-descriptions>
      </el-tab-pane>
      <el-tab-pane label="保障信息" :name="'1'">
        <el-descriptions direction="vertical" :column="5" align="center" border>
          <el-descriptions-item label="身份证号" align="center">{{form.idCard}}</el-descriptions-item>
          <el-descriptions-item label="身份证正面" align="center" :span="2">
            <el-image v-if="form.idCardFront"style="width: 100px; height: 100px;" :src="getServerUrl() + form.idCardFront" fit="cover" >
              <template #error>
                <div class="image-slot">
                  <img src="@/assets/logo.png" width="50" height="50" />
                </div>
              </template>
            </el-image>
            <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="身份证背面" align="center" :span="2">
            <el-image v-if="form.idCardReverse"style="width: 100px; height: 100px;" :src="getServerUrl() + form.idCardReverse" fit="cover" >
              <template #error>
                <div class="image-slot">
                  <img src="@/assets/logo.png" width="50" height="50" />
                </div>
              </template>
            </el-image>
            <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="公司名称" align="center">{{form.companyName}}</el-descriptions-item>
          <el-descriptions-item label="营业执照" align="center" :span="2">
            <el-image v-if="form.companyLicense"style="width: 100px; height: 100px;" :src="getServerUrl() + form.companyLicense" fit="cover" >
              <template #error>
                <div class="image-slot">
                  <img src="@/assets/logo.png" width="50" height="50" />
                </div>
              </template>
            </el-image>
            <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </el-tab-pane>
      <el-tab-pane label="管理账号" :name="'2'">
        <el-descriptions direction="vertical" :column="3" :style="blockMargin">
          <el-descriptions-item label="用户名" align="center">
            {{ userVo.userName }}
          </el-descriptions-item>
          <el-descriptions-item label="用户编号" align="center">
            {{ userVo.userSn }}
          </el-descriptions-item>
          <el-descriptions-item label="用户昵称" align="center">
            {{ userVo.realName }}
          </el-descriptions-item>
          <el-descriptions-item label="用户电话" align="center">
            {{ userVo.mobile }}
          </el-descriptions-item>
          <el-descriptions-item label="注册时间" align="center">
            {{ userVo.createTime }}
          </el-descriptions-item>
          <el-descriptions-item label="账号状态" align="center">
            <el-select disabled v-model="userVo.status" placeholder="请选择审核状态" style="width: 180px">
              <el-option label="待审核" :value="'0'"/>
              <el-option label="通过" :value="'1'"/>
              <el-option label="不通过" :value="'2'"/>
            </el-select>
          </el-descriptions-item>
          <el-descriptions-item label="用户头像" align="center">
            <el-image v-if="userVo.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + userVo.imgUrl" fit="cover" >
              <template #error>
                <div class="image-slot">
                  <img src="@/assets/logo.png" width="50" height="50" />
                </div>
              </template>
            </el-image>
            <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </el-tab-pane>
      <el-tab-pane label="操作日志" :name="'3'">
        <div v-if="currentPane == '3'">
          <el-row class="header">
            <el-space wrap>
              <el-date-picker v-model="queryForm.startTime" type="datetime" placeholder="开始时间"format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"/>
              <el-date-picker v-model="queryForm.endTime" type="datetime" placeholder="结束时间"format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"/>
              <el-button class="common-double-border-btn" type="primary" @click="initList">
                <Icon :iconHref="'#icon-sousuotianchong-copy'" />&nbsp;&nbsp;搜索
              </el-button>
            </el-space>
          </el-row>
          <el-table :data="tableData" stripe max-height="500" style="width: 100%">
            <el-table-column prop="createTime" label="操作时间" show-overflow-tooltip min-width="200" align="center" />
            <el-table-column prop="memo" label="操作日志" show-overflow-tooltip width="200" align="center" />
            <el-table-column prop="userName" label="操作用户" show-overflow-tooltip width="200" align="center"  />
            <el-table-column prop="applyResultDesc" label="审核结果" min-width="120" align="center" />
          </el-table>
          <el-divider />
          <el-pagination v-model:currentPage="queryForm.pageNum" v-model:page-size="queryForm.pageSize" :page-sizes="[15, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange" />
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
    drawerVisible: {
      type: Boolean,
      default: false,
      required: true
    }
  }
)

const currentPane = ref('0')

const userList = ref([])

const initUserSelectList = async () => {
  const res = await requestUtil.post("sys/user/select/option/vo");
  let data = res.data;
  if (data.code == 200) {
    userList.value = data.data.list;
  } else {
    ElMessage.error(data.msg);
  }
}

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
  queryForm.value.pageNum = 1;
  queryForm.value.pageSize = 15;
  initList();
}

/**
 * 店铺信息
 */
const form = ref({
  id: '-1',
  shopSn: "",
  shopName: "",
  imgUrl: "",
  managerUsersId: "",
  details: "",
  telephone: "",
  shopDesc: "",
  sort: "",
  createTime: "",
  applyer: "",
  applyStatus: "",
  idCard: "",
  idCardFront: "",
  idCardReverse: "",
  companyName: "",
  companyLicense: "",
  shopIntroduction: "",
  serviceGuarantee: ""
})

/**
 * 用户信息
 */
const userVo = ref({
  id: '-1',
  userName: "",
  userSn: "",
  imgUrl: "",
  realName: "",
  mobile: "",
  status: "",
  createTime: "",
  isDelete: ""
})

const formRef = ref(null)

/**
 * 根据id获取表单信息
 */
const initFormData = async (id) => {
  const res = await requestUtil.get("mall/shop/" + id);
  let data = res.data;
  if (data.code == 200) {
    form.value = res.data.data.vo;
  } else {
    ElMessage.error(data.msg);
  }
}


const initUserData = async (shopId) => {
  const res = await requestUtil.post("sys/user/get/shop/manage/" + shopId);
  let data = res.data;
  if (data.code == 200) {
    userVo.value = res.data.data.vo;
  } else {
    ElMessage.error(data.msg);
  }
}

watch(
  () => props.drawerVisible,
  () => {
    let shopId = props.id;
    console.log("id=" + shopId)
    
    queryForm.value.query = shopId;
    currentPane.value = '0';

    if(props.drawerVisible){
      if (shopId != -1) {
        initFormData(shopId);
        initUserData(shopId);
      } else {
        form.value = {
          id: '-1',
          shopSn: "",
          shopName: "",
          imgUrl: "",
          managerUsersId: "",
          details: "",
          telephone: "",
          shopDesc: "",
          sort: "",
          createTime: "",
          applyer: "",
          applyStatus: "",
          idCard: "",
          idCardFront: "",
          idCardReverse: "",
          companyName: "",
          companyLicense: "",
          shopIntroduction: "",
          serviceGuarantee: ""
        }
      }  
      initUserSelectList();
    }
    
  }
)
const emits = defineEmits(['update:drawerVisible'])
const handleClose = () => {
  emits('update:drawerVisible', false)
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
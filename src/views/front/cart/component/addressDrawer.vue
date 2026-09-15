<template>
  <el-drawer :model-value="addressDrawerVisible" size="80%"  title="收货地址列表">

    <!-- 基本信息描述 -->
     <div v-if="addAddressFormFlag">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">

      <el-form-item label="收货人姓名" prop="userName">
        <el-input maxlength="20" show-word-limit style="width: 240px" v-model="form.userName" />
      </el-form-item>

      <el-form-item label="地址备注" prop="addressMemo">
        <el-input maxlength="20" show-word-limit style="width: 240px" v-model="form.addressMemo" />
      </el-form-item>

      <el-form-item label="联系电话" prop="mobile">
        <el-input maxlength="20" show-word-limit style="width: 240px" v-model="form.mobile" />
      </el-form-item>

      <el-form-item label="收货地址" >
        <el-cascader ref="cascaderRef" v-model="selectedArea" :options="areaOptions" :props="cascaderProps" placeholder="SELECT AREA..." @change="handleAreaChange"/>
      </el-form-item>

      <el-form-item label="详细地址" prop="detailInfo">
        <el-input maxlength="20" show-word-limit style="width: 240px" v-model="form.detailInfo" />
      </el-form-item>

      <el-form-item label="默认状态" prop="isDefault">
        <el-select v-model="form.isDefault" placeholder="请选择审核状态" style="width: 240px">
          <el-option label="非默认" :value="'0'"/>
          <el-option label="默认地址" :value="'1'"/>
        </el-select>
      </el-form-item>
      
      </el-form>
      <div>
        <span class="dialog-footer">
          <el-button type="primary" @click="handleConfirm">确认</el-button>
          <el-button @click="closeAddAddressForm">关闭</el-button>
        </span>
      </div>
     </div>

    <el-divider />
    <!-- 地址列表 -->
    <!--搜索框-->
    <el-row class="address_drawer_header">
      <el-col :span="7">
        <span>地址备注：</span>
        <el-input class="common-input" placeholder="请输入地址备注..." style="max-width:240px" v-model="queryForm.addressMemo" clearable></el-input>
      </el-col>
      <el-button class="common-double-border-btn" type="primary" @click="initList">
        <Icon :iconHref="'#icon-sousuotianchong-copy'" />&nbsp;&nbsp;搜索
      </el-button>
      <el-button class="common-double-border-btn" type="success" @click="handleAddAddressFormFlag()">
        <Icon :iconHref="'#icon-xinjian'" />&nbsp;&nbsp;新增
      </el-button>
      <el-popconfirm title="您确定批量删除这些收货地址吗？会进入回收站。" @confirm="handleDelete(null)">
        <template #reference>
          <el-button class="common-double-border-btn" type="danger" :disabled="delBtnStatus">
            <Icon :iconHref="'#icon-shanchu-copy'" />&nbsp;&nbsp;批量删除
          </el-button>
        </template>
      </el-popconfirm>
    </el-row>

    <el-table :data="tableData" stripe max-height="500" style="width: 100%" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="addressSn" label="地址编号" show-overflow-tooltip width="100" align="center" />
      <el-table-column prop="userName" label="收货人姓名" show-overflow-tooltip width="100" align="center"  />
      <el-table-column prop="addressMemo" label="地址备注" width="120" min-width="120" align="center" />
      <el-table-column prop="mobile" label="联系电话" show-overflow-tooltip width="100" align="center" />
      <el-table-column prop="provinceName" label="省" show-overflow-tooltip width="100" align="center"  />
      <el-table-column prop="cityName" label="市" show-overflow-tooltip width="100" align="center" />
      <el-table-column prop="countyName" label="区" show-overflow-tooltip width="100" align="center"  />
      <el-table-column prop="detailInfo" label="收货地址信息" show-overflow-tooltip width="120" align="center" />
      <el-table-column prop="action" label="操作" width="300" min-width="300" fixed="right" align="center" >
        <template v-slot="scope">
          <el-popconfirm title="您确定要删除这条收货地址吗？会进入回收站。" @confirm="handleDelete(scope.row.addressSn)">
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

  </el-drawer>
</template>
<script setup>
import { defineEmits, defineProps, ref, watch, computed  } from "vue"
import requestUtil, { getServerUrl } from "@/util/request";
import { ElMessage } from 'element-plus';
import store from '@/store';
import { regionData } from 'element-china-area-data';
const props = defineProps(
  {
    addressDrawerVisible: {
      type: Boolean,
      default: false,
      required: true
    }
  }
)


/** 省市区 数据 */
// 2. 定义响应式数据
const selectedArea = ref([]); // 存储选中的 code 数组，如 ['110000', '110100', '110101']

// 3. 配置项
const cascaderProps = {
  value: 'value',
  label: 'label',
  children: 'children',
};

// 使用 regionData (包含省市区三级)
const areaOptions = ref(regionData);

const cascaderRef = ref(null);

const handleAreaChange = () => {
  if (!cascaderRef.value) return;
  const nodes = cascaderRef.value.getCheckedNodes();
  if (nodes.length) {
    const textPath = nodes.map(node => node.pathLabels).join(' ');
    const parts = textPath.split(',').map(item => item.trim());
    const [province, city, district] = parts;

    form.value.provinceName = province;
    form.value.cityName = city;
    form.value.countyName = district;
  }
};

/** 新增地址表单 */
const addAddressFormFlag = ref(false)

const handleAddAddressFormFlag = () =>{
  addAddressFormFlag.value = true;
}

const closeAddAddressForm = () =>{
  addAddressFormFlag.value = false;
}


/** 展示用户收货地址 */
const tableData = ref([]);
const total = ref(0)
const queryForm = ref({
  addressMemo: '',
  pageNum: 1,
  pageSize: 15
})

/**
 * 分页查询
 */
const initList = async () => {
  const res = await requestUtil.post("mall/address/user/list", queryForm.value);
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
      ids.push(row.addressSn)
    })
  }
  const res = await requestUtil.post("mall/address/delete/sn", ids)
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
 * 店铺信息
 */
const form = ref({
  userName: "",
  addressMemo: "",
  mobile: "",
  provinceName: "",
  cityName: "",
  countyName: "",
  detailInfo: "",
  isDefault: "0"
})

const rules = ref({
  userName: [{ required: true, message: '请输入收货人姓名' }],
  addressMemo: [{ required: true, message: "请输入收货地址名称" }],
  mobile: [{ required: true, message: "请输入联系电话" }],
  provinceName: [{ required: true, message: "请选择地址" }],
  detailInfo: [{ required: true, message: "请输入详细地址" }]
})
const formRef = ref(null)

const handleConfirm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try{
        let result = await requestUtil.post("mall/address/add", form.value);
        let data = result.data;
        if (data.code == 200) {
          ElMessage.success("执行成功！")
          formRef.value.resetFields();
          initList();
        } else {
          ElMessage.error(data.msg);
        }
      }catch(e){
        console.log(e)
      }finally{
        closeAddAddressForm();
      }
    } else {
      console.log("fail")
    }
  })
}

watch(
  () => props.addressDrawerVisible,
  () => {
    if(props.addressDrawerVisible){
        initList();  
    }
  }
)
const emits = defineEmits(['update:addressDrawerVisible'])
const handleClose = () => {
  emits('update:addressDrawerVisible', false)
}

</script>
<style >
.address_drawer_header {
  padding: 10px 20px;
  background-color: #fff;
  box-sizing: border-box;
  border-radius: 10px;
  margin-bottom: 16px;
  display: flex;
  gap: 10px;
}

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
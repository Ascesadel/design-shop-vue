<template>
  <el-dialog :modelValue="dialogVisible" :title="dialogTitle" fullscreen center @close="handleClose">
    <div>
      <div>
        <el-row class="log-dialog-row">
          <el-col :span="12">
            <el-form ref="formRef" :model="shopForm" label-width="120px">
              <el-form-item>
                <h4>当前店铺信息</h4>
              </el-form-item>
              <el-form-item label="店铺编号" prop="shopSn">
                <el-input disabled v-model="shopForm.shopSn" />
              </el-form-item>
              <el-form-item label="店铺名称" prop="shopName">
                <el-input disabled v-model="shopForm.shopName" />
              </el-form-item>

              <el-form-item label="店铺图片" prop="imgUrl">
                <el-image disabled v-if="shopForm.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + shopForm.imgUrl" 
                fit="cover" :preview-src-list="[getServerUrl() + shopForm.imgUrl]" preview-teleported>
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-form-item>

              <el-form-item label="管理人员" prop="managerUsersId">
                <el-select v-model="shopForm.managerUsersId" disabled multiple placeholder="请选择管理人员" style="width: 240px" collapse-tags collapse-tags-tooltip>
                  <el-option v-for="item in userList" :key="item.id" :label="item.realName" :value="item.id" />
                </el-select>
              </el-form-item>

              <el-form-item label="店铺地址" prop="details">
                <el-input disabled v-model="shopForm.details" />
              </el-form-item>

              <el-form-item label="联系电话" prop="telephone">
                <el-input disabled v-model="shopForm.telephone" />
              </el-form-item>

              <el-form-item label="店铺描述" prop="shopDesc">
                <div v-html="shopForm.shopDesc" />
              </el-form-item>

              <el-form-item label="创建时间" prop="createTime">
                <el-date-picker disabled v-model="shopForm.createTime" type="datetime" placeholder="选择日期" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" />
              </el-form-item>

              <el-form-item label="申请人" prop="applyer">
                <el-input disabled v-model="shopForm.applyer" />
              </el-form-item>

              <el-form-item label="身份证号" prop="idCard">
                <el-input disabled v-model="shopForm.idCard" />
              </el-form-item>

              <el-form-item label="身份证正面" prop="idCardFront">
                <el-image disabled v-if="shopForm.idCardFront"style="width: 100px; height: 100px;" :src="getServerUrl() + shopForm.idCardFront" 
                fit="cover" :preview-src-list="[getServerUrl() + shopForm.idCardFront]" preview-teleported>
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-form-item>


              <el-form-item label="身份证反面" prop="idCardReverse">
                <el-image disabled v-if="shopForm.idCardReverse" style="width: 100px; height: 100px;" :src="getServerUrl() + shopForm.idCardReverse" 
                fit="cover" :preview-src-list="[getServerUrl() + shopForm.idCardReverse]" preview-teleported>
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-form-item>

              <el-form-item label="公司名称" prop="companyName">
                <el-input disabled v-model="shopForm.companyName" />
              </el-form-item>

              <el-form-item label="公司营业执照" prop="companyLicense">
                <el-image disabled v-if="shopForm.companyLicense" style="width: 100px; height: 100px;" :src="getServerUrl() + shopForm.companyLicense" 
                fit="cover" :preview-src-list="[getServerUrl() + shopForm.companyLicense]" preview-teleported>
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-form-item>

              <el-form-item label="店铺描述" prop="shopIntroduction">
                <div v-html="shopForm.shopIntroduction" />
              </el-form-item>

              <el-form-item label="服务保障" prop="serviceGuarantee">
                <div v-html="shopForm.serviceGuarantee" />
              </el-form-item>
              <el-form-item prop="isDelete" label="删除状态" >
                <el-select disabled v-model="shopForm.isDelete" placeholder="请选择删除状态" style="width: 180px">
                  <el-option label="正常" :value="'0'"/>
                  <el-option label="回收站" :value="'1'"/>
                </el-select>
              </el-form-item>              
            </el-form>
            
          </el-col>
          <el-col :span="12">
            <el-form ref="formRef" :model="form" label-width="120px">
              <el-form-item>
                <h4>日志记录信息</h4>
              </el-form-item>
              <el-form-item label="店铺编号" prop="shopSn">
                <el-input disabled v-model="form.shopSn" />
              </el-form-item>
              <el-form-item label="店铺名称" prop="shopName">
                <el-input disabled v-model="form.shopName" />
              </el-form-item>

              <el-form-item label="店铺图片" prop="imgUrl">
                <el-image disabled v-if="form.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + form.imgUrl" 
                fit="cover" :preview-src-list="[getServerUrl() + form.imgUrl]" preview-teleported>
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-form-item>

              <el-form-item label="管理人员" prop="managerUsersId">
                <el-select v-model="form.managerUsersId" disabled multiple placeholder="请选择管理人员" style="width: 240px" collapse-tags collapse-tags-tooltip>
                  <el-option v-for="item in userList" :key="item.id" :label="item.realName" :value="item.id" />
                </el-select>
              </el-form-item>

              <el-form-item label="店铺地址" prop="details">
                <el-input disabled v-model="form.details" />
              </el-form-item>

              <el-form-item label="联系电话" prop="telephone">
                <el-input disabled v-model="form.telephone" />
              </el-form-item>

              <el-form-item label="店铺描述" prop="shopDesc">
                <div v-html="form.shopDesc" />
              </el-form-item>

              <el-form-item label="创建时间" prop="createTime">
                <el-date-picker disabled v-model="form.createTime" type="datetime" placeholder="选择日期" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" />
              </el-form-item>

              <el-form-item label="申请人" prop="applyer">
                <el-input disabled v-model="form.applyer" />
              </el-form-item>

              <el-form-item label="身份证号" prop="idCard">
                <el-input disabled v-model="form.idCard" />
              </el-form-item>

              <el-form-item label="身份证正面" prop="idCardFront">
                <el-image disabled v-if="form.idCardFront"style="width: 100px; height: 100px;" :src="getServerUrl() + form.idCardFront" 
                fit="cover" :preview-src-list="[getServerUrl() + form.idCardFront]" preview-teleported>
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-form-item>


              <el-form-item label="身份证反面" prop="idCardReverse">
                <el-image disabled v-if="form.idCardReverse" style="width: 100px; height: 100px;" :src="getServerUrl() + form.idCardReverse" 
                fit="cover" :preview-src-list="[getServerUrl() + form.idCardReverse]" preview-teleported>
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-form-item>

              <el-form-item label="公司名称" prop="companyName">
                <el-input disabled v-model="form.companyName" />
              </el-form-item>

              <el-form-item label="公司营业执照" prop="companyLicense">
                <el-image disabled v-if="form.companyLicense" style="width: 100px; height: 100px;" :src="getServerUrl() + form.companyLicense" 
                fit="cover" :preview-src-list="[getServerUrl() + form.companyLicense]" preview-teleported>
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-form-item>

              <el-form-item label="店铺描述" prop="shopIntroduction">
                <div v-html="form.shopIntroduction" />
              </el-form-item>

              <el-form-item label="服务保障" prop="serviceGuarantee">
                <div v-html="form.serviceGuarantee" />
              </el-form-item>
              
            </el-form>
          </el-col>
        </el-row>
      </div>
      <el-divider />
      <div class="description-box">
        <el-descriptions title="日志描述信息" direction="vertical":column="2" border>
          <el-descriptions-item label="操作用户账号">{{ form.userName }}</el-descriptions-item>
          <el-descriptions-item label="操作用户昵称">{{ form.realName }}</el-descriptions-item>
          <el-descriptions-item label="操作时间">{{ form.createTime }}</el-descriptions-item>
          <el-descriptions-item label="操作审核描述">{{ form.applyResultDesc }}</el-descriptions-item>
          <el-descriptions-item label="操作描述">{{ form.memo }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script setup>
import { defineEmits, defineProps, ref, watch } from "vue"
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
    dialogTitle: {
      type: String,
      default: '',
      required: true
    },
    dialogVisible: {
      type: Boolean,
      default: false,
      required: true
    }
  }
)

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

const shopForm = ref({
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
  isDelete: '0',
  applyStatus: "",
  idCard: "",
  idCardFront: "",
  idCardReverse: "",
  companyName: "",
  companyLicense: "",
  shopIntroduction: "",
  serviceGuarantee: ""
})

const formRef = ref(null)
const initFormData = async (id) => {
  const res = await requestUtil.get("mall/shops/log/detail/" + id);
  let data = res.data;
  if (data.code == 200) {
    form.value = res.data.data.vo;
    shopForm.value = res.data.data.shop;
  } else {
    ElMessage.error(data.msg);
  }
}
watch(
  () => props.dialogVisible,
  () => {
    let id = props.id;
    console.log("id=" + id)
    if(props.dialogVisible){
      if (id != -1) {
        initFormData(id);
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
          applyer: "",
          applyStatus: "",
          idCard: "",
          idCardFront: "",
          idCardReverse: "",
          companyName: "",
          companyLicense: "",
          shopIntroduction: "",
          serviceGuarantee: "",

          memo:'',
          userName:'0',
          realName:'0',
          applyResultDesc:'',
          createTime: ""
        },
        shopForm.value = {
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
const emits = defineEmits(['update:modelValue', 'initUserList'])
const handleClose = () => {
  emits('update:modelValue', false)
}
</script>
<style >

.description-box{
  box-sizing: border-box;
  padding: 20px;
}
</style>
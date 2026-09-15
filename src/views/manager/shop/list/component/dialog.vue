<template>
  <el-dialog :modelValue="dialogVisible" :title="dialogTitle" width="50%" @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">

      <el-form-item label="店铺编号" prop="shopSn">
        <el-input disabled v-model="form.shopSn" />
      </el-form-item>
      <el-form-item label="店铺名称" prop="shopName">
        <el-input v-model="form.shopName" />
      </el-form-item>

      <el-form-item label="店铺图片" prop="imgUrl">
        <el-upload :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/ShopImageUpload')" 
              :show-file-list="false" :on-success="(res) => handleUploadSuccess(res, 'imgUrl')":before-upload="beforeAvatarUpload">
                <el-image v-if="form.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + form.imgUrl" fit="cover"  >
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
        </el-upload>
      </el-form-item>

      <el-form-item label="管理人员" prop="managerUsersId">
        <el-select 
          v-model="form.managerUsersId" 
          multiple 
          filterable 
          placeholder="请选择管理人员" 
          style="width: 240px"
          collapse-tags
          collapse-tags-tooltip
        >
          <el-option v-for="item in userList" :key="item.id" :label="item.realName" :value="item.id" />
        </el-select>

      </el-form-item>

      <el-form-item label="店铺地址" prop="details">
        <el-input v-model="form.details" />
      </el-form-item>

      <el-form-item label="联系电话" prop="telephone">
        <el-input v-model="form.telephone" />
      </el-form-item>

      <el-form-item label="店铺描述" prop="shopDesc">
        <editor v-if="dialogVisible" v-model="form.shopDesc" :modelUrl="modelUrl" />
      </el-form-item>

      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker v-model="form.createTime" type="datetime" placeholder="选择日期" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" />
      </el-form-item>

      <el-form-item label="申请人" prop="applyer">
        <el-input v-model="form.applyer" />
      </el-form-item>

      <el-form-item label="审核状态" prop="applyStatus">
        <el-select v-model="form.applyStatus" placeholder="请选择审核状态" style="width: 240px">
          <el-option label="待审核" :value="'0'"/>
          <el-option label="通过" :value="'1'"/>
          <el-option label="不通过" :value="'2'"/>
        </el-select>
      </el-form-item>

      <el-form-item label="身份证号" prop="idCard">
        <el-input v-model="form.idCard" />
      </el-form-item>

      <el-form-item label="身份证正面" prop="idCardFront">
        <el-upload :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/IdCardFrontUpload')" 
              :show-file-list="false" :on-success="(res) => handleUploadSuccess(res, 'idCardFront')":before-upload="beforeAvatarUpload">
                <el-image v-if="form.idCardFront"style="width: 100px; height: 100px;" :src="getServerUrl() + form.idCardFront" fit="cover" >
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
        </el-upload>
      </el-form-item>


      <el-form-item label="身份证反面" prop="idCardReverse">
        <el-upload :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/IdCardReverseUpload')" 
              :show-file-list="false" :on-success="(res) => handleUploadSuccess(res, 'idCardReverse')":before-upload="beforeAvatarUpload">
                <el-image v-if="form.idCardReverse"style="width: 100px; height: 100px;" :src="getServerUrl() + form.idCardReverse" fit="cover" >
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
        </el-upload>
      </el-form-item>

      <el-form-item label="公司名称" prop="companyName">
        <el-input v-model="form.companyName" />
      </el-form-item>

      <el-form-item label="公司营业执照" prop="companyLicense">
        <el-upload :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/CompanyLicenseUpload')" 
              :show-file-list="false" :on-success="(res) => handleUploadSuccess(res, 'companyLicense')":before-upload="beforeAvatarUpload">
                <el-image v-if="form.companyLicense"style="width: 100px; height: 100px;" :src="getServerUrl() + form.companyLicense" fit="cover" >
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
        </el-upload>
      </el-form-item>

      <el-form-item label="店铺描述" prop="shopIntroduction">
        <editor v-if="dialogVisible" v-model="form.shopIntroduction" :modelUrl="modelUrl" />
      </el-form-item>

      <el-form-item label="服务保障" prop="serviceGuarantee">
        <editor v-if="dialogVisible" v-model="form.serviceGuarantee" :modelUrl="modelUrl" />
      </el-form-item>
      
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="handleConfirm">确认</el-button>
        <el-button @click="handleClose">取消</el-button>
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

const headers = ref({
  token: store.getters.GET_TOKEN
})

const imageUrl = ref("")

const modelUrl = ref('/common/upload/img')

/**
 * 获取拼接后的请求url
 * @param {String} path - 请求url
 */
const getUploadAction = (path) => {
  return getServerUrl() + path;
}

/**
 * 通用图片上传成功回调
 * @param {Object} res - 上传接口返回的结果
 * @param {String} field - 需要更新的 shopForm 中的字段名 (例如 'idCardFront', 'imgUrl')
 */
const handleUploadSuccess = (res, field) => {
  if (res.code == 200) {
    // 假设后端返回结构为 { code: 200, data: { src: 'xxx.jpg' } } 
    // 请根据实际后端返回调整取值逻辑，如果是直接返回字符串则用 res.data
    const imgPath = res.data.src || res.data; 
    
    // 动态更新 shopForm 中对应的字段
    // 如果后端返回的是相对路径，可能需要拼接 getServerUrl()，这里先存原始值或完整URL
    // 建议：如果后端只返回文件名，这里存文件名；如果返回完整URL，存URL。
    // 为了回显方便，通常存后端返回的相对路径，前端展示时再拼接，或者存完整URL。
    // 这里假设我们存相对路径，展示时再拼接（参考下面的 template 修改）
    shopForm.value[field] = imgPath;
    
    ElMessage.success("图片上传成功");
  } else {
    ElMessage.error(res.msg || "上传失败");
  }
}

/**
 * 通用图片上传前校验
 * @param {Object} file - 上传文件
 */
const beforeAvatarUpload = (file) => {
  const isJPG = file.type === 'image/jpeg'
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isJPG) {
    ElMessage.error('图片必须是jpg格式')
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过2M!')
  }
  return isJPG && isLt2M
}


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

const rules = ref({
  shopName: [{ required: true, message: '请输入店铺名称' }],
  telephone: [{ required: true, message: "请输入店铺联系方式" }],
  shopDesc: [{ required: true, message: "请输入店铺描述" }]
})
const formRef = ref(null)
const initFormData = async (id) => {
  const res = await requestUtil.get("mall/shop/" + id);
  let data = res.data;
  if (data.code == 200) {
    form.value = res.data.data.vo;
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
const handleConfirm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      let result;
      if (form.value.id == -1) {
        result = await requestUtil.post("mall/shop/save", form.value);
      }else{
        result = await requestUtil.post("mall/shop/update", form.value);
      }
      let data = result.data;
      if (data.code == 200) {
        ElMessage.success("执行成功！")
        formRef.value.resetFields();
        emits("initList")
        handleClose();
      } else {
        ElMessage.error(data.msg);
      }
    } else {
      console.log("fail")
    }
  })
}
</script>
<style ></style>
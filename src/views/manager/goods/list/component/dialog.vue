<template>
  <el-dialog :modelValue="dialogVisible" :title="dialogTitle" center width="50%" @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
      <el-form-item label="商品编号" prop="goodsSn">
        <el-input disabled v-model="form.goodsSn" />
      </el-form-item>

      <el-form-item label="商品名称" prop="goodName">
        <el-input v-model="form.goodName" />
      </el-form-item>

      <el-form-item label="商品封面" prop="imgUrl">
        <el-upload :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/GoodsCoverUpload')" 
            :show-file-list="false" :on-success="(res) => handleUploadSuccess(res, 'imgUrl')":before-upload="beforeAvatarUpload">
                <el-image v-if="form.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + form.imgUrl" fit="cover" >
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
        </el-upload>
      </el-form-item>

      <el-form-item label="关键词" prop="keywords">
        <el-input v-model="form.keywords" />
      </el-form-item>

      <el-form-item label="商品描述" prop="goodsDesc">
        <editor v-if="dialogVisible" v-model="form.goodsDesc" :modelUrl="modelUrl" />
      </el-form-item>

      <el-form-item label="排序" prop="sort">
        <el-input-number :min="0" style="width: 120px" controls-position="right" v-model="form.sort" />
      </el-form-item>

      <el-form-item label="图片列表" prop="listPicUrl">
        <el-upload :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/GoodsCoverUpload')" 
                :show-file-list="true" :on-success="(res) => handleMultiUploadSuccess(res)" :on-remove="handleRemove" :before-upload="beforeAvatarUpload" list-type="picture-card">
                    <el-tag effect="dark">上传图片</el-tag>
        </el-upload>
      </el-form-item>

      <el-divider content-position="left">库存信息</el-divider>

      <el-form-item label="商品库存" prop="goodsNumber">
        <el-input-number :min="0" style="width: 120px" controls-position="right" disabled v-model="form.goodsNumber" />
      </el-form-item>

      <el-form-item label="销量" prop="sales">
        <el-input-number :min="0" style="width: 120px" controls-position="right" disabled v-model="form.sales" />
      </el-form-item>

      <el-divider content-position="left">其他信息</el-divider>

      <el-form-item label="上架状态" prop="isOnSale">
        <el-radio-group disabled v-model="form.isOnSale">
          <el-radio :value="'0'" border>上架</el-radio>
          <el-radio :value="'1'" border>下架</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker disabled v-model="form.createTime" type="datetime" placeholder="选择日期" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" />
      </el-form-item>

      <el-form-item label="店铺名称" prop="shopName">
        <el-input disabled v-model="form.shopName" />
      </el-form-item>

      <el-form-item label="创建者名称" prop="createUserName">
        <el-input disabled v-model="form.createUserName" />
      </el-form-item>

      <el-form-item label="审核状态" prop="auditStatus">
        <el-select disabled v-model="form.auditStatus" placeholder="请选择审核状态" style="width: 240px">
          <el-option label="待审核" :value="'0'"/>
          <el-option label="通过" :value="'1'"/>
          <el-option label="不通过" :value="'2'"/>
        </el-select>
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

const form = ref({
  id: '-1',
  goodName: "",
  goodsSn: "",
  imgUrl: "",
  goodsNumber: "",
  isOnSale: "",
  keywords: "",
  listPicUrl: "",
  goodsDesc: "",
  auditStatus: "",
  sort: "",
  sales: "",
  createTime: "",
  shopName: "",
  createUserName: "",
  carouselList: []
})

const headers = ref({
  token: store.getters.GET_TOKEN
})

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
 * @param {String} field - 需要更新的 form 中的字段名 (例如 'idCardFront', 'imgUrl')
 */
const handleUploadSuccess = (res, field) => {
  if (res.code == 200) {
    // 假设后端返回结构为 { code: 200, data: { src: 'xxx.jpg' } } 
    // 请根据实际后端返回调整取值逻辑，如果是直接返回字符串则用 res.data
    const imgPath = res.data.src || res.data; 
    
    // 动态更新 form 中对应的字段
    form.value[field] = imgPath;
    
    ElMessage.success("图片上传成功");
  } else {
    ElMessage.error(res.msg || "上传失败");
  }
}

/**
 * 通用图片上传成功回调 (listPicUrl 存储集合)
 * @param {Object} res - 上传接口返回的结果
 */
const handleMultiUploadSuccess = (res) => {
  if (res.code == 200) {
    const imgPath = res.data.src || res.data;
    if (form.value.listPicUrl) {
      form.value.listPicUrl += ',' + imgPath;
    } else {
      form.value.listPicUrl = imgPath;
    }
    ElMessage.success("图片上传成功");
  } else {
    ElMessage.error(res.msg || "上传失败");
  }
}


const handleRemove = (file, fileList) => {
  // 提取所有有效的图片路径
  const urls = fileList.map(f => {
    // 情况A：刚上传成功的，数据在 f.response 中
    if (f.response && f.response.code === 200) {
       return f.response.data.src || f.response.data;
    }
    // 情况B：已经存在于列表中的（比如回显的），通常在 f.url 中
    if (f.url) {
       // 如果 f.url 是完整路径，去掉前缀存入库（根据你后端需求调整）
       return f.url.replace(getServerUrl(), '');
    }
    return '';
  }).filter(u => u); // 过滤空字符串

  form.value.listPicUrl = urls.join(',');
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

const modelUrl = ref('/common/upload/img')

const rules = ref({
  reviewStatus: [{ required: true, message: '请选择审核状态' }],
  reviewReason: [{ required: true, message: "请输入审核原因" }]
})
const formRef = ref(null)
const initFormData = async (id) => {
  const res = await requestUtil.get("mall/goods/get/info/" + id);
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
          goodName: "",
          goodsSn: "",
          imgUrl: "",
          goodsNumber: "",
          isOnSale: "",
          keywords: "",
          listPicUrl: "",
          goodsDesc: "",
          auditStatus: "",
          sort: "",
          sales: "",
          createTime: "",
          shopName: "",
          createUserName: "",
          carouselList: []
        }
      }
    }
    
  }
)
const emits = defineEmits(['update:modelValue', 'initList'])
const handleClose = () => {
  emits('update:modelValue', false)
}
const handleConfirm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      let result = await requestUtil.post("mall/goods/update/0", form.value);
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
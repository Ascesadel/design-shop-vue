<template>
  <el-dialog :modelValue="dialogVisible" :title="dialogTitle" fullscreen center @close="handleClose">
    <div>
      <div>
        <el-row class="log-dialog-row">
          <el-col :span="12">
            <el-form ref="formRef" :model="goodsForm" label-width="120px">
              <el-form-item>
                <h4>当前商品信息</h4>
              </el-form-item>
              <el-form-item label="商品编号" prop="goodsSn">
                <el-input disabled v-model="goodsForm.goodsSn" />
              </el-form-item>
              <el-form-item label="商品名称" prop="goodName">
                <el-input disabled v-model="goodsForm.goodName" />
              </el-form-item>

              <el-form-item label="封面图片" prop="imgUrl">
                <el-image disabled v-if="goodsForm.imgUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + goodsForm.imgUrl" 
                fit="cover" :preview-src-list="[getServerUrl() + goodsForm.imgUrl]" preview-teleported>
                  <template #error>
                    <div class="image-slot">
                      <img src="@/assets/logo.png" width="50" height="50" />
                    </div>
                  </template>
                </el-image>
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-form-item>

              <el-form-item label="商品库存" prop="goodsNumber">
                <el-input disabled v-model="goodsForm.goodsNumber" />
              </el-form-item>

              <el-form-item label="上架状态" prop="isOnSale">
                <el-switch disabled v-model="goodsForm.isOnSale" style="margin-left: 24px" inline-prompt :active-value="'1'" :inactive-value="'0'" active-text="上架" inactive-text="下架"/>
              </el-form-item>

              <el-form-item label="关键词" prop="keywords">
                <el-input disabled v-model="goodsForm.keywords" />
              </el-form-item>

              <el-form-item label="图片列表" prop="listPicUrl">
                <el-upload disabled :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/GoodsCoverUpload')" 
                  :show-file-list="true" :on-success="(res) => handleGoodsMultiUploadSuccess(res)" :on-remove="handleRemove" :before-upload="beforeAvatarUpload" list-type="picture-card">
                    <el-tag effect="dark">上传图片</el-tag>
                </el-upload>
              </el-form-item>

              <el-form-item label="商品描述" prop="goodsDesc">
                <div v-html="goodsForm.goodsDesc" />
              </el-form-item>

              <el-form-item label="排序" prop="sort">
                <el-input disabled v-model="goodsForm.sort" />
              </el-form-item>

              <el-form-item label="销量" prop="sales">
                <el-input disabled v-model="goodsForm.sales" />
              </el-form-item>

              <el-form-item prop="isDelete" label="删除状态" >
                <el-select disabled v-model="goodsForm.isDelete" placeholder="请选择删除状态" style="width: 180px">
                  <el-option label="正常" :value="'0'"/>
                  <el-option label="回收站" :value="'1'"/>
                </el-select>
              </el-form-item>
              
              <el-form-item label="创建时间" prop="createTime">
                <el-date-picker disabled v-model="goodsForm.createTime" type="datetime" placeholder="选择日期" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" />
              </el-form-item>
            </el-form>
            
          </el-col>
          <el-col :span="12">
            <el-form ref="formRef" :model="form" label-width="120px">
              <el-form-item>
                <h4>日志记录信息</h4>
              </el-form-item>
              <el-form-item label="商品编号" prop="goodsSn">
                <el-input disabled v-model="form.goodsSn" />
              </el-form-item>
              <el-form-item label="商品名称" prop="goodName">
                <el-input disabled v-model="form.goodName" />
              </el-form-item>
              <el-form-item label="分类名称" prop="categoryName">
                <el-input disabled v-model="form.categoryName" />
              </el-form-item>
              <el-form-item label="店铺名称" prop="shopName">
                <el-input disabled v-model="form.shopName" />
              </el-form-item>

              <el-form-item label="封面图片" prop="imgUrl">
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

              <el-form-item label="商品库存" prop="goodsNumber">
                <el-input disabled v-model="form.goodsNumber" />
              </el-form-item>

              <el-form-item label="上架状态" prop="isOnSale">
                <el-switch  v-if="form.isOnSale" disabled v-model="form.isOnSale" style="margin-left: 24px" inline-prompt :active-value="'1'" :inactive-value="'0'" active-text="上架" inactive-text="下架"/>
              </el-form-item>

              <el-form-item label="关键词" prop="keywords">
                <el-input disabled v-model="form.keywords" />
              </el-form-item>

              <el-form-item label="图片列表" prop="listPicUrl">
                <el-upload disabled :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/GoodsCoverUpload')" 
                :show-file-list="true" :on-success="(res) => handleMultiUploadSuccess(res)" :on-remove="handleRemove" :before-upload="beforeAvatarUpload"list-type="picture-card">
                    <el-tag effect="dark">上传图片</el-tag>
                </el-upload>
              </el-form-item>

              <el-form-item label="商品描述" prop="goodsDesc">
                <div v-html="form.goodsDesc" />
              </el-form-item>

              <el-form-item label="排序" prop="sort">
                <el-input disabled v-model="form.sort" />
              </el-form-item>

              <el-form-item label="销量" prop="sales">
                <el-input disabled v-model="form.sales" />
              </el-form-item>
              
            </el-form>
          </el-col>
        </el-row>
      </div>
      <el-divider />
      <div class="description-box">
        <el-descriptions title="日志描述信息" direction="vertical":column="2" border>
          <el-descriptions-item label="操作用户账号">{{ form.actionUserCode }}</el-descriptions-item>
          <el-descriptions-item label="操作用户ip">{{ form.actionIp }}</el-descriptions-item>
          <el-descriptions-item label="操作时间">{{ form.createTime }}</el-descriptions-item>
          <el-descriptions-item label="操作审核描述">{{ form.applyResultDesc }}</el-descriptions-item>
          <el-descriptions-item label="操作类型">
            <el-tag v-if="form.actionKind == '0'" effect="plain" type="primary">新增商品</el-tag>
            <el-tag v-if="form.actionKind == '1'" effect="plain" type="info">修改商品</el-tag>
            <el-tag v-if="form.actionKind == '2'" effect="plain" type="danger">删除商品</el-tag>
          </el-descriptions-item>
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

const form = ref({
  id: '-1',
  goodName: '',
  categoryName: "",
  goodsSn: "",
  shopName: "",
  imgUrl: "",
  goodsNumber: "",
  isOnSale: "",
  keywords: "",
  listPicUrl:"",
  goodsDesc:"",
  auditStatus: "",
  sort: "",
  sales: "",
  actionKind: "",
  applyResultDesc: "",
  actionUserCode: "",
  actionIp: "",
  createTime: "",
  memo: ""
})

const goodsForm = ref({
  id: '-1',
  goodName: '',
  categoryName: "",
  goodsSn: "",
  shopName: "",
  imgUrl: "",
  goodsNumber: "",
  isOnSale: "",
  isDelete: "",
  keywords: "",
  listPicUrl:"",
  goodsDesc:"",
  auditStatus: "",
  sort: "",
  sales: "",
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


/**
 * 通用图片上传成功回调 (listPicUrl 存储集合)
 * @param {Object} res - 上传接口返回的结果
 */
const handleGoodsMultiUploadSuccess = (res) => {
  if (res.code == 200) {
    const imgPath = res.data.src || res.data;
    if (goodsForm.value.listPicUrl) {
      goodsForm.value.listPicUrl += ',' + imgPath;
    } else {
      goodsForm.value.listPicUrl = imgPath;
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

const formRef = ref(null)
const initFormData = async (id) => {
  const res = await requestUtil.get("mall/goods/log/detail/" + id);
  let data = res.data;
  if (data.code == 200) {
    form.value = res.data.data.vo;
    goodsForm.value = res.data.data.goods;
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
          goodName: '',
          categoryName: "",
          goodsSn: "",
          shopName: "",
          imgUrl: "",
          goodsNumber: "",
          isOnSale: "",
          keywords: "",
          listPicUrl:"",
          goodsDesc:"",
          auditStatus: "",
          sort: "",
          sales: "",
          actionKind: "",
          applyResultDesc: "",
          actionUserCode: "",
          actionIp: "",
          createTime: "",
          memo: ""
        },
        goodsForm.value = {
            id: '-1',
            goodName: '',
            categoryName: "",
            goodsSn: "",
            shopName: "",
            imgUrl: "",
            goodsNumber: "",
            isOnSale: "",
            isDelete: "",
            keywords: "",
            listPicUrl:"",
            goodsDesc:"",
            auditStatus: "",
            sort: "",
            sales: "",
          }
      }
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
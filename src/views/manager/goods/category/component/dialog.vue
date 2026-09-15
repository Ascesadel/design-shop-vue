<template>
  <el-dialog :modelValue="dialogVisible" :title="dialogTitle" width="50%" center @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="160px">
      <el-form-item label="分类编号" prop="categorySn">
        <el-input disabled v-model="form.categorySn" />
      </el-form-item>
      <el-form-item label="分类名称" prop="categoryName">
        <el-input v-model="form.categoryName" />
      </el-form-item>

      <el-form-item label="父类Id" prop="parentId">
        <el-select v-model="form.parentId" clearable placeholder="请选择父级" style="width: 240px">
          <el-option :label="'父类'" :value="'0'" />
          <el-option v-for="item in categoryList" :key="item.id" :label="item.categoryName" :value="item.id" />
        </el-select>
      </el-form-item>

      <el-form-item label="排序" prop="sort">
        <el-input-number v-model="form.sort" :min="1" />
      </el-form-item>

      <el-form-item label="是否显示" prop="isShow">
        <el-radio-group v-model="form.isShow">
          <el-radio :value="'0'" border>不显示</el-radio>
          <el-radio :value="'1'" border>显示</el-radio>
        </el-radio-group>
      </el-form-item>

      <div v-if="form.parentId == '0'">
        <el-form-item label="父级分类顶部大图" prop="imgUrl">
          <el-upload :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/GoodsCategoryParentUpload')" 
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

        <el-form-item label="展示大图" prop="imgShow">
          <el-radio-group v-model="form.imgShow">
            <el-radio :value="'0'" border>不显示</el-radio>
            <el-radio :value="'1'" border>显示</el-radio>
          </el-radio-group>
        </el-form-item>
      </div>
      <div v-else>
        <el-form-item label="图标" prop="iconUrl">
          <el-upload :headers="headers" class="avatar-uploader" :action="getUploadAction('common/upload/img/GoodsCategoryIconUpload')" 
                :show-file-list="false" :on-success="(res) => handleUploadSuccess(res, 'iconUrl')":before-upload="beforeAvatarUpload">
                  <el-image v-if="form.iconUrl"style="width: 100px; height: 100px;" :src="getServerUrl() + form.iconUrl" fit="cover" >
                    <template #error>
                      <div class="image-slot">
                        <img src="@/assets/logo.png" width="50" height="50" />
                      </div>
                    </template>
                  </el-image>
                  <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
          </el-upload>
        </el-form-item>
      </div>
      <el-form-item label="简介" prop="frontName">
        <el-input v-model="form.frontName" />
      </el-form-item>             
    </el-form>    
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="handleConfirm">确认</el-button>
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

const headers = ref({
  token: store.getters.GET_TOKEN
})

const imageUrl = ref("")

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
    // 如果后端返回的是相对路径，可能需要拼接 getServerUrl()，这里先存原始值或完整URL
    // 建议：如果后端只返回文件名，这里存文件名；如果返回完整URL，存URL。
    // 为了回显方便，通常存后端返回的相对路径，前端展示时再拼接，或者存完整URL。
    // 这里假设我们存相对路径，展示时再拼接（参考下面的 template 修改）
    form.value[field] = imgPath;
    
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


const categoryList = ref([])

const initSelectList = async () => {
  const res = await requestUtil.get("mall/category/get/parent/option/list");
  let data = res.data;
  if (data.code == 200) {
    categoryList.value = data.data.list;
  } else {
    ElMessage.error(data.msg);
  }
}

const form = ref({
  id: '-1',
  categoryName: "",
  categorySn: "",
  parentId: "",
  sort: "",
  isShow: "",
  imgUrl: "",
  imgShow: "",
  iconUrl: "",
  frontName: ""
})

const rules = ref({
  categoryName: [{ required: true, message: '请输入分类名称' }],
  parentId: [{ required: true, message: "请选择父类" }]
})

const formRef = ref(null)
const initFormData = async (id) => {
  const res = await requestUtil.get("mall/category/" + id);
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
          categoryName: "",
          categorySn: "",
          parentId: "",
          sort: "",
          isShow: "",
          imgUrl: "",
          imgShow: "",
          iconUrl: "",
          frontName: ""
        }
      }
      initSelectList();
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
      let result;
      if (form.value.id == -1) {
        result = await requestUtil.post("mall/category/save", form.value);
      }else{
        result = await requestUtil.post("mall/category/update", form.value);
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
<style >

.description-box{
  box-sizing: border-box;
  padding: 20px;
}
</style>
<template>
  <div class="shop-register-container">
    <!-- <div class="shop-register-container-box">
      <div class="shop-register-msg">
        <div class="msg-header">
          <div class="msg-header-select-box">
            <div class="msg-header-select-item" :class="getItemClass(0)" @click="changeRegisterFlag" @mouseenter="hoverIndex = 0" @mouseleave="hoverIndex = -1">企业</div>
            <div class="msg-header-select-item" :class="getItemClass(1)" @click="changeRegisterFlag" @mouseenter="hoverIndex = 1" @mouseleave="hoverIndex = -1">个人</div>
          </div>
        </div>
        <div class="msg-context">
          <div class="browser">
            <div class="tabs-head">
              <div class="tabs">
                <div class="tab-open">
                  <div class="rounded-l"><div class="mask-round"></div></div>
                  <span>Uiverse</span>
                  <div class="close-tab">✕</div>
                  <div class="rounded-r"><div class="mask-round"></div></div>
                </div>
              </div>

              <div class="window-opt">
                <button>-</button>
                <button>□</button>
                <button class="window-close">✕</button>
              </div>
            </div>

            <div class="head-browser">
              <button>←</button>
              <button disabled="">→</button>

              <input
                type="text"
                name=""
                id=""
                placeholder="Search Google or type URL"
                value="uiverse.io"
              />

              <button>⋮</button>

              <button class="star">✰</button>
            </div>
          </div>
        </div>
        <div class="msg-footer">
          
        </div>
      </div>
      <div class="shop-register-form">
        <el-form v-if="registerFlag" ref="loginRef" :model="shopForm" :rules="shopRegisterRules" label-width="120px" class="shop-register-page">
          <el-form-item prop="shopName"  label="店铺名称">
            <el-input v-model="shopForm.shopName" type="text" size="large" auto-complete="on" placeholder="店铺名称">
              <template #prefix>
                <Icon :iconHref="'#icon-zhuce'" />
              </template>
            </el-input>
          </el-form-item>
          <el-form-item prop="imgUrl" label="店铺图片">
            <el-upload :headers="headers" class="avatar-uploader" 
            :action="getUploadAction('common/upload/img/ShopImageUpload')" 
            :show-file-list="false" 
            :on-success="(res) => handleUploadSuccess(res, 'imgUrl')" 
            :before-upload="beforeAvatarUpload">
              <img v-if="shopForm.imgUrl" :src="getServerUrl() + shopForm.imgUrl" class="avatar" />
              <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
            </el-upload>
          </el-form-item>
          <el-form-item prop="telephone" label="联系方式">
            <el-input v-model="shopForm.telephone" type="text" size="large" auto-complete="on" placeholder="联系方式">
              <template #prefix>
                <Icon :iconHref="'#icon-zhuce'" />
              </template>
            </el-input>
          </el-form-item>
          <el-form-item prop="idCard" label="身份证号">
            <el-input v-model="shopForm.idCard" type="text" size="large" auto-complete="on" placeholder="身份证号">
              <template #prefix>
                <Icon :iconHref="'#icon-zhuce'" />
              </template>
            </el-input>
          </el-form-item>
          <el-form-item prop="idCardFront" label="身份证正面">
            <el-upload :headers="headers" class="avatar-uploader" 
            :action="getUploadAction('common/upload/img/IdCardFrontUpload')" 
            :show-file-list="false" 
            :on-success="(res) => handleUploadSuccess(res, 'idCardFront')" 
            :before-upload="beforeAvatarUpload">
              <img v-if="shopForm.idCardFront" :src="getServerUrl() + shopForm.idCardFront" class="avatar" />
              <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
            </el-upload>
          </el-form-item>
          <el-form-item prop="idCardReverse" label="身份证反面">
            <el-upload :headers="headers" class="avatar-uploader" 
            :action="getUploadAction('common/upload/img/IdCardReverseUpload')" 
            :show-file-list="false" 
            :on-success="(res) => handleUploadSuccess(res, 'idCardReverse')" 
            :before-upload="beforeAvatarUpload">
              <img v-if="shopForm.idCardReverse" :src="getServerUrl() + shopForm.idCardReverse" class="avatar" />
              <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
            </el-upload>
          </el-form-item>


          <el-form-item class="loginBtn">
            <el-button type="primary" @click="handleLogin" :loading="shopLoading">注册</el-button>
            <el-button plain @click="resetForm" style="margin-left: 60px;">重置</el-button>
          </el-form-item>
        </el-form>
        <el-form v-else ref="loginRef" :model="shopForm" :rules="shopRegisterRules" label-width="120px" class="shop-register-page">
          <el-form-item prop="shopName" label="店铺名称">
            <el-input v-model="shopForm.shopName" type="text" size="large" auto-complete="on" placeholder="店铺名称">
              <template #prefix>
                <Icon :iconHref="'#icon-zhuce'" />
              </template>
            </el-input>
          </el-form-item>
          <el-form-item prop="imgUrl" label="店铺图片">
            <el-upload :headers="headers" class="avatar-uploader" 
            :action="getUploadAction('common/upload/img/ShopImageUpload')" 
            :show-file-list="false" 
            :on-success="(res) => handleUploadSuccess(res, 'imgUrl')" 
            :before-upload="beforeAvatarUpload">
              <img v-if="shopForm.imgUrl" :src="getServerUrl() + shopForm.imgUrl" class="avatar" />
              <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
            </el-upload>
          </el-form-item>
          <el-form-item prop="telephone" label="联系方式">
            <el-input v-model="shopForm.telephone" type="text" size="large" auto-complete="on" placeholder="联系方式">
              <template #prefix>
                <Icon :iconHref="'#icon-zhuce'" />
              </template>
            </el-input>
          </el-form-item>
          <el-form-item prop="companyName" label="公司名称">
            <el-input v-model="shopForm.companyName" type="text" size="large" auto-complete="on" placeholder="公司名称">
              <template #prefix>
                <Icon :iconHref="'#icon-zhuce'" />
              </template>
            </el-input>
          </el-form-item>
          <el-form-item prop="companyLicense" label="公司证书">
            <el-upload :headers="headers" class="avatar-uploader" 
            :action="getUploadAction('common/upload/img/CompanyLicenseUpload')" 
            :show-file-list="false" 
            :on-success="(res) => handleUploadSuccess(res, 'companyLicense')" 
            :before-upload="beforeAvatarUpload">
              <img v-if="shopForm.companyLicense" :src="getServerUrl() + shopForm.companyLicense" class="avatar" />
              <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
            </el-upload>
          </el-form-item>


          <el-form-item class="loginBtn">
            <el-button type="primary" @click="handleLogin" :loading="shopLoading">注册</el-button>
            <el-button plain @click="resetForm" style="margin-left: 60px;">重置</el-button>
          </el-form-item>
        </el-form>
        
      </div>
    </div> -->


    <div class="shop-register-container-box">
      <div class="browser">
        <div class="browser-tabs-head">
          <div :class="getTabsClass(0)">
            <div class="rounded-l"><div class="mask-round"></div></div>
            <div class="tab-open" @click="changeRegisterFlag" @mouseenter="hoverIndex = 0" @mouseleave="hoverIndex = -1">
              <span>企业</span>
            </div>
            <div class="rounded-r"><div class="mask-round"></div></div>
          </div>
          <div :class="getTabsClass(1)">
            <div class="rounded-l"><div class="mask-round"></div></div>
            <div class="tab-open" @click="changeRegisterFlag" @mouseenter="hoverIndex = 1" @mouseleave="hoverIndex = -1">
              <span>个人</span>
            </div>
            <div class="rounded-r"><div class="mask-round"></div></div>
          </div>

          <!-- <div class="window-opt">
            <button>-</button>
            <button>□</button>
            <button class="window-close">✕</button>
          </div> -->
        </div>

        <div class="browser-input-box">
          <button>←</button>
          <button disabled="">→</button>

          <input
            type="text"
            name=""
            id=""
            placeholder="填写注册内容"
            readonly
            :value="'店铺注册 当前状态:' +  getStatusText(shopForm.applyStatus) +', 审核信息:' + shopForm.reviewReason "
          />
        </div>
        <div class="browser-form">
          <el-form v-if="registerFlag" ref="loginRef" :model="shopForm" :rules="shopRegisterRules" label-width="120px" class="shop-register-page">
            <el-form-item prop="shopName"  label="店铺名称">
              <el-input v-model="shopForm.shopName" style="max-width:240px" type="text" placeholder="店铺名称">
              </el-input>
            </el-form-item>
            <el-form-item prop="imgUrl" label="店铺图片">
              <el-upload :headers="headers" class="avatar-uploader" 
              :action="getUploadAction('common/upload/img/ShopImageUpload')" 
              :show-file-list="false" 
              :on-success="(res) => handleUploadSuccess(res, 'imgUrl')" 
              :before-upload="beforeAvatarUpload">
                <img v-if="shopForm.imgUrl" :src="getServerUrl() + shopForm.imgUrl" class="avatar" />
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-upload>
            </el-form-item>
            <el-form-item prop="telephone" label="联系方式">
              <el-input v-model="shopForm.telephone" style="max-width:240px" type="text" placeholder="联系方式">
              </el-input>
            </el-form-item>
            <el-form-item prop="applyer" label="申请人">
              <el-input v-model="shopForm.applyer" style="max-width:240px" type="text" placeholder="请填写申请人" />
            </el-form-item>
            <el-form-item prop="idCard" label="身份证号">
              <el-input v-model="shopForm.idCard" style="max-width:240px" type="text" placeholder="身份证号">
              </el-input>
            </el-form-item>
            <el-form-item prop="idCardFront" label="身份证正面">
              <el-upload :headers="headers" class="avatar-uploader" 
              :action="getUploadAction('common/upload/img/IdCardFrontUpload')" 
              :show-file-list="false" 
              :on-success="(res) => handleUploadSuccess(res, 'idCardFront')" 
              :before-upload="beforeAvatarUpload">
                <img v-if="shopForm.idCardFront" :src="getServerUrl() + shopForm.idCardFront" class="avatar" />
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-upload>
            </el-form-item>
            <el-form-item prop="idCardReverse" label="身份证反面">
              <el-upload :headers="headers" class="avatar-uploader" 
              :action="getUploadAction('common/upload/img/IdCardReverseUpload')" 
              :show-file-list="false" 
              :on-success="(res) => handleUploadSuccess(res, 'idCardReverse')" 
              :before-upload="beforeAvatarUpload">
                <img v-if="shopForm.idCardReverse" :src="getServerUrl() + shopForm.idCardReverse" class="avatar" />
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-upload>
            </el-form-item>


            <el-form-item class="loginBtn">
              <el-button type="primary" @click="handleLogin" :loading="shopLoading">注册</el-button>
              <el-button plain @click="resetForm" style="margin-left: 60px;">重置</el-button>
            </el-form-item>
          </el-form>
          <el-form v-else ref="loginRef" :model="shopForm" :rules="shopRegisterRules" label-width="120px" class="shop-register-page">
            <el-form-item prop="shopName" label="店铺名称">
              <el-input v-model="shopForm.shopName" style="max-width:240px" type="text" placeholder="店铺名称">
              </el-input>
            </el-form-item>
            <el-form-item prop="imgUrl" label="店铺图片">
              <el-upload :headers="headers" class="avatar-uploader" 
              :action="getUploadAction('common/upload/img/ShopImageUpload')" 
              :show-file-list="false" 
              :on-success="(res) => handleUploadSuccess(res, 'imgUrl')" 
              :before-upload="beforeAvatarUpload">
                <img v-if="shopForm.imgUrl" :src="getServerUrl() + shopForm.imgUrl" class="avatar" />
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-upload>
            </el-form-item>
            <el-form-item prop="telephone" label="联系方式">
              <el-input v-model="shopForm.telephone" style="max-width:240px" type="text" placeholder="联系方式">
              </el-input>
            </el-form-item>
            <el-form-item prop="applyer" label="申请人">
              <el-input v-model="shopForm.applyer" style="max-width:240px" type="text" placeholder="请填写申请人" />
            </el-form-item>
            <el-form-item prop="companyName" label="公司名称">
              <el-input v-model="shopForm.companyName" style="max-width:240px" type="text" placeholder="公司名称">
              </el-input>
            </el-form-item>
            <el-form-item prop="companyLicense" label="公司证书">
              <el-upload :headers="headers" class="avatar-uploader" 
              :action="getUploadAction('common/upload/img/CompanyLicenseUpload')" 
              :show-file-list="false" 
              :on-success="(res) => handleUploadSuccess(res, 'companyLicense')" 
              :before-upload="beforeAvatarUpload">
                <img v-if="shopForm.companyLicense" :src="getServerUrl() + shopForm.companyLicense" class="avatar" />
                <el-tag v-else type="info" effect="dark">暂无图片</el-tag>
              </el-upload>
            </el-form-item>

            <el-form-item class="loginBtn">
              <el-button type="primary" @click="handleLogin" :disabled="shopForm.applyStatus == '1'" :loading="shopLoading">注册</el-button>
              <el-button plain @click="resetForm" style="margin-left: 60px;">重置</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>




  </div>
</template>
  
<script setup>
import requestUtil, { getServerUrl } from '@/util/request'
import store from '@/store'
import { onMounted, ref, provide } from 'vue'
import { ElMessage } from 'element-plus'
import qs from "qs"
import { useRouter } from 'vue-router'
import Icon from '@/components/Icon.vue'

const loginRef = ref(null)

const shopLoading = ref(false);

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
 * 通用图片上传成功
 * @param {Object} res - 上传接口返回的结果
 */
const handleFileSuccess = (res) => {
  if (res.code == 200) {
    let data = res.data;
    form.value.file = data.title;
    ElMessage.success("文件上传成功，请进行保存更新");
  } else {
    ElMessage.error(res.msg);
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

// 表单提交数据
const shopForm = ref({
  reviewId:"",
  id:"",
  shopName: "",
  imgUrl:"",
  details: "",
  telephone:"",
  applyer:"",
  idCard:"",
  idCardFront:"",
  idCardReverse:"",
  companyName:"",
  companyLicense:"",
  applyStatus:"",
  reviewReason:""
})

const getStatusText = (status) => {
  if (status === null || status === undefined || status === '') return ''
  const map = {
    '0': '待审核',
    '1': '已通过',
    '2': '驳回'
  }
  return map[String(status)] || ''
}

// 默认开关，默认个人状态
const registerFlag = ref(false);

function changeRegisterFlag(){
  registerFlag.value = !registerFlag.value;
}

// 新增：记录悬停状态
const hoverIndex = ref(-1); 
// 新增：计算类名的辅助函数，使模板更整洁
const getItemClass = (index) => {
  // 如果当前项被悬停
  if (hoverIndex.value === index) {
    return 'msg-header-select-active-item';
  }
  // 如果另一项被悬停，则当前项变为非激活
  if (hoverIndex.value !== -1 && hoverIndex.value !== index) {
    return 'msg-header-select-not-active-item';
  }
  // 无悬停时，根据 registerFlag 决定
  // index 0 是企业 (对应 !registerFlag), index 1 是个人 (对应 registerFlag)
  const isActive = index === 0 ? !registerFlag.value : registerFlag.value;
  return isActive ? 'msg-header-select-active-item' : 'msg-header-select-not-active-item';
};


// 新增：计算类名的辅助函数，使模板更整洁
const getTabsClass = (index) => {
  // 如果当前项被悬停
  if (hoverIndex.value === index) {
    return 'tabs-active';
  }
  // 如果另一项被悬停，则当前项变为非激活
  if (hoverIndex.value !== -1 && hoverIndex.value !== index) {
    return 'tabs';
  }
  // 无悬停时，根据 registerFlag 决定
  // index 0 是企业 (对应 !registerFlag), index 1 是个人 (对应 registerFlag)
  const isActive = index === 0 ? !registerFlag.value : registerFlag.value;
  return isActive ? 'tabs-active' : 'tabs';
};

// 设置表单验证
const shopRegisterRules = ref({
  username: [{ required: true, message: "请输入您的账号" }],
  password: [{ required: true, trigger: "blur", message: "请输入您的密码" }],
});

// 提交表单
const handleLogin = () => {
  loginRef.value.validate(async (vaild) => {
    if (vaild) {
      shopLoading.value = true;
      let result = await requestUtil.post("/mall/shop/register",shopForm.value);
      let data = result.data;
      if (data.code == 200) {
        shopLoading.value = false;
        shopForm.value = data.data.mallShop;
      } else {
        ElMessage.error(data.msg);
        shopLoading.value = false;
      }
    }
  })
}


const initShop = async () => {
  const res = await requestUtil.get("mall/shops/review/show");
  let data = res.data;
  if (data.code == 200) {
    shopForm.value = data.data.showVo;
  } else {
    console.log("not fount shop review")
  }
}

onMounted(() => {
  initShop();
});

const resetForm = () => {
  ElMessage.success("表单重置成功!");
  loginRef.value.resetFields();
}
</script>
    
  <style>
.shop-register-container {
  width: 100%;
  height: 100%;
  /* min-height: 100vh; */
  display: flex;
  align-items: center;
  justify-content: center;
  background: url("@/assets/system/background.jpg") no-repeat;
  background-size: 100% 100%;
}

.shop-register-container-box{
  width: 60%;
  min-height: 80%;
  display: flex;
  justify-content: center;
  margin: 10rem 0px;
  background-color: rgb(49, 120, 182);
}

.shop-register-msg{
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 10px;
  background-color: aliceblue;
}

.msg-header{
  width: 100%;
  flex: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgb(115, 150, 180);
}

.msg-header-select-box{
  display: flex;
  width: 80%;
}

.msg-header-select-item{
  text-align: center;
  flex: 1;
  background-color: #fff;
  transition: all 0.8s ease-in-out;
}

.msg-header-select-item:hover{
  background-color:rgb(112, 115, 118);
}

.msg-header-select-active-item{
  background-color:rgb(112, 115, 118);
}

.msg-header-select-not-active-item{
  background-color:#fff;
}

.msg-context{
  width: 100%;
  flex: 7;
  background-color: rgb(86, 221, 152);
}

.msg-footer{
  width: 100%;
  flex: 1;
  background-color: rgb(221, 160, 102);
}

.shop-register-form {
  width: 100%;
  height: 100%;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
}

.shop-register-title {
  color: #fff;
  text-align: center;
}

.shop-register-page {
  -webkit-border-radius: 5px;
  border-radius: 5px;
  width: 100%;
  padding: 1em;
  background-color: rgba(255, 255, 255);
  -webkit-backdrop-filter: blur(10px) brightness(60%);
  backdrop-filter: blur(10px) brightness(60%);
  border: rgba(45, 58, 75, 0.7);
  box-sizing: border-box;
}

.el-input--large .el-input__wrapper {
  max-width: 240px;
}

.shop-register-footer {
  margin: 0 auto;
  width: 1180px;
  height: 2.5em;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875em;
  line-height: 0.875em;
  text-align: center;
}



/** 浏览器样式 */
.browser {
    width: 100%;
    height: auto;
    min-height: 250px;
    background: lightgrey;
    border-radius: 7px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    position: relative;
    box-shadow: 5px 5px 10px rgba(31, 31, 31, 0.245);
  }

  /* browser-tabs-head */
  .browser-tabs-head {
    background-color: #353535;
    height: 100%;
    display: flex;
    align-items: center;
    flex: 1;
    padding-left: 20px;
    padding-top: 10px;
  }

  .tabs{
    height: 100%;
    display: flex;
    transition: all 0.3s ease;
  }

  .tabs-active{
    height: 100%;
    display: flex;
    transition: all 0.3s ease;
  }

  .tabs-active .browser-input-box{
    flex: 1;
    width: 100%;
    height: 100%;
    background-color: #515151;
    padding: 7px;
    display: flex;
    border-radius: 7px 7px 0 0;
    gap: 5px;
  }

  .browser-form{
    flex: 5;
  }

  /* tabs-head */
  .tabs-head {
    background-color: #353535;
    height: 40px;
    display: flex;
    justify-content: space-between;
    align-items: end;
    padding-left: 20px;
  }

  .tabs-active .rounded-l {
    background-color: #515151;
    width: 20px;
    height: 100%;
    top: 0;
    right: 0;
    /* transform: translate(100%); */
    overflow: hidden;
  }
  .tabs-active .rounded-l .mask-round {
    width: 100%;
    height: 100%;
    transition: 0.5s;
    background-color: #353535;
    /* border-radius: 0 0 0 7px; */
    border-radius: 0 0 7px 0;
  }

  .tabs-active .rounded-r {
    background-color: #515151;
    width: 20px;
    height: 100%;
    top: 0;
    left: 0;
    /* transform: translate(-100%); */
    overflow: hidden;
  }

  .tabs-active .rounded-r .mask-round {
    width: 100%;
    height: 100%;
    transition: 0.5s;
    background-color: #353535;
    /* border-radius: 0 0 7px 0; */
    border-radius: 0 0 0 7px;
  }

  .tabs .rounded-l .mask-round {
    width: 100%;
    height: 100%;
    transition: 0.5s;
    background-color: #353535;
  }

  .tabs .rounded-r .mask-round {
    width: 100%;
    height: 100%;
    transition: 0.5s;
    background-color: #353535;
  }



  .tabs-active .tab-open{
    display: flex;
    background-color: #515151;
    border-radius: 7px 7px 0 0;
  }

  .tabs .tab-open{
    display: flex;
    border-radius: 7px 7px 0 0;
  }

  .tab-open span {
    color: #fff;
    font-size: 12px;
    padding: 10px;
    transition: 0.5s;
  }

  .tabs-active:hover .rounded-l .mask-round{
    border-radius: 0 0 12px 0;
  }

  .tabs-active:hover .rounded-r .mask-round{
    border-radius: 0 0 0 12px;
  }

  .tabs-active:hover .tab-open span{
    font-size: 16px;
  }

  .browser-input-box{
    width: 100%;
    height: 45px;
    background-color: #515151;
    padding: 10px;
    display: flex;
    align-items: center;
    border-radius: 7px 7px 0 0;
    box-sizing: border-box;
    gap: 5px;
  }

  .browser-input-box input {
    background-color: #3b3b3b;
    border: 2px solid transparent;
    height: 100%;
    max-width: 70%;
    border-radius: 20px;
    outline: none;
    color: #fff;
    padding: 0 15px;
    flex: 1;
    transition: 0.2s ease-in-out;
  }

  .browser-input-box input:hover {
    background-color: #5d5d5d;
  }

  .browser-input-box input:focus {
    border-color: rgb(173, 214, 255);
    background-color: #3b3b3b;
    transition: none;
  }

  .browser-input-box input::placeholder {
    color: #fff;
  }

  .browser-input-box button {
    width: 27px;
    height: 25px;
    border: none;
    background-color: transparent;
    color: #fff;
    border-radius: 50%;
    transition: 0.2s ease-in-out;
  }

  .browser-input-box button:disabled {
    opacity: 0.4;
  }

  .browser-input-box button:hover {
    background-color: #5d5d5d;
  }

  .browser-input-box button:disabled:hover {
    background-color: transparent;
  }









  .tabs-head .tab-open {
    width: 100px;
    height: 34px;
    border-radius: 7px 7px 0 0;
    background-color: #515151;
    display: flex;
    gap: 5px;
    align-items: start;
    justify-content: space-between;
    padding: 4px 8px;
    position: relative;
  }

  .tabs-head .tab-open .close-tab {
    color: #fff;
    font-size: 9px;
    padding: 1px 4px 1px 4px;
    border-radius: 50%;
    cursor: default;
  }
  .tabs-head .tab-open .close-tab:hover {
    background-color: #5d5d5d;
  }

  .tabs-head .tab-open .rounded-l {
    position: absolute;
    background-color: #515151;
    width: 20px;
    height: 100%;
    top: 0;
    right: 0;
    transform: translate(100%);
    overflow: hidden;
  }
  .tabs-head .tab-open .rounded-l .mask-round {
    width: 100%;
    height: 100%;
    background-color: #353535;
    border-radius: 0 0 0 7px;
  }

  .tabs-head .tab-open .rounded-r {
    position: absolute;
    background-color: #515151;
    width: 20px;
    height: 24px;
    top: 0;
    left: 0;
    transform: translate(-100%);
    overflow: hidden;
  }

  .tabs-head .tab-open .rounded-r .mask-round {
    width: 100%;
    height: 100%;
    background-color: #353535;
    border-radius: 0 0 7px 0;
  }

  .tabs-head .tab-open span {
    color: #fff;
    font-size: 10px;
  }

  .tabs-head .window-opt {
    display: flex;
  }

  .tabs-head .window-opt button {
    height: 30px;
    width: 30px;
    border: none;
    background-color: transparent;
    transition: 0.1s ease-out;
    color: #fff;
    margin-bottom: 10px;
  }

  .tabs-head .window-opt button:hover {
    background-color: #515151c8;
  }

  .tabs-head .window-opt .window-close:hover {
    background-color: rgb(255, 52, 52);
  }

  /* head-browser */
  .head-browser {
    position: absolute;
    top: 30px;
    width: 100%;
    height: 40px;
    background-color: #515151;
    padding: 7px;
    display: flex;
    border-radius: 7px 7px 0 0;
    gap: 5px;
  }

  .head-browser input {
    background-color: #3b3b3b;
    border: 2px solid transparent;
    height: 100%;
    border-radius: 20px;
    outline: none;
    color: #fff;
    padding: 0 15px;
    flex: 1;
    transition: 0.2s ease-in-out;
  }

  .head-browser input:hover {
    background-color: #5d5d5d;
  }

  .head-browser input:focus {
    border-color: rgb(173, 214, 255);
    background-color: #3b3b3b;
    transition: none;
  }

  .head-browser input::placeholder {
    color: #fff;
  }

  .head-browser button {
    width: 27px;
    height: 25px;
    border: none;
    background-color: transparent;
    color: #fff;
    border-radius: 50%;
    transition: 0.2s ease-in-out;
  }

  .head-browser button:disabled {
    opacity: 0.4;
  }

  .head-browser button:hover {
    background-color: #5d5d5d;
  }

  .head-browser button:disabled:hover {
    background-color: transparent;
  }

  .head-browser .star {
    color: #fff;
    position: absolute;
    right: 45px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 15px;
    opacity: 0.7;
    height: 18px;
    width: 19px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-bottom: 3px;
  }
</style>
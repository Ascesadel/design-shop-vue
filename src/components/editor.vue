<template>
  <div style="border: 1px solid #ccc">
    <Toolbar style="border-bottom: 1px solid #ccc" :editor="editorRef" :defaultConfig="toolbarConfig" :mode="mode" />
    <Editor style="height: 300px; overflow-y: auto;" v-model="valueHtml" :defaultConfig="editorConfig" :mode="mode" @onCreated="handleCreated" />
  </div>
</template>
<script setup>
import '@wangeditor/editor/dist/css/style.css'
import { onBeforeUnmount, ref, shallowRef, onMounted, defineEmits, defineProps, watch } from 'vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import requestUtil, { getServerUrl } from "@/util/request";
import { ElMessage } from 'element-plus';
import store from "@/store";


const props = defineProps(
  {
    modelValue: {
      type: String,
      default: '',
      required: true
    },
    modelUrl: {
      type: String,
      default: '',
      required: true
    },
  }
)

const emit = defineEmits(['update:modelValue'])
// 回显bug 参考 https://blog.csdn.net/qq_43750656/article/details/127121286

// 避免为null出现问题
const valueHtml = ref(props.modelValue || '')

const valueUrl = ref(props.modelUrl)

watch(() => props.modelValue, (newValue) => {
  // 防止循环更新：只有当新值与当前值不同时才更新
  if (newValue !== valueHtml.value) {
    valueHtml.value = newValue || ''
  }
})

watch(valueHtml, (newValue) => {
  emit('update:modelValue', newValue)
})

// 编辑器实例，必须用 shallowRef
const editorRef = shallowRef()
// 工具栏 (去除了几个不需要的菜单)
const toolbarConfig = {
  excludeKeys: [
    'emotion',
    'todo',
    'blockquote',
    'insertImage',
    'insertVideo'
  ]
}
// const editorConfig = { placeholder: '请输入内容...' }

let token = ref(store.getters.GET_TOKEN);

const editorConfig = { MENU_CONF: {} }
editorConfig.MENU_CONF['uploadImage'] = {
  // server: 'http://localhost:8526/contest/category/demo/upload/img', // 上传图片地址

  // timeout: 5 * 1000, // 5s

  // fieldName: 'customFile',
  // meta: { token: 'xxx' },
  // metaWithUrl: true, // 参数拼接到 url 上
  // headers: { Accept: 'application/json' },

  // maxFileSize: 10 * 1024 * 1024, // 10M

  // base64LimitSize: 5 * 1024, // 5kb 以下插入 base64

  // onBeforeUpload(files) {
  //   console.log('onBeforeUpload', files)

  //   return files // 返回哪些文件可以上传
  //   // return false 会阻止上传
  // },
  // onProgress(progress) {
  //   console.log('onProgress', progress)
  // },
  // onSuccess(file, res) {
  //   console.log('onSuccess', file, res)
  // },
  // onFailed(file, res) {
  //   alert(res.message)
  //   console.log('onFailed', file, res)
  // },
  // onError(file, err, res) {
  //   alert(err.message)
  //   console.error('onError', file, err, res)
  // },

  // // 用户自定义插入图片
  // customInsert(res, insertFn) {
  //   console.log('customInsert', res)
  //   const imgInfo = res.data[0] || {}
  //   const { url, alt, href } = imgInfo
  //   if (!url) throw new Error(`Image url is empty`)

  //   // 自己插入图片
  //   console.log('自己插入图片', url)
  //   insertFn(url, alt, href)
  // },

  // 用户自定义上传图片
  async customUpload(file, insertFn) {
    console.log('customUpload', file)

    const fileName = file.name.toLowerCase()
    const allowedExtensions = ['.jpg','.png']

    const ext = fileName.substring(fileName.lastIndexOf('.'))
    if (!allowedExtensions.includes(ext)) {
      ElMessage.error('仅支持jpg和png格式图片')
      return
    }

    const formData = new FormData();
    formData.append('file', file); // 指定文件名称
    formData.append('token', token.value); // 添加其他参数

    const res = requestUtil.fileUpload(valueUrl.value + "/EditorImgUpload", formData)
    res.then(data => {
      if (data.data.code == 200) {
        let scr = getServerUrl() + data.data.data.src
        console.log(scr)
        insertFn(scr)
      } else {
        ElMessage.error(data.data.msg)
      }
    })
  },

  // // 自定义选择图片（如图床）
  // customBrowseAndUpload(insertFn) {
  //   alert('自定义选择图片，如弹出图床')

  //   // 插入一张图片，模拟异步
  //   setTimeout(() => {
  //     const src = 'https://www.baidu.com/img/flexible/logo/pc/result@2.png'
  //     insertFn(src, '百度 logo', src) // 插入图片
  //   }, 500)
  // },
}

editorConfig.MENU_CONF['uploadVideo'] = {
  // 自定义上传
  async customUpload(file, insertFn) {
    console.log('customUpload', file)

    const formData = new FormData();
    formData.append('file', file); // 指定文件名称
    formData.append('token', 'xxx'); // 添加其他参数

    const res = requestUtil.fileUpload(valueUrl.value + "/upload/video", formData)
    res.then(data => {
      if (data.data.code == 200) {
        let scr = getServerUrl() + data.data.data.src
        console.log(scr)
        insertFn(scr)
      } else {
        ElMessage.error(data.data.msg)
      }
    })
  }
}

const mode = 'default' // 或 'simple'

// 组件销毁时，也及时销毁编辑器
onBeforeUnmount(() => {
  const editor = editorRef.value
  if (editor == null) return
  editor.destroy()
})

const handleCreated = (editor) => {
  editorRef.value = editor // 记录 editor 实例，重要！
}
</script>
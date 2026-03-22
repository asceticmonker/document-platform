<template>
  <div class="document-edit">
    <el-card>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入文档标题" />
        </el-form-item>

        <el-form-item label="类型">
          <el-radio-group v-model="form.type">
            <el-radio label="rich-text">富文本</el-radio>
            <el-radio label="markdown">Markdown</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="分类">
          <el-select v-model="form.category" placeholder="选择分类" style="width: 100%">
            <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
          </el-select>
        </el-form-item>

        <el-form-item label="标签">
          <el-input v-model="form.tags" placeholder="请输入标签（用逗号分隔）" />
        </el-form-item>

        <el-form-item label="Content">
          <div class="editor-container">
            <!-- Rich Text Editor -->
            <div v-show="form.type === 'rich-text'" class="rich-editor">
              <div class="editor-toolbar">
                <el-button-group>
                  <el-button size="small" @click="editor.chain().focus().toggleBold().run()" :type="editor?.isActive('bold') ? 'primary' : ''">
                    <el-icon><EditPen /></el-icon> B
                  </el-button>
                  <el-button size="small" @click="editor.chain().focus().toggleItalic().run()" :type="editor?.isActive('italic') ? 'primary' : ''">
                    <em>I</em>
                  </el-button>
                  <el-button size="small" @click="editor.chain().focus().toggleHeading({ level: 1 }).run()" :type="editor?.isActive('heading', { level: 1 }) ? 'primary' : ''">
                    H1
                  </el-button>
                  <el-button size="small" @click="editor.chain().focus().toggleHeading({ level: 2 }).run()" :type="editor?.isActive('heading', { level: 2 }) ? 'primary' : ''">
                    H2
                  </el-button>
                  <el-button size="small" @click="editor.chain().focus().toggleBulletList().run()" :type="editor?.isActive('bulletList') ? 'primary' : ''">
                    <el-icon><List /></el-icon>
                  </el-button>
                  <el-button size="small" @click="editor.chain().focus().toggleOrderedList().run()" :type="editor?.isActive('orderedList') ? 'primary' : ''">
                    1.
                  </el-button>
                  <el-button size="small" @click="editor.chain().focus().toggleCodeBlock().run()" :type="editor?.isActive('codeBlock') ? 'primary' : ''">
                    <el-icon><Cpu /></el-icon>
                  </el-button>
                  <el-button size="small" @click="addImage" title="插入图片">
                    <el-icon><Picture /></el-icon>
                  </el-button>
                </el-button-group>
              </div>
              <editor-content
                :editor="editor"
                class="editor-content"
                @paste="handlePaste"
                @drop="handleDrop"
              />
            </div>

            <!-- Markdown Editor -->
            <div v-show="form.type === 'markdown'" class="markdown-editor">
              <el-tabs v-model="activeTab">
                <el-tab-pane label="编辑" name="edit">
                  <el-input
                    v-model="form.content"
                    type="textarea"
                    :rows="20"
                    placeholder="在此编写 Markdown 内容..."
                    @input="updateMarkdownPreview"
                  />
                </el-tab-pane>
                <el-tab-pane label="预览" name="preview">
                  <div class="markdown-preview" v-html="markdownPreview"></div>
                </el-tab-pane>
              </el-tabs>
            </div>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import { documentsApi } from '../api'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.params.id)
const loading = ref(false)
// 亚马逊运营笔记分类（不含"全部笔记"）
const categories = ref([
  '从0开始学习亚马逊',
  '亚马逊基础入门',
  'Listing优化技巧',
  '关键词研究',
  '站外推广',
  '亚马逊广告打法',
  '选品研究',
  '竞争对手分析',
  '运营工具分享',
  '其他'
])

const activeTab = ref('edit')

const md = new MarkdownIt({
  highlight: (str, lang) => {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(str, { language: lang }).value
    }
    return ''
  }
})

const formRef = ref(null)
const form = reactive({
  title: '',
  content: '',
  type: 'rich-text',
  category: '',
  tags: ''
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }]
}

const editor = useEditor({
  extensions: [
    StarterKit,
    Image.configure({
      inline: true,
      allowBase64: true
    })
  ],
  content: '',
  onUpdate: ({ editor }) => {
    form.content = editor.getHTML()
  }
})

// 处理粘贴图片
const handlePaste = async (e) => {
  const items = e.clipboardData?.items
  if (!items) return

  for (const item of items) {
    if (item.type.indexOf('image') !== -1) {
      e.preventDefault()
      const file = item.getAsFile()
      if (!file) continue

      // 将图片转换为 base64
      const reader = new FileReader()
      reader.onload = (event) => {
        const base64 = event.target?.result
        if (base64 && editor.value) {
          editor.value.chain().focus().setImage({ src: base64 }).run()
        }
      }
      reader.readAsDataURL(file)
      break
    }
  }
}

// 处理拖拽图片
const handleDrop = async (e) => {
  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return

  for (const file of files) {
    if (file.type.indexOf('image') !== -1) {
      e.preventDefault()
      const reader = new FileReader()
      reader.onload = (event) => {
        const base64 = event.target?.result
        if (base64 && editor.value) {
          editor.value.chain().focus().setImage({ src: base64 }).run()
        }
      }
      reader.readAsDataURL(file)
      break
    }
  }
}

// 添加图片
const addImage = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const base64 = event.target?.result
      if (base64 && editor.value) {
        editor.value.chain().focus().setImage({ src: base64 }).run()
      }
    }
    reader.readAsDataURL(file)
  }
  input.click()
}

const markdownPreview = ref('')

const updateMarkdownPreview = () => {
  markdownPreview.value = md.render(form.content)
}

const fetchDocument = async () => {
  if (!isEdit.value) return

  try {
    const response = await documentsApi.getOne(route.params.id)
    const doc = response.data

    form.title = doc.title
    form.content = doc.content
    form.type = doc.type
    form.category = doc.category
    form.tags = doc.tags

    if (editor.value && doc.type === 'rich-text') {
      editor.value.commands.setContent(doc.content)
    }

    if (doc.type === 'markdown') {
      updateMarkdownPreview()
    }
  } catch (error) {
    ElMessage.error('获取文档失败')
    router.push('/documents')
  }
}

// 笔记分类从 Layout 的 sidebar 获取，这里使用静态定义
const noteCategories = [
  '从0开始学习亚马逊',
  '亚马逊基础入门',
  'Listing优化技巧',
  '关键词研究',
  '站外推广',
  '亚马逊广告打法',
  '选品研究',
  '竞争对手分析',
  '运营工具分享',
  '其他'
]

const fetchCategories = async () => {
  // 使用静态分类，不从 API 获取
  categories.value = noteCategories
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    if (isEdit.value) {
      await documentsApi.update(route.params.id, form)
      ElMessage.success('文档已更新')
    } else {
      await documentsApi.create(form)
      ElMessage.success('文档已创建')
    }
    router.push('/documents')
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.back()
}

watch(() => form.type, (newType) => {
  if (editor.value && newType === 'rich-text' && form.content) {
    editor.value.commands.setContent(form.content)
  }
})

onMounted(() => {
  fetchDocument()
  fetchCategories()
})

onBeforeUnmount(() => {
  editor.value?.destroy()
})
</script>

<style scoped>
.editor-container {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  min-height: 400px;
}

.rich-editor {
  padding: 12px;
}

.editor-toolbar {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.editor-content {
  min-height: 350px;
}

.editor-content :deep(.ProseMirror) {
  min-height: 350px;
  outline: none;
}

.editor-content :deep(.ProseMirror p) {
  margin: 0.5em 0;
}

.markdown-editor {
  padding: 12px;
}

.markdown-editor :deep(.el-textarea__inner) {
  resize: both;
  min-width: 100%;
  min-height: 400px;
}

.markdown-preview {
  min-height: 400px;
  padding: 12px;
  border: 1px solid #e4e7ed;
  background: #fafafa;
}

.markdown-preview :deep(h1) {
  font-size: 2em;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 0.3em;
}

.markdown-preview :deep(h2) {
  font-size: 1.5em;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 0.3em;
}

.markdown-preview :deep(pre) {
  background: #f6f8fa;
  padding: 16px;
  border-radius: 6px;
  overflow-x: auto;
}

.markdown-preview :deep(code) {
  background: #f6f8fa;
  padding: 2px 6px;
  border-radius: 3px;
}
</style>

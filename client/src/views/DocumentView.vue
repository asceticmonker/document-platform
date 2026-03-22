<template>
  <div class="document-view" v-loading="loading">
    <el-card v-if="document">
      <template #header>
        <div class="card-header">
          <div>
            <h1>{{ document.title }}</h1>
            <div class="meta-info">
              <el-tag :type="document.type === 'markdown' ? 'success' : 'primary'" size="small">
                {{ document.type === 'markdown' ? 'Markdown' : '富文本' }}
              </el-tag>
              <el-tag v-if="document.category" size="small">{{ document.category }}</el-tag>
              <span>作者: {{ document.author_name }}</span>
              <span>更新时间: {{ formatDate(document.updated_at) }}</span>
            </div>
          </div>
          <div class="actions">
            <el-button type="primary" @click="$router.push(`/documents/${document.id}/edit`)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" @click="handleDelete">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="document.tags" class="tags">
        <el-tag v-for="tag in parseTags(document.tags)" :key="tag" size="small">
          {{ tag }}
        </el-tag>
      </div>

      <div class="content">
        <!-- Rich Text Content -->
        <div v-if="document.type === 'rich-text'" v-html="document.content" class="rich-content"></div>

        <!-- Markdown Content -->
        <div v-else class="markdown-content" v-html="renderedMarkdown"></div>
      </div>
    </el-card>

    <el-empty v-else description="文档未找到" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import { documentsApi } from '../api'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const document = ref(null)

const md = new MarkdownIt({
  highlight: (str, lang) => {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(str, { language: lang }).value
    }
    return ''
  }
})

const renderedMarkdown = computed(() => {
  if (!document.value?.content) return ''
  return md.render(document.value.content)
})

const fetchDocument = async () => {
  loading.value = true
  try {
    const response = await documentsApi.getOne(route.params.id)
    document.value = response.data
  } catch (error) {
    ElMessage.error('获取文档失败')
    router.push('/documents')
  } finally {
    loading.value = false
  }
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除这个文档吗？', '警告', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await documentsApi.delete(document.value.id)
    ElMessage.success('文档已删除')
    router.push('/documents')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除文档失败')
    }
  }
}

const formatDate = (date) => {
  return new Date(date).toLocaleString()
}

const parseTags = (tags) => {
  if (!tags) return []
  return tags.split(',').map(t => t.trim()).filter(t => t)
}

onMounted(fetchDocument)
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.card-header h1 {
  margin: 0 0 12px 0;
  font-size: 24px;
}

.meta-info {
  display: flex;
  gap: 12px;
  align-items: center;
  color: #909399;
  font-size: 14px;
}

.actions {
  display: flex;
  gap: 8px;
}

.tags {
  margin-bottom: 16px;
  display: flex;
  gap: 8px;
}

.content {
  padding: 20px 0;
}

.rich-content {
  line-height: 1.8;
}

.rich-content :deep(h1) {
  font-size: 2em;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 0.3em;
}

.rich-content :deep(h2) {
  font-size: 1.5em;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 0.3em;
}

.rich-content :deep(pre) {
  background: #f6f8fa;
  padding: 16px;
  border-radius: 6px;
  overflow-x: auto;
}

.rich-content :deep(code) {
  background: #f6f8fa;
  padding: 2px 6px;
  border-radius: 3px;
}

.rich-content :deep(img) {
  max-width: 100%;
}

.rich-content :deep(table) {
  border-collapse: collapse;
  width: 100%;
}

.rich-content :deep(th),
.rich-content :deep(td) {
  border: 1px solid #e4e7ed;
  padding: 8px 12px;
}

.rich-content :deep(th) {
  background: #fafafa;
}

.markdown-content {
  line-height: 1.8;
}

.markdown-content :deep(h1) {
  font-size: 2em;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 0.3em;
}

.markdown-content :deep(h2) {
  font-size: 1.5em;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 0.3em;
}

.markdown-content :deep(pre) {
  background: #f6f8fa;
  padding: 16px;
  border-radius: 6px;
  overflow-x: auto;
}

.markdown-content :deep(code) {
  background: #f6f8fa;
  padding: 2px 6px;
  border-radius: 3px;
}

.markdown-content :deep(img) {
  max-width: 100%;
}
</style>

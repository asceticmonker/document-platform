<template>
  <div class="notes-page">
    <!-- 工具栏 -->
    <div class="toolbar">
      <el-breadcrumb :separator-icon="ArrowRight">
        <el-breadcrumb-item v-if="isMyNotes" :to="{ path: '/my-notes' }">我的笔记</el-breadcrumb-item>
        <el-breadcrumb-item v-else :to="{ path: '/notes' }">笔记库</el-breadcrumb-item>
        <el-breadcrumb-item>{{ isMyNotes ? '我的笔记' : '笔记列表' }}</el-breadcrumb-item>
      </el-breadcrumb>

      <div class="actions">
        <el-button type="primary" round @click="$router.push('/notes/create')">
          <el-icon><Plus /></el-icon>
          新建笔记
        </el-button>
      </div>
    </div>

    <div class="notes-container">
      <!-- 中间笔记列表 -->
      <div class="notes-list">
        <div
          v-for="note in notes"
          :key="note.id"
          class="note-item"
          :class="{ active: selectedNote?.id === note.id }"
          @click="handleSelectNote(note)"
        >
          <div class="note-title">{{ note.title }}</div>
          <div class="note-meta">
            <span class="note-category">{{ note.category }}</span>
          </div>
          <div class="note-info">
            <span class="note-author">{{ note.author_name }}</span>
            <span class="note-time">{{ formatDate(note.created_at) }}</span>
          </div>
        </div>
        <el-empty v-if="notes.length === 0 && !loading" :description="isMyNotes ? '您还没有创建任何笔记' : '暂无笔记'" :image-size="60" />
      </div>

      <!-- 右侧笔记预览 -->
      <div class="notes-preview">
        <template v-if="selectedNote">
          <div class="preview-header">
            <h2 class="preview-title">{{ selectedNote.title }}</h2>
            <div class="preview-actions">
              <el-button
                v-if="isOwner(selectedNote) && isMyNotes"
                type="danger"
                size="small"
                @click="handleDelete(selectedNote)"
              >
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
              <el-button
                v-if="isOwner(selectedNote) && isMyNotes"
                type="primary"
                size="small"
                @click="handleEdit(selectedNote)"
              >
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
            </div>
          </div>
          <div class="preview-meta">
            <span class="preview-category">
              <el-tag size="small">{{ selectedNote.category }}</el-tag>
            </span>
            <span class="preview-time">最后更新：{{ formatDate(selectedNote.updated_at) }}</span>
          </div>
          <div class="preview-content" v-html="previewContent"></div>
        </template>
        <el-empty v-else description="选择一个笔记查看详情" :image-size="80" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import MarkdownIt from 'markdown-it'
import { documentsApi } from '../api'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// 亚马逊运营笔记分类
const notes = ref([])
const loading = ref(false)
const activeCategory = ref('全部笔记')
const selectedNote = ref(null)

// 获取笔记列表
const fetchNotes = async () => {
  loading.value = true
  try {
    const params = {}
    if (activeCategory.value && activeCategory.value !== '全部笔记') {
      params.category = activeCategory.value
    }
    const response = await documentsApi.getAll(params)

    // 如果是"我的笔记"页面，只显示当前用户的笔记
    if (isMyNotes.value) {
      const currentUserId = authStore.user?.id
      notes.value = response.data.filter(note => note.author_id === currentUserId)
    } else {
      notes.value = response.data
    }
  } catch (error) {
    ElMessage.error('获取笔记列表失败')
  } finally {
    loading.value = false
  }
}

// 预览内容
const previewContent = computed(() => {
  if (!selectedNote.value) return ''

  if (selectedNote.value.type === 'markdown') {
    // Markdown 预览
    const md = new MarkdownIt()
    return md.render(selectedNote.value.content || '')
  } else {
    // 富文本直接显示
    return selectedNote.value.content || ''
  }
})

// 选择笔记
const handleSelectNote = (note) => {
  selectedNote.value = note
}

// 判断是否是创建者
const isOwner = (note) => {
  return note.author_id === authStore.user?.id || authStore.user?.role === 'admin'
}

// 判断是否是"我的笔记"页面
const isMyNotes = computed(() => {
  return route.path === '/my-notes'
})

// 编辑笔记
const handleEdit = (note) => {
  router.push(`/notes/${note.id}/edit`)
}

// 删除笔记
const handleDelete = async (note) => {
  try {
    await ElMessageBox.confirm('确定要删除这个笔记吗？', '警告', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await documentsApi.delete(note.id)
    ElMessage.success('笔记已删除')
    selectedNote.value = null
    fetchNotes()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除笔记失败')
    }
  }
}

// 分类点击
// 格式化日期
const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('zh-CN')
}

onMounted(() => {
  // 从路由参数获取分类
  if (route.query.category) {
    activeCategory.value = route.query.category
  }
  fetchNotes()

  // 监听分类统计更新
  window.addEventListener('noteCategoryStats', (event) => {
    const categories = event.detail
    // 触发分类更新
    activeCategory.value = activeCategory.value
  })
})

// 监听路由变化
watch(() => route.query.category, (newCategory) => {
  if (newCategory) {
    activeCategory.value = newCategory
    fetchNotes()
  }
})

// 监听路由变化（切换笔记库/我的笔记）
watch(() => route.path, () => {
  fetchNotes()
})
</script>

<style scoped>
.notes-page {
  height: calc(100vh - 180px);
  display: flex;
  flex-direction: column;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.actions {
  display: flex;
  gap: 8px;
}

/* 三栏布局 */
.notes-container {
  display: flex;
  flex: 1;
  gap: 16px;
  min-height: 0;
}

/* 中间笔记列表 */
.notes-list {
  width: 350px;
  background: white;
  border-radius: 10px;
  overflow-y: auto;
  flex-shrink: 0;
}

.note-item {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: all 0.2s;
}

.note-item:hover {
  background: #fafafa;
}

.note-item.active {
  background: #e6f0ff;
  border-left: 3px solid #0066ff;
}

.note-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.note-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  margin-bottom: 4px;
}

.note-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #999;
}

.note-author {
  color: #666;
}

.note-category {
  background: #e6f0ff;
  color: #0066ff;
  padding: 2px 8px;
  border-radius: 10px;
}

.note-time {
  color: #999;
}

/* 右侧预览 */
.notes-preview {
  flex: 1;
  background: white;
  border-radius: 10px;
  padding: 24px;
  overflow-y: auto;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.preview-actions {
  display: flex;
  gap: 8px;
}

.preview-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0;
  flex: 1;
}

.preview-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.preview-time {
  font-size: 12px;
  color: #999;
}

.preview-content {
  font-size: 14px;
  line-height: 1.8;
  color: #333;
}

.preview-content :deep(h1) {
  font-size: 24px;
  font-weight: 600;
  margin: 20px 0 12px;
}

.preview-content :deep(h2) {
  font-size: 20px;
  font-weight: 600;
  margin: 18px 0 10px;
}

.preview-content :deep(h3) {
  font-size: 16px;
  font-weight: 600;
  margin: 14px 0 8px;
}

.preview-content :deep(p) {
  margin: 10px 0;
}

.preview-content :deep(ul),
.preview-content :deep(ol) {
  padding-left: 24px;
  margin: 10px 0;
}

.preview-content :deep(li) {
  margin: 4px 0;
}

.preview-content :deep(code) {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 13px;
}

.preview-content :deep(pre) {
  background: #f5f5f5;
  padding: 16px;
  border-radius: 8px;
  overflow-x: auto;
}

.preview-content :deep(img) {
  max-width: 100%;
  border-radius: 8px;
}
</style>

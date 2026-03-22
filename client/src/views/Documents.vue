<template>
  <div class="documents-page">
    <div class="toolbar">
      <div class="filters">
        <el-select v-model="filterType" placeholder="文档类型" clearable style="width: 150px">
          <el-option label="富文本" value="rich-text" />
          <el-option label="Markdown" value="markdown" />
        </el-select>

        <el-select v-model="filterCategory" placeholder="分类" clearable style="width: 150px">
          <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
        </el-select>
      </div>

      <el-button type="primary" round @click="$router.push('/documents/create')">
        <el-icon><Plus /></el-icon>
        新建文档
      </el-button>
    </div>

    <div class="table-card">
      <el-table :data="documents" style="width: 100%" v-loading="loading">
        <el-table-column prop="title" label="标题" min-width="200">
          <template #default="{ row }">
            <div class="doc-title" @click="$router.push(`/documents/${row.id}`)">
              <el-icon><Document /></el-icon>
              <span>{{ row.title }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="row.type === 'markdown' ? 'success' : 'primary'" size="small" round>
              {{ row.type === 'markdown' ? 'Markdown' : '富文本' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="category" label="分类" width="150">
          <template #default="{ row }">
            <span v-if="row.category" class="category-tag">{{ row.category }}</span>
            <span v-else class="no-category">-</span>
          </template>
        </el-table-column>

        <el-table-column prop="author_name" label="作者" width="120" />

        <el-table-column prop="updated_at" label="更新时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.updated_at) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button size="small" circle @click="$router.push(`/documents/${row.id}`)">
              <el-icon><View /></el-icon>
            </el-button>
            <el-button size="small" circle @click="$router.push(`/documents/${row.id}/edit`)">
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button size="small" circle type="danger" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { documentsApi } from '../api'

const documents = ref([])
const categories = ref([])
const loading = ref(false)

const filterType = ref('')
const filterCategory = ref('')

const fetchDocuments = async () => {
  loading.value = true
  try {
    const params = {}
    if (filterType.value) params.type = filterType.value
    if (filterCategory.value) params.category = filterCategory.value

    const response = await documentsApi.getAll(params)
    documents.value = response.data
  } catch (error) {
    ElMessage.error('获取文档列表失败')
  } finally {
    loading.value = false
  }
}

const fetchCategories = async () => {
  try {
    const response = await documentsApi.getCategories()
    categories.value = response.data
  } catch (error) {
    console.error('Failed to fetch categories:', error)
  }
}

const handleDelete = async (doc) => {
  try {
    await ElMessageBox.confirm('确定要删除这个文档吗？', '警告', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await documentsApi.delete(doc.id)
    ElMessage.success('文档已删除')
    fetchDocuments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除文档失败')
    }
  }
}

const formatDate = (date) => {
  return new Date(date).toLocaleString()
}

watch([filterType, filterCategory], fetchDocuments)

onMounted(() => {
  fetchDocuments()
  fetchCategories()
})
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.filters {
  display: flex;
  gap: 12px;
}

.table-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #f0f0f0;
  overflow: hidden;
}

.doc-title {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #333;
}

.doc-title:hover {
  color: #0066ff;
}

.category-tag {
  background: #f0f5ff;
  color: #0066ff;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.no-category {
  color: #ccc;
}
</style>

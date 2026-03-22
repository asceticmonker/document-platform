<template>
  <div class="search-page">
    <div class="search-box">
      <el-input
        v-model="searchQuery"
        placeholder="搜索文档和文件..."
        size="large"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
        <template #append>
          <el-button :loading="loading" @click="handleSearch">搜索</el-button>
        </template>
      </el-input>
    </div>

    <div v-if="searched" class="results">
      <div class="result-summary">
        找到 {{ result.total }} 个结果（文档 {{ result.documents?.length || 0 }} 个，文件 {{ result.files?.length || 0 }} 个）
      </div>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="文档" name="documents">
          <el-table :data="result.documents || []" style="width: 100%">
            <el-table-column prop="title" label="标题" min-width="200">
              <template #default="{ row }">
                <el-link type="primary" @click="$router.push(`/documents/${row.id}`)">
                  {{ row.title }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column prop="type" label="类型" width="120">
              <template #default="{ row }">
                <el-tag :type="row.type === 'markdown' ? 'success' : 'primary'" size="small">
                  {{ row.type === 'markdown' ? 'Markdown' : '富文本' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="author_name" label="作者" width="150" />
            <el-table-column label="匹配" min-width="300">
              <template #default="{ row }">
                <span v-html="highlightMatch(row.title)"></span>
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-if="!result.documents?.length" description="未找到文档" />
        </el-tab-pane>

        <el-tab-pane label="文件" name="files">
          <el-table :data="result.files || []" style="width: 100%">
            <el-table-column prop="originalname" label="文件名" min-width="200">
              <template #default="{ row }">
                <el-link type="primary" @click="handleDownloadFile(row)">
                  {{ row.originalname }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column prop="size" label="大小" width="120">
              <template #default="{ row }">
                {{ formatSize(row.size) }}
              </template>
            </el-table-column>
            <el-table-column prop="uploader_name" label="上传者" width="150" />
            <el-table-column label="匹配" min-width="300">
              <template #default="{ row }">
                <span v-html="highlightMatch(row.originalname)"></span>
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-if="!result.files?.length" description="未找到文件" />
        </el-tab-pane>
      </el-tabs>
    </div>

    <el-empty v-else-if="!searched && !searchQuery" description="输入搜索词以查找文档和文件" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { searchApi, filesApi } from '../api'

const searchQuery = ref('')
const loading = ref(false)
const searched = ref(false)
const activeTab = ref('documents')
const result = ref({})

const handleSearch = async () => {
  if (!searchQuery.value.trim()) {
    ElMessage.warning('请输入搜索词')
    return
  }

  loading.value = true
  try {
    const response = await searchApi.search(searchQuery.value)
    result.value = response.data
    searched.value = true
  } catch (error) {
    ElMessage.error('搜索失败')
  } finally {
    loading.value = false
  }
}

const highlightMatch = (text) => {
  if (!text || !searchQuery.value) return text
  const regex = new RegExp(`(${searchQuery.value})`, 'gi')
  return text.replace(regex, '<mark style="background: #fde68a; padding: 0 2px;">$1</mark>')
}

const formatSize = (bytes) => {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const handleDownloadFile = async (file) => {
  try {
    const response = await filesApi.download(file.id)
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', file.originalname)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    ElMessage.error('文件下载失败')
  }
}
</script>

<style scoped>
.search-box {
  max-width: 800px;
  margin: 0 auto 32px;
}

.results {
  margin-top: 24px;
}

.result-summary {
  margin-bottom: 16px;
  color: #606266;
  font-size: 14px;
}
</style>

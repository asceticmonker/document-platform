<template>
  <div class="files-page">
    <!-- 工具栏 -->
    <div class="toolbar">
      <el-breadcrumb :separator-icon="ArrowRight">
        <el-breadcrumb-item :to="{ path: '/files' }">根目录</el-breadcrumb-item>
        <el-breadcrumb-item v-if="currentFolder !== '/'">{{ currentFolder }}</el-breadcrumb-item>
      </el-breadcrumb>

      <div class="actions">
        <el-button type="primary" round @click="showUploadDialog = true">
          <el-icon><Upload /></el-icon>
          上传文件
        </el-button>
        <el-button round @click="showFolderDialog = true">
          <el-icon><FolderAdd /></el-icon>
          新建文件夹
        </el-button>
      </div>
    </div>

    <!-- 文件卡片列表 -->
    <div class="file-card-grid" v-loading="loading">
      <div
        v-for="file in files"
        :key="file.id"
        class="file-card"
      >
        <!-- 删除按钮 -->
        <div class="card-delete" @click.stop="handleDelete(file)">
          <el-icon><Delete /></el-icon>
        </div>

        <!-- 图标 -->
        <div class="file-icon">
          <img :src="getFileIcon(file)" :alt="file.originalname" />
        </div>

        <!-- 文件名 -->
        <div class="file-name" :title="file.originalname">
          {{ file.originalname }}
        </div>

        <!-- 分类标签 -->
        <div class="file-category" v-if="file.category">
          <span class="category-tag">{{ file.category }}</span>
        </div>

        <!-- 文件大小 -->
        <div class="file-size">
          {{ formatSize(file.size) }}
        </div>

        <!-- 上传时间 -->
        <div class="file-time">
          {{ formatDate(file.created_at) }}
        </div>

        <!-- 下载按钮 -->
        <div class="file-actions">
          <el-button type="primary" size="small" @click="handleDownload(file)">
            <el-icon><Download /></el-icon>
            下载
          </el-button>
        </div>
      </div>

      <!-- 空状态 -->
      <el-empty v-if="!loading && files.length === 0" description="暂无文件" :image-size="100" />
    </div>

    <!-- Upload Dialog -->
    <el-dialog v-model="showUploadDialog" title="上传文件" width="500px">
      <el-form :model="uploadForm" label-width="80px">
        <el-form-item label="选择文件">
          <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :on-change="handleFileChange"
            :file-list="fileList"
            drag
            class="upload-area"
          >
            <el-icon :size="50" color="#409eff"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              拖拽文件到此处或 <em>点击上传</em>
            </div>
          </el-upload>
        </el-form-item>
        <el-form-item label="文件分类">
          <el-select v-model="uploadForm.category" placeholder="请选择分类" style="width: 100%">
            <el-option
              v-for="cat in uploadCategories"
              :key="cat.name"
              :label="cat.name"
              :value="cat.name"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showUploadDialog = false">取消</el-button>
        <el-button type="primary" @click="handleUpload" :loading="uploading">上传</el-button>
      </template>
    </el-dialog>

    <!-- New Folder Dialog -->
    <el-dialog v-model="showFolderDialog" title="新建文件夹" width="400px">
      <el-form @submit.prevent="handleCreateFolder">
        <el-form-item label="文件夹名称">
          <el-input v-model="newFolderName" placeholder="请输入文件夹名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showFolderDialog = false">取消</el-button>
        <el-button type="primary" @click="handleCreateFolder">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { filesApi } from '../api'

const route = useRoute()

// 具体的分类列表（不含"全部"）
const categoryList = [
  { name: '运营资料', count: 0 },
  { name: '图片素材', count: 0 },
  { name: '视频资源', count: 0 },
  { name: '合同模板', count: 0 },
  { name: '培训资料', count: 0 },
  { name: '其他', count: 0 }
]

// 上传时使用的分类（不含"全部"）
const uploadCategories = categoryList.filter(c => c.name !== '全部文件')

const files = ref([])
const loading = ref(false)

const showUploadDialog = ref(false)
const showFolderDialog = ref(false)
const fileList = ref([])
const uploadRef = ref(null)
const uploading = ref(false)
const newFolderName = ref('')
const currentFolder = ref('/')

// 当前选中的分类（从路由参数中获取）
const activeCategory = ref(route.query.category || '')

// 监听路由参数变化
watch(() => route.query.category, (newCategory) => {
  activeCategory.value = newCategory || ''
  fetchFiles()
})

const fetchFiles = async () => {
  loading.value = true
  try {
    const params = { folder: currentFolder.value }
    // 如果选择了具体分类（不是"全部文件"），则按分类筛选
    if (activeCategory.value && activeCategory.value !== '全部文件') {
      params.category = activeCategory.value
    }
    const response = await filesApi.getAll(params)
    files.value = response.data
  } catch (error) {
    ElMessage.error('获取文件列表失败')
  } finally {
    loading.value = false
  }
}

// 获取分类统计数据
const fetchCategoryStats = async () => {
  try {
    const response = await filesApi.getCategoryStats()
    const stats = response.data

    // 更新分类数量
    categoryList.forEach(cat => {
      cat.count = stats[cat.name] || 0
    })

    // 更新 Layout 中的分类数量（通过事件或provide）
    window.dispatchEvent(new CustomEvent('fileCategoryStats', { detail: categoryList }))
  } catch (error) {
    console.error('获取分类统计失败', error)
  }
}

const handleFileChange = (file) => {
  fileList.value = [file]
}

const handleUpload = async () => {
  if (!fileList.value.length) {
    ElMessage.warning('请选择文件')
    return
  }

  if (!uploadForm.value.category) {
    ElMessage.warning('请选择分类')
    return
  }

  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', fileList.value[0].raw)
    formData.append('folder', currentFolder.value)
    formData.append('category', uploadForm.value.category)

    await filesApi.upload(formData)
    ElMessage.success('文件上传成功')
    showUploadDialog.value = false
    fileList.value = []
    uploadForm.value.category = ''
    fetchFiles()
    fetchCategoryStats()
  } catch (error) {
    ElMessage.error('文件上传失败')
  } finally {
    uploading.value = false
  }
}

const handleDownload = async (file) => {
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

const handleDelete = async (file) => {
  try {
    await ElMessageBox.confirm('确定要删除这个文件吗？', '警告', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await filesApi.delete(file.id)
    ElMessage.success('文件已删除')
    fetchFiles()
    fetchCategoryStats()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除文件失败')
    }
  }
}

const handleCreateFolder = async () => {
  if (!newFolderName.value.trim()) {
    ElMessage.warning('请输入文件夹名称')
    return
  }

  try {
    await filesApi.createFolder({ name: newFolderName.value })
    ElMessage.success('文件夹创建成功')
    showFolderDialog.value = false
    newFolderName.value = ''
  } catch (error) {
    ElMessage.error('创建文件夹失败')
  }
}

const formatSize = (bytes) => {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (date) => {
  return new Date(date).toLocaleString()
}

const getFileIcon = (file) => {
  const ext = file.originalname?.split('.').pop()?.toLowerCase() || ''
  const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg']
  const docExts = ['doc', 'docx']
  const pdfExts = ['pdf']
  const txtExts = ['txt', 'md', 'json', 'xml', 'yaml', 'yml']
  const excelExts = ['xls', 'xlsx', 'csv']
  const pptExts = ['ppt', 'pptx']
  const videoExts = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm']
  const audioExts = ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a']
  const zipExts = ['zip', 'rar', '7z', 'tar', 'gz']
  const codeExts = ['js', 'ts', 'vue', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'h', 'go', 'rs']
  const exeExts = ['exe', 'msi', 'dmg', 'app']

  const iconMap = {
    pdf: '/pdf.svg',
    word: '/word.svg',
    excel: '/excel.svg',
    ppt: '/ppt.svg',
    image: '/image.svg',
    video: '/video.svg',
    audio: '/audio.svg',
    zip: '/zip.svg',
    gif: '/gif.svg',
    txt: '/txt.svg',
    exe: '/exe.svg',
    app: '/app.svg',
    folder: '/folder.svg',
    email: '/email.svg',
  }

  if (imageExts.includes(ext)) return iconMap.image || '/image.svg'
  if (docExts.includes(ext)) return iconMap.word || '/word.svg'
  if (pdfExts.includes(ext)) return iconMap.pdf || '/pdf.svg'
  if (txtExts.includes(ext)) return iconMap.txt || '/txt.svg'
  if (excelExts.includes(ext)) return iconMap.excel || '/excel.svg'
  if (pptExts.includes(ext)) return iconMap.ppt || '/ppt.svg'
  if (videoExts.includes(ext)) return iconMap.video || '/video.svg'
  if (audioExts.includes(ext)) return iconMap.audio || '/audio.svg'
  if (zipExts.includes(ext)) return iconMap.zip || '/zip.svg'
  if (codeExts.includes(ext)) return iconMap.txt || '/txt.svg'
  if (exeExts.includes(ext)) return iconMap.exe || '/exe.svg'
  if (ext === 'folder' || file.is_directory) return iconMap.folder || '/folder.svg'
  return iconMap.unknown || '/unknown.svg'
}

// 上传表单
const uploadForm = ref({
  category: ''
})

onMounted(() => {
  fetchFiles()
  fetchCategoryStats()
})
</script>

<style scoped>
.files-page {
  min-height: 100%;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.actions {
  display: flex;
  gap: 8px;
}

/* 文件卡片网格 */
.file-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
  min-height: 200px;
}

/* 文件卡片 */
.file-card {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  position: relative;
  transition: all 0.3s ease;
}

.file-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

/* 删除按钮 */
.card-delete {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: all 0.2s;
  z-index: 10;
  border: 1px solid #dcdfe6;
}

.card-delete:hover {
  background: #ff4d4f;
  color: white;
  border-color: #ff4d4f;
}

.file-card:hover .card-delete {
  opacity: 1;
}

.card-delete .el-icon {
  font-size: 16px;
}

/* 图标 */
.file-icon {
  margin-bottom: 12px;
}

.file-icon img {
  width: 48px;
  height: 48px;
  object-fit: contain;
}

/* 文件名 */
.file-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  width: 100%;
  word-break: break-word;
  word-wrap: break-word;
  white-space: normal;
  text-align: center;
}

/* 分类标签 */
.file-category {
  margin-bottom: 8px;
}

.category-tag {
  display: inline-block;
  padding: 2px 10px;
  background: #e6f0ff;
  color: #0066ff;
  border-radius: 10px;
  font-size: 12px;
}

/* 文件大小 */
.file-size {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

/* 上传时间 */
.file-time {
  font-size: 12px;
  color: #bbb;
  margin-bottom: 12px;
}

/* 下载按钮 */
.file-actions {
  width: 100%;
}

.file-actions .el-button {
  width: 100%;
}

.upload-area {
  text-align: center;
}

/* 手机端适配 */
@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .file-card-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .file-card {
    padding: 14px;
  }

  .file-icon {
    font-size: 36px !important;
  }

  .file-name {
    font-size: 13px;
    max-width: 100%;
  }

  .file-meta {
    font-size: 11px;
  }
}
</style>

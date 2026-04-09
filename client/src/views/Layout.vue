<template>
  <div class="layout-container">
    <!-- 顶部导航栏 -->
    <header class="header">
      <div class="header-left">
        <!-- 手机端菜单按钮 -->
        <button class="menu-toggle" @click="showMobileMenu = true">
          <el-icon><Menu /></el-icon>
        </button>
        <div class="logo">
          <el-icon :size="24" color="#0066ff"><Collection /></el-icon>
          <span class="logo-text">家乐园工具集合</span>
        </div>
        <nav class="nav-menu pc-only">
          <a
            v-for="item in navItems"
            :key="item.path"
            class="nav-link"
            :class="{ active: activeNav === item.path }"
            @click="handleNavClick(item.path)"
          >
            {{ item.name }}
          </a>
        </nav>
      </div>
      <div class="header-right">
        <div class="search-box pc-only">
          <el-icon><Search /></el-icon>
          <input
            type="text"
            placeholder="搜索工具..."
            v-model="searchKeyword"
            @keyup.enter="handleSearch"
          />
        </div>
        <button class="dark-mode-btn" @click="toggleDarkMode">
          <el-icon v-if="isDark"><Sunny /></el-icon>
          <el-icon v-else><Moon /></el-icon>
        </button>
        <div class="user-avatar" @click="showUserCenter = true">
          <el-avatar :size="32" :src="authStore.user?.avatar">
            {{ authStore.user?.username?.charAt(0).toUpperCase() }}
          </el-avatar>
        </div>
      </div>

      <!-- 手机端导航菜单 -->
      <el-drawer v-model="showMobileMenu" direction="ltr" size="280px" :show-close="true" class="mobile-menu-drawer">
        <template #header>
          <div class="mobile-menu-header">
            <el-icon :size="24" color="#0066ff"><Collection /></el-icon>
            <span class="logo-text">家乐园工具集合</span>
          </div>
        </template>
        <div class="mobile-nav-menu">
          <div
            v-for="item in navItems"
            :key="item.path"
            class="mobile-nav-link"
            :class="{ active: activeNav === item.path }"
            @click="handleNavClick(item.path)"
          >
            <span>{{ item.name }}</span>
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>
        <div class="mobile-search-box">
          <el-icon><Search /></el-icon>
          <input
            type="text"
            placeholder="搜索工具..."
            v-model="searchKeyword"
            @keyup.enter="handleSearch"
          />
        </div>
      </el-drawer>

      <!-- 用户中心抽屉 -->
      <el-drawer v-model="showUserCenter" title="用户中心" direction="rtl" size="400px">
        <div class="user-center">
          <div class="user-info-card">
            <div class="avatar-wrapper" @click="showAvatarDialog = true">
              <el-avatar :size="80" class="user-avatar-large" :src="authStore.user?.avatar">
                {{ authStore.user?.username?.charAt(0).toUpperCase() }}
              </el-avatar>
              <div class="avatar-edit-icon">
                <el-icon><Camera /></el-icon>
              </div>
            </div>
            <div class="user-name">{{ authStore.user?.username }}</div>
            <div class="user-role">{{ authStore.user?.role === 'admin' ? '管理员' : '普通用户' }}</div>
          </div>

          <div class="user-menu">
            <div class="menu-item" @click="showAvatarDialog = true">
              <el-icon><Camera /></el-icon>
              <span>修改头像</span>
            </div>
            <div class="menu-item" @click="showPasswordDialog = true">
              <el-icon><Lock /></el-icon>
              <span>修改密码</span>
            </div>
            <div class="menu-item" @click="$router.push('/my-notes')">
              <el-icon><Document /></el-icon>
              <span>我的笔记</span>
            </div>
            <div class="menu-item" @click="$router.push('/my-files')">
              <el-icon><Folder /></el-icon>
              <span>我的文件</span>
            </div>
            <div class="menu-item" @click="handleLogout">
              <el-icon><SwitchButton /></el-icon>
              <span>退出登录</span>
            </div>
          </div>
        </div>
      </el-drawer>

      <!-- 修改头像对话框 -->
      <el-dialog v-model="showAvatarDialog" title="修改头像" width="400px">
        <div class="avatar-upload">
          <div class="avatar-preview">
            <el-avatar :size="100" :src="avatarPreview">
              {{ authStore.user?.username?.charAt(0).toUpperCase() }}
            </el-avatar>
          </div>
          <el-upload
            class="avatar-uploader"
            :show-file-list="false"
            :auto-upload="false"
            :on-change="handleAvatarChange"
            accept="image/*"
          >
            <el-button type="primary">选择图片</el-button>
          </el-upload>
        </div>
        <template #footer>
          <el-button @click="showAvatarDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAvatarSave" :loading="savingAvatar">保存</el-button>
        </template>
      </el-dialog>

      <!-- 修改密码对话框 -->
      <el-dialog v-model="showPasswordDialog" title="修改密码" width="400px">
        <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="80px">
          <el-form-item label="原密码" prop="oldPassword">
            <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
          </el-form-item>
          <el-form-item label="新密码" prop="newPassword">
            <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
          </el-form-item>
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请再次输入新密码" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showPasswordDialog = false">取消</el-button>
          <el-button type="primary" @click="handlePasswordSave" :loading="savingPassword">保存</el-button>
        </template>
      </el-dialog>
    </header>

    <div class="main-wrapper">
      <!-- 左侧分类栏 -->
      <aside class="sidebar">
        <div class="sidebar-list">
          <div
            v-for="(category, index) in categories"
            :key="index"
            class="sidebar-item"
            :class="{ active: activeCategory === category.name }"
            @click="handleCategoryClick(category.name)"
          >
            <span class="category-name">{{ category.name }}</span>
            <span class="category-count">{{ category.count }}</span>
          </div>
        </div>
      </aside>

      <!-- 右侧主内容区 -->
      <main class="main-content">
        <!-- 顶部筛选栏 -->
        <div class="filter-bar">
          <div class="filter-left">
            <span class="current-category">当前分类：{{ activeCategory }}</span>
          </div>
          <div class="filter-right">
            <el-select v-model="sortType" placeholder="排序" class="sort-select">
              <el-option label="默认" value="default" />
              <el-option label="最新" value="newest" />
              <el-option label="热门" value="popular" />
            </el-select>
            <el-input
              v-model="filterKeyword"
              placeholder="筛选..."
              class="filter-input"
            >
              <template #prefix>
                <el-icon><Filter /></el-icon>
              </template>
            </el-input>
          </div>
        </div>

        <!-- 内容区域 -->
        <div class="content-area">
          <router-view />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, provide, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { documentsApi, authApi } from '../api'
import { useAuthStore } from '../stores/auth'
import { Menu, ArrowRight } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const showMobileMenu = ref(false)

const showUserCenter = ref(false)
const showAvatarDialog = ref(false)
const showPasswordDialog = ref(false)
const avatarPreview = ref('')
const savingAvatar = ref(false)
const savingPassword = ref(false)

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordFormRef = ref(null)

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.value.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const searchKeyword = ref('')
const isDark = ref(false)
const activeNav = ref('/tools')
const activeCategory = ref('教程类')
const sortType = ref('default')
const filterKeyword = ref('')

// 运营文件库的分类
const fileCategories = ref([
  { name: '全部文件', count: 0 },
  { name: '运营资料', count: 0 },
  { name: '图片素材', count: 0 },
  { name: '视频资源', count: 0 },
  { name: '合同模板', count: 0 },
  { name: '培训资料', count: 0 },
  { name: '其他', count: 0 }
])

// 笔记分类
const noteCategories = ref([
  { name: '全部笔记', count: 0 },
  { name: '从0开始学习亚马逊', count: 0 },
  { name: '亚马逊基础入门', count: 0 },
  { name: 'Listing优化技巧', count: 0 },
  { name: '关键词研究', count: 0 },
  { name: '站外推广', count: 0 },
  { name: '亚马逊广告打法', count: 0 },
  { name: '选品研究', count: 0 },
  { name: '竞争对手分析', count: 0 },
  { name: '运营工具分享', count: 0 },
  { name: '其他', count: 0 }
])

// 获取笔记分类统计
const fetchNoteCategoryStats = async () => {
  try {
    const response = await documentsApi.getCategoryStats()
    const stats = response.data

    // 更新各分类的数量
    noteCategories.value.forEach(cat => {
      cat.count = stats[cat.name] || 0
    })

    // 更新全部笔记的总数
    const total = Object.values(stats).reduce((sum, count) => sum + count, 0)
    const allItem = noteCategories.value.find(c => c.name === '全部笔记')
    if (allItem) {
      allItem.count = total
    }

    // 发送事件通知 Notes 页面
    window.dispatchEvent(new CustomEvent('noteCategoryStats', { detail: noteCategories.value }))
  } catch (error) {
    console.error('获取笔记分类统计失败:', error)
  }
}

// 不同导航对应的分类（必须在使用前定义）
// 使用 getter 函数来获取 fileCategories，因为它是 ref
const getCategoryMap = () => ({
  '/': [
    { name: '全部', count: 156 },
    { name: '运营辅助工具', count: 32 },
    { name: '图片&视频&AI', count: 28 },
    { name: '其他常用工具', count: 24 },
    { name: '站外推广', count: 18 },
    { name: '收款及ERP工具', count: 15 },
    { name: '文档处理', count: 12 },
    { name: '教程类', count: 10 },
    { name: '职场', count: 8 }
  ],
  '/notes': noteCategories.value,
  '/files': fileCategories.value,
  '/tools': [
    { name: '全部', count: 0 },
    { name: '运营辅助工具', count: 0 },
    { name: '图片&视频&AI', count: 0 },
    { name: '其他常用工具', count: 0 },
    { name: '站外推广', count: 0 },
    { name: '收款及ERP工具', count: 0 },
    { name: '文档处理', count: 0 },
    { name: '教程类', count: 0 },
    { name: '职场', count: 0 }
  ],
  '/archive': [
    { name: '全部归档', count: 230 },
    { name: '2024年', count: 80 },
    { name: '2023年', count: 65 },
    { name: '2022年', count: 50 },
    { name: '更早', count: 35 }
  ]
})

// 初始分类
const categoryMap = getCategoryMap()

// 监听文件分类统计更新
onMounted(() => {
  // 获取笔记分类统计
  fetchNoteCategoryStats()

  window.addEventListener('fileCategoryStats', (event) => {
    const stats = event.detail
    // 更新文件分类的数量
    stats.forEach(cat => {
      const found = fileCategories.value.find(c => c.name === cat.name)
      if (found) {
        found.count = cat.count
      }
    })
    // 更新全部文件的总数
    const total = stats.reduce((sum, cat) => sum + cat.count, 0)
    const allItem = fileCategories.value.find(c => c.name === '全部文件')
    if (allItem) {
      allItem.count = total
    }
  })

  // 监听工具分类统计更新
  window.addEventListener('toolCategoryStats', (event) => {
    const stats = event.detail
    const map = getCategoryMap()
    if (map['/tools']) {
      map['/tools'].forEach(cat => {
        cat.count = stats[cat.name] || 0
      })
      categories.value = map['/tools']
    }
  })
})

// 提供分类给子组件
provide('activeCategory', activeCategory)
provide('setActiveCategory', (cat) => {
  activeCategory.value = cat
  // 通过路由参数传递分类
  router.push({ path: route.path, query: { category: cat } })
})

// 监听路由变化，同步分类
watch(() => route.query.category, (newCategory) => {
  if (newCategory) {
    activeCategory.value = newCategory
  }
}, { immediate: true })

const navItems = [
  { name: '首页', path: '/' },
  { name: '笔记', path: '/notes' },
  { name: '运营文件库', path: '/files' },
  { name: '常用工具导航', path: '/tools' },
  { name: '归档', path: '/archive' }
]

// 当前显示的分类列表（默认显示常用工具导航的分类）
const categories = ref(categoryMap['/tools'])

// 监听路由路径变化，更新分类列表
watch(() => route.path, (newPath) => {
  // 根据路由更新左侧分类列表，使用 getter 获取最新值
  const map = getCategoryMap()
  if (map[newPath]) {
    categories.value = map[newPath]
    // 默认选中第一个分类
    activeCategory.value = categories.value[0]?.name || ''
  }
}, { immediate: true })

const toggleDarkMode = () => {
  isDark.value = !isDark.value
  document.body.classList.toggle('dark-mode', isDark.value)
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

const handleAvatarChange = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    avatarPreview.value = e.target?.result
  }
  reader.readAsDataURL(file.raw)
}

const handleAvatarSave = async () => {
  if (!avatarPreview.value) {
    ElMessage.warning('请选择头像图片')
    return
  }

  savingAvatar.value = true
  try {
    await authApi.updateAvatar({ avatar: avatarPreview.value })
    // 更新本地存储的用户信息
    const user = authStore.user
    if (user) {
      authStore.setUser({ ...user, avatar: avatarPreview.value })
    }
    ElMessage.success('头像修改成功')
    showAvatarDialog.value = false
    avatarPreview.value = ''
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '头像修改失败')
  } finally {
    savingAvatar.value = false
  }
}

const handlePasswordSave = async () => {
  if (!passwordFormRef.value) return

  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      savingPassword.value = true
      try {
        await authApi.updatePassword({
          oldPassword: passwordForm.value.oldPassword,
          newPassword: passwordForm.value.newPassword
        })
        ElMessage.success('密码修改成功')
        showPasswordDialog.value = false
        passwordForm.value = {
          oldPassword: '',
          newPassword: '',
          confirmPassword: ''
        }
      } catch (error) {
        ElMessage.error(error.response?.data?.error || '密码修改失败')
      } finally {
        savingPassword.value = false
      }
    }
  })
}

const handleSearch = () => {
  console.log('搜索:', searchKeyword.value)
}

const handleNavClick = (path) => {
  activeNav.value = path
  // 根据导航切换分类列表，使用 getter 获取最新值
  const map = getCategoryMap()
  categories.value = map[path] || map['/']
  // 默认选中第一个分类
  activeCategory.value = categories.value[0]?.name || ''
  router.push(path)
}

const handleCategoryClick = (name) => {
  activeCategory.value = name
  // 通过路由参数传递分类给子页面
  router.push({ path: route.path, query: { category: name } })
}
</script>

<style scoped>
.layout-container {
  min-height: 100vh;
  background: #f8f9fc;
}

/* 顶部导航栏 */
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 60px;
  background: white;
  border-bottom: 1px solid #e8e8e8;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 40px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.nav-menu {
  display: flex;
  gap: 8px;
}

.nav-link {
  padding: 8px 16px;
  font-size: 14px;
  color: #666;
  text-decoration: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.nav-link:hover {
  background: #f5f7fa;
  color: #333;
}

.nav-link.active {
  background: #e6f0ff;
  color: #0066ff;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f5f7fa;
  padding: 8px 14px;
  border-radius: 20px;
  width: 200px;
}

.search-box .el-icon {
  color: #999;
}

.search-box input {
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  width: 100%;
  color: #333;
}

.search-box input::placeholder {
  color: #999;
}

.dark-mode-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: #f5f7fa;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.dark-mode-btn:hover {
  background: #e8e8e8;
}

.dark-mode-btn .el-icon {
  font-size: 18px;
  color: #666;
}

/* 用户头像 */
.user-avatar {
  cursor: pointer;
  border-radius: 50%;
  transition: all 0.2s;
}

.user-avatar:hover {
  opacity: 0.8;
}

/* 头像编辑图标 */
.avatar-wrapper {
  position: relative;
  display: inline-block;
  cursor: pointer;
}

.avatar-edit-icon {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 28px;
  height: 28px;
  background: #409eff;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid white;
  font-size: 14px;
}

.avatar-preview {
  text-align: center;
  margin-bottom: 20px;
}

/* 用户中心抽屉 */
.user-center {
  padding: 0;
}

.user-info-card {
  text-align: center;
  padding: 30px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 0;
}

.user-avatar-large {
  background: white;
  color: #667eea;
  font-size: 32px;
  font-weight: 600;
}

.user-info-card .user-name {
  font-size: 20px;
  font-weight: 600;
  color: white;
  margin-top: 16px;
}

.user-info-card .user-role {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 4px;
}

.user-menu {
  padding: 20px;
}

.user-menu .menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 15px;
  color: #333;
}

.user-menu .menu-item:hover {
  background: #f5f7fa;
}

.user-menu .menu-item:last-child {
  color: #ff4d4f;
  margin-top: 20px;
  border-top: 1px solid #f0f0f0;
  padding-top: 20px;
}

.user-menu .menu-item:last-child:hover {
  background: #fff1f0;
}

/* 主内容包装器 */
.main-wrapper {
  display: flex;
  min-height: calc(100vh - 60px);
}

/* 左侧分类栏 */
.sidebar {
  width: 220px;
  background: white;
  border-right: 1px solid #e8e8e8;
  padding: 16px 0;
  position: sticky;
  top: 60px;
  height: calc(100vh - 60px);
}

.sidebar-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sidebar-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  cursor: pointer;
  transition: all 0.2s;
  color: #666;
  font-size: 14px;
}

.sidebar-item:hover {
  background: #f5f7fa;
  color: #333;
}

.sidebar-item.active {
  background: #e6f0ff;
  color: #0066ff;
  font-weight: 500;
}

.category-count {
  background: #f0f0f0;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  color: #999;
}

.sidebar-item.active .category-count {
  background: #d6e4ff;
  color: #0066ff;
}

/* 右侧主内容区 */
.main-content {
  flex: 1;
  padding: 20px 24px;
  min-width: 0;
}

/* 顶部筛选栏 */
.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.filter-left {
  display: flex;
  align-items: center;
}

.current-category {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.filter-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sort-select {
  width: 120px;
}

.filter-input {
  width: 200px;
}

/* 内容区域 */
.content-area {
  flex: 1;
}

/* 暗色模式 */
:deep(body.dark-mode) {
  background: #1a1a2e;
}

:deep(body.dark-mode) .header,
:deep(body.dark-mode) .sidebar {
  background: #16213e;
  border-color: #2a2a4a;
}

:deep(body.dark-mode) .logo-text,
:deep(body.dark-mode) .nav-link,
:deep(body.dark-mode) .current-category {
  color: #e0e0e0;
}

:deep(body.dark-mode) .search-box {
  background: #1a1a2e;
}

:deep(body.dark-mode) .search-box input {
  color: #e0e0e0;
}

:deep(body.dark-mode) .dark-mode-btn {
  background: #2a2a4a;
}

:deep(body.dark-mode) .dark-mode-btn .el-icon {
  color: #e0e0e0;
}

:deep(body.dark-mode) .sidebar-item {
  color: #a0a0a0;
}

:deep(body.dark-mode) .sidebar-item:hover {
  background: #1a1a2e;
  color: #e0e0e0;
}

:deep(body.dark-mode) .main-content {
  background: #1a1a2e;
}

/* 手机端适配 */
@media (max-width: 768px) {
  .pc-only {
    display: none !important;
  }

  .header {
    padding: 0 12px;
  }

  .header-left {
    gap: 12px;
  }

  .menu-toggle {
    display: flex;
  }

  .logo-text {
    font-size: 14px;
  }

  .header-right {
    gap: 8px;
  }

  .search-box {
    display: none;
  }

  .main-wrapper {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    height: auto;
    position: static;
    padding: 12px;
    border-right: none;
    border-bottom: 1px solid #e8e8e8;
  }

  .sidebar-list {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 8px;
  }

  .sidebar-item {
    padding: 8px 12px;
    font-size: 13px;
  }

  .main-content {
    padding: 12px;
  }

  .filter-bar {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .filter-right {
    width: 100%;
  }

  .sort-select,
  .filter-input {
    width: 100%;
  }
}

/* 手机端菜单按钮 */
.menu-toggle {
  display: none;
  width: 36px;
  height: 36px;
  border: none;
  background: #f5f7fa;
  border-radius: 6px;
  cursor: pointer;
  align-items: center;
  justify-content: center;
}

.menu-toggle .el-icon {
  font-size: 20px;
  color: #666;
}

@media (max-width: 768px) {
  .menu-toggle {
    display: flex;
  }
}

/* 手机端菜单抽屉 */
.mobile-menu-drawer :deep(.el-drawer__header) {
  margin-bottom: 0;
  padding: 16px;
  border-bottom: 1px solid #e8e8e8;
}

.mobile-menu-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mobile-menu-header .logo-text {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.mobile-nav-menu {
  padding: 12px 0;
}

.mobile-nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  font-size: 15px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.mobile-nav-link:hover {
  background: #f5f7fa;
  color: #333;
}

.mobile-nav-link.active {
  background: #e6f0ff;
  color: #0066ff;
  font-weight: 500;
}

.mobile-search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f5f7fa;
  padding: 10px 14px;
  border-radius: 8px;
  margin: 12px 16px;
}

.mobile-search-box .el-icon {
  color: #999;
}

.mobile-search-box input {
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  width: 100%;
  color: #333;
}

.mobile-search-box input::placeholder {
  color: #999;
}
</style>

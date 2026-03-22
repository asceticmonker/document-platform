<template>
  <div class="dashboard">
    <!-- 卡片网格 -->
    <div class="card-grid">
      <div
        v-for="(card, index) in cards"
        :key="index"
        class="resource-card"
        @click="handleCardClick(card)"
      >
        <div class="card-header">
          <h3 class="card-title">{{ card.title }}</h3>
          <span class="card-tag" :class="card.tagType">{{ card.tag }}</span>
        </div>
        <p class="card-desc">{{ card.description }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const cards = ref([
  {
    title: 'Figma 设计工具',
    tag: '链接',
    tagType: 'tag-purple',
    description: '在线协作式界面设计工具，支持实时协作和原型设计',
    url: 'https://figma.com'
  },
  {
    title: 'Notion 笔记',
    tag: '链接',
    tagType: 'tag-purple',
    description: '全能型笔记和知识管理工具，支持文档、数据库、项目管理',
    url: 'https://notion.so'
  },
  {
    title: 'Canva 设计',
    tag: '链接',
    tagType: 'tag-purple',
    description: '在线图形设计平台，零基础也能做出精美设计',
    url: 'https://canva.com'
  },
  {
    title: 'GitHub 代码仓库',
    tag: '链接',
    tagType: 'tag-purple',
    description: '全球最大的代码托管平台，支持版本控制和协作开发',
    url: 'https://github.com'
  },
  {
    title: 'ChatGPT 使用教程',
    tag: '教程类',
    tagType: 'tag-green',
    description: 'OpenAI GPT 模型入门指南，从注册到高级使用技巧',
    url: '#'
  },
  {
    title: 'Python 基础教程',
    tag: '教程类',
    tagType: 'tag-green',
    description: 'Python 编程入门教程，适合零基础学习者',
    url: '#'
  },
  {
    title: '数据分析实战',
    tag: '教程类',
    tagType: 'tag-green',
    description: '使用 Excel 和 Python 进行数据分析的实战案例',
    url: '#'
  },
  {
    title: '营销策划方案',
    tag: '运营辅助',
    tagType: 'tag-green',
    description: '完整的营销策划模板和案例分析',
    url: '#'
  },
  {
    title: '视频剪辑指南',
    tag: '图片&视频&AI',
    tagType: 'tag-green',
    description: 'Premiere Pro 和剪映入门到进阶教程',
    url: '#'
  },
  {
    title: 'AI 绘图工具汇总',
    tag: '图片&视频&AI',
    tagType: 'tag-green',
    description: 'Midjourney、Stable Diffusion 等 AI 绘画工具使用指南',
    url: '#'
  }
])

const handleCardClick = (card) => {
  if (card.url && card.url !== '#') {
    window.open(card.url, '_blank')
  }
}
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.resource-card {
  background: white;
  border-radius: 10px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.3s ease;
}

.resource-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.card-tag {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.tag-purple {
  background: #f3e8ff;
  color: #9333ea;
}

.tag-green {
  background: #dcfce7;
  color: #16a34a;
}

.card-desc {
  font-size: 13px;
  color: #666;
  margin: 0;
  line-height: 1.5;
}

/* 暗色模式适配 */
:deep(body.dark-mode) .resource-card {
  background: #1e293b;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

:deep(body.dark-mode) .resource-card:hover {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
}

:deep(body.dark-mode) .card-title {
  color: #e0e0e0;
}

:deep(body.dark-mode) .card-desc {
  color: #a0a0a0;
}
</style>

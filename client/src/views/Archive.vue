<template>
  <div class="archive-page">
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
    title: '2024年年度总结',
    tag: '2024年',
    tagType: 'tag-blue',
    description: '2024年全年工作和生活总结',
    url: '#'
  },
  {
    title: '2023年项目文档',
    tag: '2023年',
    tagType: 'tag-green',
    description: '2023年完成的项目文档归档',
    url: '#'
  },
  {
    title: '早期学习资料',
    tag: '更早',
    tagType: 'tag-gray',
    description: '早期学习和工作的资料整理',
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
.archive-page {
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

.tag-blue {
  background: #dbeafe;
  color: #2563eb;
}

.tag-green {
  background: #dcfce7;
  color: #16a34a;
}

.tag-gray {
  background: #f3f4f6;
  color: #6b7280;
}

.card-desc {
  font-size: 13px;
  color: #666;
  margin: 0;
  line-height: 1.5;
}
</style>

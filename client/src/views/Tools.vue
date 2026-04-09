<template>
  <div class="tools-page">
    <div class="pagination-settings">
      <span class="page-size-label">每页显示：</span>
      <el-select v-model="pageSize" placeholder="选择每页数量" class="page-size-select">
        <el-option label="5" :value="5" />
        <el-option label="10" :value="10" />
        <el-option label="20" :value="20" />
        <el-option label="30" :value="30" />
        <el-option label="50" :value="50" />
      </el-select>
    </div>
    <div class="card-grid">
      <div
        v-for="(tool, index) in paginatedTools"
        :key="index"
        class="resource-card"
        @click="handleCardClick(tool)"
      >
        <div class="card-header">
          <h3 class="card-title">{{ tool.title }}</h3>
          <span class="card-tag tag-purple">链接</span>
        </div>
        <p class="card-desc">{{ tool.description || '暂无描述' }}</p>
      </div>
    </div>
    <div class="pagination-wrapper">
      <el-pagination
        v-if="totalCount > 0"
        background
        layout="prev, pager, next"
        :total="totalCount"
        :page-size="pageSize"
        :current-page="currentPage"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

// 工具数据
const toolsData = [
    {
        "title": "肥猫站外推广",
        "url": "https://www.feimao1688.com/login?inviteCode=af9k3D",
        "description": "肥猫推广，可拍红人视频，影响者视频，买家秀视频，每月低至100元一条",
        "category": "站外推广"
    },
    {
        "title": "跨境工具魔方",
        "url": "https://www.amztoolbox.top/",
        "description": "运营辅助工具聚合站，共31个工具（包括必胜哥的一些），包括词频统计，FBA费用计算，单位换算，CPC预测，图片格式转换及压缩，FAB仓库信息查询，退货分析，批量添加MADE IN CHINA,等共31个 持续更新中。。。",
        "category": "运营辅助工具"
    },
    {
        "title": "零基础小白也可以搭建0月租的独立站",
        "url": "https://amzlink.top/post/2025-12-20-dulizhan",
        "description": "根据教程就算是零基础基本上也可以在30分钟内把网站搭建好并可以访问。",
        "category": "教程类"
    },
    {
        "title": "亚马逊退货报告分析工具",
        "url": "https://www.amztoolbox.top/?tab=returns-v2",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "anygen",
        "url": "https://www.anygen.io/home?invitation_code=KN0XQNUQ5LONR29",
        "description": "字节旗下新产品-智能体",
        "category": "文档处理"
    },
    {
        "title": "风鸟",
        "url": "https://riskbird.com/#/?inviteCode=526CFCC67BE629D8",
        "description": "某查查平替，现在注册免费用5年",
        "category": "其他常用工具"
    },
    {
        "title": "便携AI聚合API",
        "url": "https://api.bianxie.ai/register?aff=KGV9",
        "description": "便携AI聚合API实际上是一个中转API，相当于在调用者和官方服务器之间搭建了一个中转服务器，调用者实际用的还是官方的API服务",
        "category": "图片&视频&AI"
    },
    {
        "title": "tapnow",
        "url": "https://www.tapnow.ai/referral/tIJLnhZO",
        "description": "批量AI作图和视频平台",
        "category": "图片&视频&AI"
    },
    {
        "title": "Loomi",
        "url": "https://loomi.live/auth?invite=CE329940",
        "description": "全球首个AI影响力代理,使用IDE交互方式,支持智能研究/拆解/生成,接入9大顶尖模型,多模态创作(图/视频),一站式创作体验。",
        "category": "图片&视频&AI"
    },
    {
        "title": "magiclight.ai",
        "url": "https://magiclight.ai/?code=gfjtt7j3n",
        "description": "一款顶级的 AI 视觉增强工具，现已开启高额免费试用通道，不仅能一键提升图像光影质感，还能实现电影级的氛围渲染。",
        "category": "图片&视频&AI"
    },
    {
        "title": "搜索词报告分析工具",
        "url": "https://www.amztoolbox.top/?tab=amazon-ads-analyzer",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "美国站配送费及利润计算",
        "url": "https://www.amztoolbox.top/?tab=delivery",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "图片压缩与格式转换",
        "url": "https://www.amztoolbox.top/?tab=image-compression",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "广告竞价计算",
        "url": "https://www.amztoolbox.top/?tab=ad-calc",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "CPC&ACOS&利润测算",
        "url": "https://www.amztoolbox.top/?tab=cpc-compass",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "字符统计",
        "url": "https://www.amztoolbox.top/?tab=char-count",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "FBA 标签编辑器",
        "url": "https://www.amztoolbox.top/?tab=fba-label-editor",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "图片尺寸修改工具",
        "url": "https://www.amztoolbox.top/?tab=image-resizer",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "大小写转换",
        "url": "https://www.amztoolbox.top/?tab=case",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "词频统计",
        "url": "https://www.amztoolbox.top/?tab=word-count",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "亚马逊 FBA仓储费计算器",
        "url": "https://www.amztoolbox.top/?tab=storage-fee-calc",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "单位换算",
        "url": "https://www.amztoolbox.top/?tab=unit",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "亚马逊文案违禁词检测工具",
        "url": "https://www.amztoolbox.top/?tab=forbidden-words",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "箱规装箱数量 & 体积重/实重 计算器",
        "url": "https://www.amztoolbox.top/?tab=carton-calc-advanced",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "亚马逊促销叠加计算器",
        "url": "https://www.amztoolbox.top/?tab=amazon-promotion-stacking",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "关键词组合",
        "url": "https://www.amztoolbox.top/?tab=keyword-combiner",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "FBA 仓库数据查询",
        "url": "https://www.amztoolbox.top/?tab=fba-warehouses",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "Listing文案合规及埋词检查",
        "url": "https://www.amztoolbox.top/?tab=listing-check",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "红人黑名单",
        "url": "https://kdocs.cn/l/ciRbRuu2eb2V",
        "description": "红人黑名单",
        "category": "其他常用工具"
    },
    {
        "title": "monica",
        "url": "https://fas.st/t/G2PXvTqD",
        "description": "多模型聚合网站，功能非常强大，有免费额度，需要科学上网",
        "category": "图片&视频&AI"
    },
    {
        "title": "alisold",
        "url": "https://www.alisold.com/plugin/search-image",
        "description": "可以以图搜图查专利",
        "category": "其他常用工具"
    },
    {
        "title": "美国商标专利",
        "url": "https://www.uspto.gov/trademark",
        "description": "美国商标查询网 美国专利查询",
        "category": "其他常用工具"
    },
    {
        "title": "薄荷图床",
        "url": "https://zixiaoyun.com/",
        "description": "薄荷图床 - 图片、文档、音视频转链接",
        "category": "其他常用工具"
    },
    {
        "title": "路过图床",
        "url": "https://imgse.com/",
        "description": "路过图床-高速稳定的图片上传和外链服务",
        "category": "其他常用工具"
    },
    {
        "title": "postimages",
        "url": "https://postimages.org/",
        "description": "图床，免费图片托管",
        "category": "其他常用工具"
    },
    {
        "title": "海关编码查询",
        "url": "https://www.hsbianma.com/",
        "description": "海关编码查询",
        "category": "其他常用工具"
    },
    {
        "title": "AMZ尾程物流查询",
        "url": "https://www.swiship.com/track/",
        "description": "AMZ尾程物流查询",
        "category": "其他常用工具"
    },
    {
        "title": "UPC购买",
        "url": "http://barcodestalk.com",
        "description": "UPC购买",
        "category": "其他常用工具"
    },
    {
        "title": "Wand.Tools",
        "url": "https://wand.tools/zh-CN/",
        "description": "免费AI Excel公式生成器",
        "category": "文档处理"
    },
    {
        "title": "日本商标",
        "url": "https://www.j-platpat.inpit.go.jp/",
        "description": "查询日本商标",
        "category": "其他常用工具"
    },
    {
        "title": "PDF24 Tools",
        "url": "https://tools.pdf24.org/zh/",
        "description": "免费且易于使用的在线PDF工具",
        "category": "文档处理"
    },
    {
        "title": "亚马逊合规工具",
        "url": "https://gs.amazon.cn/news/news-notices-220509",
        "description": "亚马逊合规工具",
        "category": "其他常用工具"
    },
    {
        "title": "chatexcel",
        "url": "https://www.chatexcel.com/#/home?invitation_id=F83384AFF3A134E78CD12FDDF7F45662",
        "description": "仅通过聊天 AI 即可处理Excel和数据分析",
        "category": "文档处理"
    },
    {
        "title": "多平台关键词研究工具",
        "url": "https://dropdown.top/",
        "description": "一站式搜索建议聚合平台",
        "category": "其他常用工具"
    },
    {
        "title": "Gemini Banana 水印去除工具",
        "url": "https://banana.ovo.re",
        "description": "Gemini Banana 水印去除工具",
        "category": "图片&视频&AI"
    },
    {
        "title": "纳米香蕉",
        "url": "https://nanobananaai.com/",
        "description": "AI编辑图片",
        "category": "图片&视频&AI"
    },
    {
        "title": "视频下载",
        "url": "https://greenvideo.cc/",
        "description": "支持多平台视频下载",
        "category": "图片&视频&AI"
    },
    {
        "title": "napkin.ai",
        "url": "https://www.napkin.ai/",
        "description": "视觉设计 思维导图",
        "category": "图片&视频&AI"
    },
    {
        "title": "百度AI图片处理",
        "url": "https://image.baidu.com/",
        "description": "可以抠图，扩图，去水印，文生图等，非常好用，免费！",
        "category": "图片&视频&AI"
    },
    {
        "title": "tinypng",
        "url": "https://tinypng.com/",
        "description": "老牌图片压缩工具",
        "category": "图片&视频&AI"
    },
    {
        "title": "Beart.ai",
        "url": "https://beart.ai/zh/face-swap/?type=video",
        "description": "在线换脸工具",
        "category": "图片&视频&AI"
    },
    {
        "title": "raphael",
        "url": "https://raphael.app/zh",
        "description": "免费AI作图",
        "category": "图片&视频&AI"
    },
    {
        "title": "视频压缩器",
        "url": "https://tools.rotato.app/compress",
        "description": "在线压缩您的视频文件，最高可达 90%",
        "category": "图片&视频&AI"
    },
    {
        "title": "amymind",
        "url": "https://amymind.com/zh-cn/",
        "description": "思维导图",
        "category": "文档处理"
    },
    {
        "title": "imgtool",
        "url": "https://imgtool.net/",
        "description": "各种格式转换工具",
        "category": "文档处理"
    },
    {
        "title": "poify",
        "url": "https://poify.ai/",
        "description": "人工智能工具Poify——只需上传元素，AI便会将它们组合成惊艳的作品。",
        "category": "图片&视频&AI"
    },
    {
        "title": "pebblely",
        "url": "https://pebblely.com/",
        "description": "每月免费获取 40 张照片。去除背景、生成精美照片",
        "category": "图片&视频&AI"
    },
    {
        "title": "roboneo",
        "url": "https://www.roboneo.com/",
        "description": "美图旗下 AI 作图 视频",
        "category": "图片&视频&AI"
    },
    {
        "title": "magicjobs",
        "url": "https://magicjobs.ai/",
        "description": "简历优化神器",
        "category": "职场"
    },
    {
        "title": "mapify",
        "url": "https://mapify.so/cn",
        "description": "思维导图",
        "category": "文档处理"
    },
    {
        "title": "aishowx",
        "url": "https://aishowx.com/zh",
        "description": "一站式 AI 工具，包含 AI 视频生成器、AI 图像生成器和 AI 音频生成器。",
        "category": "图片&视频&AI"
    },
    {
        "title": "发票模版工具",
        "url": "",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "跨境电商业务健康评估工具",
        "url": "",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "豆包seedream作图模型使用案例",
        "url": "https://scnw67hloscr.feishu.cn/wiki/CLR3wxOOYi5HlUkcyWFcPRkPn0b?from=from_copylink",
        "description": "",
        "category": "教程类"
    },
    {
        "title": "lovtalent",
        "url": "https://lovtalent.com",
        "description": "AI简历智能体",
        "category": "职场"
    },
    {
        "title": "即梦4.0使用手册",
        "url": "https://ecn34htj8vwn.feishu.cn/wiki/LCzqwl3Zki2ohWk7IzqcJmGwnbe?from=from_copylink",
        "description": "",
        "category": "教程类"
    },
    {
        "title": "豆包Seedream 4.0 使用指南",
        "url": "https://bytedance.larkoffice.com/docx/XwngdqdhIowfF8xhEA4cwpS2nLb",
        "description": "",
        "category": "教程类"
    },
    {
        "title": "250602asin去重与提取字段",
        "url": "",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "快速查询重叠关联ASIN工具",
        "url": "",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "卖家精灵表格合并去重工具",
        "url": "",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "秒杀情况统计",
        "url": "",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "目标排名查询",
        "url": "",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "批量查询标题是否符合规则（修订版）",
        "url": "",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "lmarena",
        "url": "https://lmarena.ai/",
        "description": "免费模型聚合",
        "category": "图片&视频&AI"
    },
    {
        "title": "终身教育平台",
        "url": "https://le.ouchn.cn/home",
        "description": "",
        "category": "教程类"
    },
    {
        "title": "如何全面做好一个品类竞争分析》-lenry",
        "url": "https://zcne2tyvnrq7.feishu.cn/docx/Fvr3dICvQoXA9HxQ5Icc1PjcnMb",
        "description": "",
        "category": "教程类"
    },
    {
        "title": "《标品的非标化之文化创新》-Lenry",
        "url": "https://zcne2tyvnrq7.feishu.cn/docx/K4AMdwvgxoZVf3xQ5NMcK5xInKh",
        "description": "",
        "category": "教程类"
    },
    {
        "title": "《非标型产品开发策略手册》-Lenry",
        "url": "https://zcne2tyvnrq7.feishu.cn/docx/TLGydmNiroIVElxCrOUcxGj9n3e",
        "description": "",
        "category": "教程类"
    },
    {
        "title": "《高转化率Listing打造方法论》 Lenry",
        "url": "https://zcne2tyvnrq7.feishu.cn/docx/OBWfd3QAioTtG3xbRq6cn11dnUg",
        "description": "以用户为中心的高转化率Listing打造方法论",
        "category": "教程类"
    },
    {
        "title": "评论异常统计",
        "url": "",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "pngimg",
        "url": "https://pngimg.com/",
        "description": "透明素材网站",
        "category": "图片&视频&AI"
    },
    {
        "title": "批量查询关键词波动工具",
        "url": "",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "manualslib",
        "url": "https://www.manualslib.com/",
        "description": "说明书搜索",
        "category": "其他常用工具"
    },
    {
        "title": "打托盘的查询工具",
        "url": "https://www.onpallet.com/",
        "description": "",
        "category": "其他常用工具"
    },
    {
        "title": "真实用户调研网站",
        "url": "https://www.pickfu.com/",
        "description": "",
        "category": "其他常用工具"
    },
    {
        "title": "【ima知识库】跨境乐趣园",
        "url": "https://ima.qq.com/wiki/?shareId=0be06fcdaaa028216deccee46181b58d01bd5583fe9d5a4f4f1488aa90002f8c",
        "description": "一个可以提问的AI智能知识库，网站的日报和资料都有同步到其中。",
        "category": "教程类"
    },
    {
        "title": "免费在线拼图工具",
        "url": "https://img.ops-coffee.cn/",
        "description": "免费在线拼图工具，纯前端客户端渲染",
        "category": "图片&视频&AI"
    },
    {
        "title": "智谱清言",
        "url": "https://chatglm.cn/main/alltoolsdetail?lang=zh",
        "description": "AI绘画 AI视频 AI阅读 分析数据等",
        "category": "图片&视频&AI"
    },
    {
        "title": "万相营造",
        "url": "https://www.wanxiang.art",
        "description": "阿里旗下AI作图，视频",
        "category": "图片&视频&AI"
    },
    {
        "title": "belindoc.com",
        "url": "https://belindoc.com/?code=UI1234560",
        "description": "AI文档翻译",
        "category": "文档处理"
    },
    {
        "title": "可视化编辑器",
        "url": "https://www.amztoolbox.top/?tab=editor",
        "description": "",
        "category": "运营辅助工具"
    },
    {
        "title": "ear0",
        "url": "https://www.ear0.com",
        "description": "音乐素材网站",
        "category": "其他常用工具"
    },
    {
        "title": "aigei",
        "url": "https://www.aigei.com/music",
        "description": "音乐素材网站",
        "category": "其他常用工具"
    },
    {
        "title": "亚马逊FIST货代名单",
        "url": "https://gs.amazon.cn/fist/fistlist",
        "description": "",
        "category": "其他常用工具"
    },
    {
        "title": "banana提示词",
        "url": "https://opennana.com/awesome-prompt-gallery/",
        "description": "",
        "category": "图片&视频&AI"
    },
    {
        "title": "兔兔图床",
        "url": "https://tutu.to/",
        "description": "",
        "category": "其他常用工具"
    },
    {
        "title": "万里汇",
        "url": "https://s.worldfirst.com.cn/3vfLQZ3V?default_source=WF-Vk00000bgVlK&referral_id=WF-Vk00000bgVlK",
        "description": "",
        "category": "收款及ERP工具"
    },
    {
        "title": "亚马逊注册指导",
        "url": "https://gs.amazon.cn/sell",
        "description": "",
        "category": "教程类"
    },
    {
        "title": "点金tool4seller",
        "url": "https://www.tool4seller.cn/affiliateprogram_register.html?utm_source=Affiliate&utm_campaign=96WJSQ1JJ&invite_region=cn&userHostRegion=cn",
        "description": "一站式亚马逊店铺数据运营工具",
        "category": "收款及ERP工具"
    },
    {
        "title": "创建自己的免费图床教程",
        "url": "https://mp.weixin.qq.com/s/cS56-eUJLdINokqqd_rPgw",
        "description": "",
        "category": "教程类"
    }
]

const activeCategory = ref('')
const currentPage = ref(1)
const pageSize = ref(20)

// 计算总数量
const totalCount = computed(() => filteredTools.value.length)

// 分页后的工具
const paginatedTools = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredTools.value.slice(start, end)
})

// 监听每页数量变化，重置到第一页
watch(pageSize, () => {
  currentPage.value = 1
})

// 监听分类变化，重置到第一页
watch(activeCategory, () => {
  currentPage.value = 1
})

const handlePageChange = (page) => {
  currentPage.value = page
}

// 根据分类筛选工具
const filteredTools = computed(() => {
  if (!activeCategory.value || activeCategory.value === '全部') {
    return toolsData
  }
  return toolsData.filter(tool => tool.category === activeCategory.value)
})

const handleCardClick = (tool) => {
  if (tool.url) {
    window.open(tool.url, '_blank')
  }
}

// 监听路由参数变化
watch(() => route.query.category, (newCategory) => {
  activeCategory.value = newCategory || ''
}, { immediate: true })

onMounted(() => {
  if (route.query.category) {
    activeCategory.value = route.query.category
  }

  // 计算每个分类的工具数量
  const categoryStats = {}
  toolsData.forEach(tool => {
    const cat = tool.category || '其他'
    categoryStats[cat] = (categoryStats[cat] || 0) + 1
  })

  // 计算总数
  const total = toolsData.length
  categoryStats['全部'] = total

  // 发送事件通知 Layout 更新分类数量
  window.dispatchEvent(new CustomEvent('toolCategoryStats', { detail: categoryStats }))
})
</script>

<style scoped>
.tools-page {
  padding: 0;
}

.pagination-settings {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.page-size-label {
  font-size: 14px;
  color: #666;
  margin-right: 8px;
}

.page-size-select {
  width: 120px;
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

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  padding-bottom: 16px;
}

/* 手机端适配 */
@media (max-width: 768px) {
  .pagination-settings {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .page-size-select {
    width: 100%;
  }

  .card-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .resource-card {
    padding: 14px;
  }

  .card-title {
    font-size: 15px;
  }

  .card-desc {
    font-size: 12px;
  }
}
</style>

<template>
  <div class="home-container" ref="homeContainer">
    <div class="hero-section">
      <div class="particles-bg"></div>
      <div class="hero-content" ref="heroContent">
        <h1 class="fade-in-up" :class="{ 'animate': isVisible.title }">智学引擎</h1>
        <h2 class="system-subtitle fade-in-up" :class="{ 'animate': isVisible.subtitle }" style="animation-delay: 0.2s">基于多智能体协同的深度推理学习路径规划系统</h2>
        <p class="subtitle fade-in-up" :class="{ 'animate': isVisible.description }" style="animation-delay: 0.4s">融合深度推理大模型与多智能体协作技术的自适应智能化学习平台</p>
        <div class="hero-actions fade-in-up" :class="{ 'animate': isVisible.actions }" style="animation-delay: 0.6s">
          <el-button type="primary" size="large" @click="goToChat" class="pulse-btn">开始智能学习</el-button>
          <el-button type="default" size="large" @click="goToKnowledgeBase" class="pulse-btn">浏览知识图谱</el-button>
        </div>
      </div>
      <div class="hero-image fade-in-right" :class="{ 'animate': isVisible.image }" style="animation-delay: 0.8s">
        <img src="../assets/network-diagram.svg" alt="Learning Network" class="network-image floating" />
      </div>
    </div>
    
    <div class="section-divider">
      <h2 class="section-title">核心功能</h2>
    </div>
    
    <div class="feature-cards" ref="featureCards">
      <el-card class="feature-card slide-in-left" :class="{ 'animate': isVisible.cards }" shadow="hover" @click="goToChat" style="animation-delay: 0.1s">
        <div class="card-content">
          <el-icon class="icon bounce-in"><ChatDotRound /></el-icon>
          <h2>智能认知诊断</h2>
          <p>基于深度推理大模型的多模态推理架构，精准分析学习者认知状态，诊断准确率≥65%，突破传统诊断瓶颈。</p>
          <el-button type="primary" plain>立即体验</el-button>
        </div>
      </el-card>
      
      <el-card class="feature-card slide-in-left" :class="{ 'animate': isVisible.cards }" shadow="hover" @click="goToKnowledgeBase" style="animation-delay: 0.2s">
        <div class="card-content">
          <el-icon class="icon bounce-in"><Document /></el-icon>
          <h2>动态知识图谱</h2>
          <p>实时构建学习知识网络，支持个性化内容推荐。动态更新知识关联，为自适应路径规划提供智能支撑。</p>
          <el-button type="primary" plain>探索知识图谱</el-button>
        </div>
      </el-card>
      
      <el-card class="feature-card slide-in-left" :class="{ 'animate': isVisible.cards }" shadow="hover" @click="goToMultiAgent" style="animation-delay: 0.3s">
        <div class="card-content">
          <el-icon class="icon bounce-in"><Connection /></el-icon>
          <h2>多智能体协作</h2>
          <p>基于多智能体协同的认知诊断系统框架，四大智能体协作决策，实现智能化学习路径规划与优化。</p>
          <el-button type="primary" plain>体验协作</el-button>
        </div>
      </el-card>
      
      <el-card class="feature-card slide-in-left" :class="{ 'animate': isVisible.cards }" shadow="hover" @click="goToDashboard" style="animation-delay: 0.4s">
        <div class="card-content">
          <el-icon class="icon bounce-in"><DataAnalysis /></el-icon>
          <h2>学习效果分析</h2>
          <p>多智能体协同决策，实时监控学习进度，路径推荐匹配度>65%，动态调整学习策略提升效率。</p>
          <el-button type="primary" plain>查看分析</el-button>
        </div>
      </el-card>
    </div>
    
    <div class="section-divider">
      <h2 class="section-title">学习场景示例</h2>
    </div>
    
    <div class="common-issues">
      <div class="issue-category">
        <h3>数学与逻辑推理</h3>
        <div class="topic-list">
          <el-tag 
            v-for="topic in mathTopics" 
            :key="topic.label"
            @click="quickStartChat(topic.query)"
            class="topic-tag"
            :type="topic.type"
          >
            {{ topic.label }}
          </el-tag>
        </div>
      </div>
      
      <div class="issue-category">
        <h3>编程与算法思维</h3>
        <div class="topic-list">
          <el-tag 
            v-for="topic in programmingTopics" 
            :key="topic.label"
            @click="quickStartChat(topic.query)"
            class="topic-tag"
            :type="topic.type"
          >
            {{ topic.label }}
          </el-tag>
        </div>
      </div>
      
      <div class="issue-category">
        <h3>科学思维训练</h3>
        <div class="topic-list">
          <el-tag 
            v-for="topic in scienceTopics" 
            :key="topic.label"
            @click="quickStartChat(topic.query)"
            class="topic-tag"
            :type="topic.type"
          >
            {{ topic.label }}
          </el-tag>
        </div>
      </div>
    </div>
    
    <div class="stats-banner" ref="statsSection">
      <div class="stat-item fade-in-up" :class="{ 'animate': isVisible.stats }" style="animation-delay: 0.1s">
           <div class="stat-value" ref="stat1">>{{ animatedStats.accuracy }}%</div>
           <div class="stat-label">认知诊断准确率</div>
           <div class="stat-progress">
             <div class="progress-bar" :style="{ width: isVisible.stats ? '65%' : '0%' }"></div>
           </div>
         </div>
      <div class="stat-item fade-in-up" :class="{ 'animate': isVisible.stats }" style="animation-delay: 0.2s">
           <div class="stat-value" ref="stat2">>{{ animatedStats.matching }}%</div>
           <div class="stat-label">路径推荐匹配度</div>
           <div class="stat-progress">
             <div class="progress-bar" :style="{ width: isVisible.stats ? '65%' : '0%' }"></div>
           </div>
         </div>
      <div class="stat-item fade-in-up" :class="{ 'animate': isVisible.stats }" style="animation-delay: 0.3s">
        <div class="stat-value" ref="stat3">{{ animatedStats.efficiency }}%</div>
        <div class="stat-label">学习效率提升</div>
        <div class="stat-progress">
          <div class="progress-bar" :style="{ width: isVisible.stats ? '30%' : '0%' }"></div>
        </div>
      </div>
      <div class="stat-item fade-in-up" :class="{ 'animate': isVisible.stats }" style="animation-delay: 0.4s">
        <div class="stat-value" ref="stat4">{{ animatedStats.styles }}+</div>
        <div class="stat-label">学习风格适配</div>
        <div class="stat-progress">
          <div class="progress-bar" :style="{ width: isVisible.stats ? '100%' : '0%' }"></div>
        </div>
      </div>
    </div>
    
    <!-- 技术特色展示区域 -->
    <div class="tech-showcase" ref="techSection">
      <div class="tech-content">
        <h2 class="fade-in-up" :class="{ 'animate': isVisible.tech }">核心技术架构</h2>
        <div class="tech-grid">
          <div class="tech-item fade-in-up" :class="{ 'animate': isVisible.tech }" style="animation-delay: 0.1s">
            <div class="tech-icon">
              <div class="icon-circle">
                <el-icon><ChatDotRound /></el-icon>
              </div>
            </div>
            <h3>深度推理大模型</h3>
            <p>多模态推理架构，支持文本、图像等多种输入形式的智能分析</p>
          </div>
          <div class="tech-item fade-in-up" :class="{ 'animate': isVisible.tech }" style="animation-delay: 0.2s">
            <div class="tech-icon">
              <div class="icon-circle">
                <el-icon><Connection /></el-icon>
              </div>
            </div>
            <h3>多智能体协同</h3>
            <p>四大智能体分工协作：认知诊断、路径规划、内容推荐、效果评估</p>
          </div>
          <div class="tech-item fade-in-up" :class="{ 'animate': isVisible.tech }" style="animation-delay: 0.3s">
            <div class="tech-icon">
              <div class="icon-circle">
                <el-icon><DataAnalysis /></el-icon>
              </div>
            </div>
            <h3>动态知识图谱</h3>
            <p>实时构建和更新知识网络，支持个性化学习路径的智能规划</p>
          </div>
          <div class="tech-item fade-in-up" :class="{ 'animate': isVisible.tech }" style="animation-delay: 0.4s">
            <div class="tech-icon">
              <div class="icon-circle">
                <el-icon><Document /></el-icon>
              </div>
            </div>
            <h3>自适应优化</h3>
            <p>基于学习效果反馈的动态调整机制，持续优化学习体验</p>
          </div>
          <div class="tech-item fade-in-up" :class="{ 'animate': isVisible.tech }" style="animation-delay: 0.5s">
            <div class="tech-icon">
              <div class="icon-circle">
                <el-icon><Search /></el-icon>
              </div>
            </div>
            <h3>RAG+关键词检索</h3>
            <p>检索增强生成技术结合关键词检索，精准定位学习资源，提供上下文相关的智能问答</p>
          </div>
        </div>
      </div>
    </div>

    <div class="cta-section" ref="ctaSection">
      <div class="cta-content">
        <h2 class="fade-in-up" :class="{ 'animate': isVisible.cta }">开启您的个性化学习之旅</h2>
        <p class="fade-in-up" :class="{ 'animate': isVisible.cta }" style="animation-delay: 0.2s">基于深度推理大模型与多智能体协同技术，为您规划最适合的学习路径</p>
        <el-button type="primary" size="large" @click="goToChat" class="cta-button fade-in-up" :class="{ 'animate': isVisible.cta }" style="animation-delay: 0.4s">开始学习</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ChatDotRound, Document, DataAnalysis, Connection, Search } from '@element-plus/icons-vue'
import { useChatStore } from '../stores/chatStore'

const router = useRouter()
const chatStore = useChatStore()

// 动画控制
const homeContainer = ref(null)
const heroContent = ref(null)
const featureCards = ref(null)

const isVisible = ref({
  title: false,
  subtitle: false,
  description: false,
  actions: false,
  image: false,
  cards: false,
  stats: false,
  tech: false,
  cta: false
})

// 统计数据动画
const animatedStats = ref({
  accuracy: 0,
  matching: 0,
  efficiency: 0,
  styles: 0
})

const statsSection = ref(null)
const techSection = ref(null)
const ctaSection = ref(null)

// 数字动画函数
const animateNumber = (target, key, endValue, duration = 2000) => {
  const startValue = target[key]
  const startTime = Date.now()
  
  const animate = () => {
    const elapsed = Date.now() - startTime
    const progress = Math.min(elapsed / duration, 1)
    
    // 使用缓动函数
    const easeOutQuart = 1 - Math.pow(1 - progress, 4)
    target[key] = Math.round(startValue + (endValue - startValue) * easeOutQuart)
    
    if (progress < 1) {
      requestAnimationFrame(animate)
    }
  }
  
  animate()
}

// 滚动监听
const handleScroll = () => {
  if (!homeContainer.value) return
  
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop
  const windowHeight = window.innerHeight
  
  // 检查各个元素是否进入视口
  if (heroContent.value) {
    const heroRect = heroContent.value.getBoundingClientRect()
    if (heroRect.top < windowHeight * 0.8) {
      isVisible.value.title = true
      setTimeout(() => isVisible.value.subtitle = true, 200)
      setTimeout(() => isVisible.value.description = true, 400)
      setTimeout(() => isVisible.value.actions = true, 600)
      setTimeout(() => isVisible.value.image = true, 800)
    }
  }
  
  if (featureCards.value) {
    const cardsRect = featureCards.value.getBoundingClientRect()
    if (cardsRect.top < windowHeight * 0.8) {
      isVisible.value.cards = true
    }
  }
  
  if (statsSection.value) {
    const statsRect = statsSection.value.getBoundingClientRect()
    if (statsRect.top < windowHeight * 0.8 && !isVisible.value.stats) {
      isVisible.value.stats = true
      // 启动数字动画
      setTimeout(() => {
        animateNumber(animatedStats.value, 'accuracy', 65, 2000)
        animateNumber(animatedStats.value, 'matching', 65, 1500)
        animateNumber(animatedStats.value, 'efficiency', 30, 2000)
        animateNumber(animatedStats.value, 'styles', 100, 1800)
      }, 300)
    }
  }
  
  if (techSection.value) {
    const techRect = techSection.value.getBoundingClientRect()
    if (techRect.top < windowHeight * 0.8) {
      isVisible.value.tech = true
    }
  }
  
  if (ctaSection.value) {
    const ctaRect = ctaSection.value.getBoundingClientRect()
    if (ctaRect.top < windowHeight * 0.8) {
      isVisible.value.cta = true
    }
  }
}

// 粒子动画
const createParticles = () => {
  const particlesContainer = document.querySelector('.particles-bg')
  if (!particlesContainer) return
  
  for (let i = 0; i < 50; i++) {
    const particle = document.createElement('div')
    particle.className = 'particle'
    particle.style.left = Math.random() * 100 + '%'
    particle.style.animationDelay = Math.random() * 20 + 's'
    particle.style.animationDuration = (Math.random() * 10 + 10) + 's'
    particlesContainer.appendChild(particle)
  }
}

onMounted(() => {
  // 初始化动画
  setTimeout(() => {
    isVisible.value.title = true
    setTimeout(() => isVisible.value.subtitle = true, 200)
    setTimeout(() => isVisible.value.description = true, 400)
    setTimeout(() => isVisible.value.actions = true, 600)
    setTimeout(() => isVisible.value.image = true, 800)
  }, 300)
  
  // 创建粒子
  createParticles()
  
  // 添加滚动监听
  window.addEventListener('scroll', handleScroll)
  handleScroll() // 初始检查
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const mathTopics = ref([
  { label: '线性代数学习路径规划', query: '我想学习线性代数，请为我制定个性化学习路径', type: 'success' },
  { label: '微积分认知诊断', query: '评估我的微积分基础，诊断学习状态', type: 'danger' },
  { label: '概率论学习困难分析', query: '我在概率论学习中遇到困难，需要分析原因', type: 'info' },
  { label: '数理逻辑推理训练', query: '设计数理逻辑推理能力训练方案', type: 'warning' }
])

const programmingTopics = ref([
  { label: '算法思维培养路径', query: '制定算法思维培养的学习路径', type: 'warning' },
  { label: '编程语言学习诊断', query: '诊断我的编程语言学习状态', type: 'danger' },
  { label: '数据结构掌握评估', query: '评估我对数据结构的掌握程度', type: 'info' },
  { label: '问题解决能力训练', query: '提升编程问题解决能力的训练方案', type: 'success' }
])

const scienceTopics = ref([
  { label: '物理概念理解诊断', query: '诊断我对物理概念的理解程度', type: 'info' },
  { label: '化学实验思维培养', query: '培养化学实验设计思维能力', type: '' },
  { label: '生物系统性思维训练', query: '训练生物学系统性思维能力', type: 'danger' },
  { label: '科学推理能力评估', query: '评估我的科学推理和论证能力', type: 'warning' }
])

function goToChat() {
  router.push('/chat')
}

function goToKnowledgeBase() {
  router.push('/knowledge-base')
}

function goToMultiAgent() {
  router.push('/multi-agent')
}

function goToDashboard() {
  router.push('/dashboard')
}

function quickStartChat(query) {
  chatStore.startNewConversation()
  router.push('/chat')
  // Use setTimeout to ensure the chat view is loaded before sending the message
  setTimeout(() => {
    chatStore.sendMessage(query)
  }, 100)
}
</script>

<style scoped>
.home-container {
  max-width: 100%;
  margin: 0 auto;
  position: relative;
  overflow-x: hidden;
}

/* 粒子背景 */
.particles-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.particle {
  position: absolute;
  width: 4px;
  height: 4px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  animation: float linear infinite;
}

@keyframes float {
  0% {
    transform: translateY(100vh) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(-100px) rotate(360deg);
    opacity: 0;
  }
}

.hero-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4rem 5rem;
  background: linear-gradient(135deg, #f8fbff 0%, #e8f4fd 50%, #d4edda 100%);
  border-radius: 0 0 30px 30px;
  box-shadow: 0 8px 32px rgba(64, 158, 255, 0.15);
  position: relative;
  overflow: hidden;
}

.hero-section::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 100%;
  height: 200%;
  background: radial-gradient(circle, rgba(64, 158, 255, 0.1) 0%, transparent 70%);
  transform: rotate(15deg);
  z-index: 0;
}

.hero-content {
  flex: 1;
  padding-right: 3rem;
  position: relative;
  z-index: 2;
}

.hero-content h1 {
  font-size: 3.5rem;
  margin-bottom: 0.5rem;
  background: linear-gradient(135deg, #409eff, #67c23a);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 700;
  line-height: 1.2;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.system-subtitle {
  font-size: 1.6rem;
  color: var(--el-color-primary-light-3);
  margin-bottom: 1rem;
  font-weight: 500;
  line-height: 1.3;
}

.subtitle {
  font-size: 1.4rem;
  color: var(--el-text-color-secondary);
  margin-bottom: 2rem;
}

.hero-image {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  position: relative;
  z-index: 2;
}

.network-image {
  max-width: 90%;
  height: auto;
  filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.3));
}

.floating {
  animation: floating 3s ease-in-out infinite;
}

@keyframes floating {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
}

.hero-actions {
  display: flex;
  gap: 1.5rem;
  margin-top: 2.5rem;
}

.pulse-btn {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(64, 158, 255, 0.4);
  }
  70% {
    transform: scale(1.05);
    box-shadow: 0 0 0 10px rgba(64, 158, 255, 0);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(64, 158, 255, 0);
  }
}

.hero-actions .el-button {
  padding: 12px 32px;
  font-size: 1.1rem;
  border-radius: 25px;
  font-weight: 600;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  box-shadow: 0 4px 15px rgba(64, 158, 255, 0.3);
}

.hero-actions .el-button--primary {
  background: linear-gradient(135deg, #409eff, #67c23a);
  border: none;
}

.hero-actions .el-button--primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(64, 158, 255, 0.4);
}

.hero-actions .el-button--default {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(64, 158, 255, 0.3);
  color: var(--el-color-primary);
}

.hero-actions .el-button--default:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 1);
  box-shadow: 0 8px 25px rgba(64, 158, 255, 0.2);
}

.section-divider {
  text-align: center;
  margin: 3rem 0 2rem;
  position: relative;
}

.section-divider::before {
  content: '';
  position: absolute;
  width: 80%;
  height: 1px;
  background-color: var(--el-border-color-lighter);
  top: 50%;
  left: 10%;
  z-index: 0;
}

.section-title {
  display: inline-block;
  background-color: white;
  padding: 0 2rem;
  font-size: 1.8rem;
  color: var(--el-text-color-primary);
  position: relative;
  z-index: 1;
}

.feature-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  padding: 0 5rem 2rem;
}

.feature-card {
  height: 100%;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  cursor: pointer;
  border: 1px solid transparent;
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  opacity: 0;
  transform: translateX(-50px);
}

.feature-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 20px 40px rgba(64, 158, 255, 0.15);
  border-color: var(--el-color-primary-light-7);
}

.card-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;
  text-align: center;
  height: 100%;
}

.icon {
  font-size: 4rem;
  color: var(--el-color-primary);
  margin-bottom: 1.5rem;
  transition: transform 0.3s ease;
}

.bounce-in {
  animation: bounceIn 0.6s ease-out;
}

@keyframes bounceIn {
  0% {
    transform: scale(0.3);
    opacity: 0;
  }
  50% {
    transform: scale(1.05);
  }
  70% {
    transform: scale(0.9);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.feature-card:hover .icon {
  transform: scale(1.2) rotate(10deg);
}

.card-content h2 {
  margin-bottom: 1rem;
  color: var(--el-text-color-primary);
  font-size: 1.5rem;
}

.card-content p {
  flex: 1;
  margin-bottom: 1.5rem;
  color: var(--el-text-color-regular);
  line-height: 1.6;
}

.common-issues {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2rem;
  padding: 0 5rem 3rem;
}

.issue-category {
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(64, 158, 255, 0.1);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.issue-category::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #67c23a);
  z-index: 1;
}

.issue-category:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 30px rgba(64, 158, 255, 0.15);
}

.issue-category h3 {
  margin-bottom: 1rem;
  color: var(--el-text-color-primary);
  font-size: 1.2rem;
  border-bottom: 1px solid var(--el-border-color-lighter);
  padding-bottom: 0.5rem;
}

.topic-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.topic-tag {
  cursor: pointer;
  padding: 0.8rem 1.2rem;
  font-size: 0.95rem;
  width: 100%;
  text-align: left;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  border-radius: 8px;
  border: 1px solid transparent;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(5px);
}

.topic-tag:hover {
  transform: translateX(8px) scale(1.02);
  background: rgba(64, 158, 255, 0.1);
  border-color: var(--el-color-primary-light-7);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
}

.stats-banner {
  background: linear-gradient(135deg, #409eff 0%, #67c23a 100%);
  color: white;
  padding: 4rem 5rem;
  display: flex;
  justify-content: space-around;
  align-items: center;
  margin: 3rem 0;
  position: relative;
  overflow: hidden;
}

.stats-banner::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="%23ffffff" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>') repeat;
  z-index: 0;
}

.stat-item {
  position: relative;
  z-index: 1;
}

.stat-item {
  text-align: center;
  position: relative;
  padding: 1rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-5px);
  background: rgba(255, 255, 255, 0.2);
}

.stat-value {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.stat-label {
  font-size: 1rem;
  opacity: 0.9;
  margin-bottom: 0.5rem;
}

.stat-progress {
  width: 100%;
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  overflow: hidden;
  margin-top: 0.5rem;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #ffffff, rgba(255, 255, 255, 0.8));
  border-radius: 2px;
  transition: width 2s cubic-bezier(0.25, 0.8, 0.25, 1);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
}

.cta-section {
  text-align: center;
  padding: 5rem 2rem;
  background: linear-gradient(135deg, #f8fbff 0%, #e8f4fd 30%, #d4edda 100%);
  border-radius: 20px;
  margin: 0 5rem 3rem;
  position: relative;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(64, 158, 255, 0.1);
}

.cta-section::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(103, 194, 58, 0.1) 0%, transparent 50%);
  animation: float 6s ease-in-out infinite;
  z-index: 0;
}

/* 动画类 */
.fade-in-up {
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.8s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.fade-in-up.animate {
  opacity: 1;
  transform: translateY(0);
}

.fade-in-right {
  opacity: 0;
  transform: translateX(50px);
  transition: all 0.8s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.fade-in-right.animate {
  opacity: 1;
  transform: translateX(0);
}

.slide-in-left {
  opacity: 0;
  transform: translateX(-50px);
  transition: all 0.6s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.slide-in-left.animate {
  opacity: 1;
  transform: translateX(0);
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}

.cta-section h2,
.cta-section p,
.cta-section .el-button {
  position: relative;
  z-index: 1;
}

/* 技术特色展示区域 */
.tech-showcase {
  padding: 4rem 5rem;
  background: linear-gradient(135deg, #f8fbff 0%, #e8f4fd 100%);
  margin: 3rem 0;
}

.tech-content h2 {
  text-align: center;
  font-size: 2.2rem;
  color: var(--el-color-primary);
  margin-bottom: 3rem;
  font-weight: 600;
}

.tech-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  max-width: 1400px;
  margin: 0 auto;
}

.tech-item {
  text-align: center;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  border: 1px solid rgba(64, 158, 255, 0.1);
  opacity: 0;
  transform: translateY(30px);
}

.tech-item.animate {
  opacity: 1;
  transform: translateY(0);
}

.tech-item:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 40px rgba(64, 158, 255, 0.15);
}

.tech-icon {
  margin-bottom: 1.5rem;
}

.icon-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409eff, #67c23a);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  box-shadow: 0 8px 25px rgba(64, 158, 255, 0.3);
  transition: all 0.3s ease;
}

.tech-item:hover .icon-circle {
  transform: scale(1.1) rotate(10deg);
}

.icon-circle .el-icon {
  font-size: 2rem;
  color: white;
}

.tech-item h3 {
  font-size: 1.3rem;
  color: var(--el-text-color-primary);
  margin-bottom: 1rem;
  font-weight: 600;
}

.tech-item p {
  color: var(--el-text-color-regular);
  line-height: 1.6;
  font-size: 0.95rem;
}

.cta-section {
  position: relative;
  z-index: 1;
}

.cta-content {
  text-align: center;
  position: relative;
  z-index: 2;
}

.cta-section h2 {
  font-size: 2rem;
  color: var(--el-color-primary);
  margin-bottom: 1rem;
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.8s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.cta-section h2.animate {
  opacity: 1;
  transform: translateY(0);
}

.cta-section p {
  font-size: 1.2rem;
  color: var(--el-text-color-secondary);
  margin-bottom: 2rem;
  max-width: 700px;
  margin-left: auto;
  margin-right: auto;
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.8s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.cta-section p.animate {
  opacity: 1;
  transform: translateY(0);
}

.cta-button {
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.8s cubic-bezier(0.25, 0.8, 0.25, 1);
  padding: 12px 32px;
  font-size: 1.1rem;
  border-radius: 25px;
  font-weight: 600;
  background: linear-gradient(135deg, #409eff, #67c23a);
  border: none;
  box-shadow: 0 4px 15px rgba(64, 158, 255, 0.3);
}

.cta-button.animate {
  opacity: 1;
  transform: translateY(0);
}

.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(64, 158, 255, 0.4);
}

/* 技术展示区域动画 */
@keyframes techItemSlideIn {
  from {
    opacity: 0;
    transform: translateY(50px) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes iconPulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes progressFill {
  from {
    width: 0;
  }
  to {
    width: var(--target-width);
  }
}

.tech-item.animate {
  animation: techItemSlideIn 0.8s cubic-bezier(0.25, 0.8, 0.25, 1) forwards;
}

.icon-circle {
  animation: iconPulse 3s ease-in-out infinite;
}

.tech-item:hover .icon-circle {
  animation: none;
}

/* 统计数据增强样式 */
.stat-item {
  overflow: hidden;
  position: relative;
}

.stat-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s ease;
}

.stat-item:hover::before {
  left: 100%;
}

.stat-value {
  background: linear-gradient(135deg, #ffffff, #e8f4fd);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* CTA按钮增强效果 */
.cta-button {
  position: relative;
  overflow: hidden;
}

.cta-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.6s ease;
}

.cta-button:hover::before {
  left: 100%;
}

/* 响应式调整 */
@media (max-width: 1200px) {
  .hero-section {
    padding: 2rem 3rem;
    flex-direction: column;
    text-align: center;
  }
  
  .hero-content {
    padding-right: 0;
    margin-bottom: 2rem;
  }
  
  .hero-actions {
    justify-content: center;
  }
  
  .feature-cards,
  .common-issues {
    grid-template-columns: repeat(1, 1fr);
    padding: 0 2rem;
  }
  
  .stats-banner {
    flex-direction: column;
    gap: 2rem;
  }
  
  .tech-showcase {
    padding: 3rem 2rem;
  }
  
  .tech-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .cta-section {
    margin: 0 2rem 2rem;
  }
}

@media (min-width: 768px) and (max-width: 1200px) {
  .feature-cards,
  .common-issues {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stats-banner {
    flex-wrap: wrap;
    gap: 2rem;
  }
  
  .stat-item {
    width: 40%;
  }
}

@media (max-width: 768px) {
  .hero-section {
    padding: 2rem 1rem;
  }
  
  .hero-content h1 {
    font-size: 2.5rem;
  }
  
  .system-subtitle {
    font-size: 1.2rem;
  }
  
  .subtitle {
    font-size: 1rem;
  }
  
  .hero-image {
    width: 100%;
    max-width: 300px;
  }
  
  .feature-cards,
  .common-issues {
    grid-template-columns: 1fr;
    padding: 0 1rem;
  }
  
  .stats-banner {
    padding: 2rem 1rem;
    flex-direction: column;
  }
  
  .tech-showcase {
    padding: 2rem 1rem;
  }
  
  .tech-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  
  .tech-content h2 {
    font-size: 1.8rem;
  }
  
  .icon-circle {
    width: 60px;
    height: 60px;
  }
  
  .icon-circle .el-icon {
    font-size: 1.5rem;
  }
  
  .cta-section {
    padding: 2rem 1rem;
    margin: 0 1rem 2rem;
  }
  
  .cta-section h2 {
    font-size: 1.5rem;
  }
  
  .cta-button {
    padding: 10px 24px;
    font-size: 1rem;
  }
}

@media (max-width: 480px) {
  .hero-content h1 {
    font-size: 2rem;
  }
  
  .system-subtitle {
    font-size: 1rem;
  }
  
  .stat-value {
    font-size: 2rem;
  }
  
  .tech-item {
    padding: 1.5rem;
  }
  
  .tech-item h3 {
    font-size: 1.1rem;
  }
  
  .tech-item p {
    font-size: 0.9rem;
  }
  
  .icon-circle {
    width: 50px;
    height: 50px;
  }
  
  .icon-circle .el-icon {
    font-size: 1.2rem;
  }
}
</style>
<template>
  <div class="knowledge-graph-container">
    <div class="graph-header">
      <div class="header-left">
        <h3>交互式知识图谱</h3>
        <p>点击节点查看详情和推荐学习路径</p>
      </div>
      <div class="header-right">
        <el-button-group>
          <el-button 
            :type="layoutMode === 'hierarchical' ? 'primary' : 'default'"
            @click="setLayoutMode('hierarchical')"
            size="small"
          >
            层次布局
          </el-button>
          <el-button 
            :type="layoutMode === 'force' ? 'primary' : 'default'"
            @click="setLayoutMode('force')"
            size="small"
          >
            力导向布局
          </el-button>
          <el-button 
            :type="layoutMode === 'circular' ? 'primary' : 'default'"
            @click="setLayoutMode('circular')"
            size="small"
          >
            环形布局
          </el-button>
        </el-button-group>
        <el-button @click="resetGraph" size="small" style="margin-left: 10px;">
          <el-icon><Refresh /></el-icon>
          重置
        </el-button>
      </div>
    </div>
    
    <!-- 动态生成控制面板 -->
    <div class="dynamic-generation-panel">
      <div class="panel-content">
        <div class="panel-left">
          <el-button 
            type="primary" 
            @click="showDocumentSelector" 
            :loading="isGenerating"
            size="small"
          >
            <el-icon><Document /></el-icon>
            从知识库生成图谱
          </el-button>
          <el-button 
            @click="resetToDefault" 
            size="small"
            style="margin-left: 10px;"
          >
            <el-icon><Refresh /></el-icon>
            恢复默认图谱
          </el-button>
        </div>
        <div class="panel-right">
          <span v-if="currentGraphSource" class="graph-source">
            当前图谱来源: {{ currentGraphSource }}
          </span>
        </div>
      </div>
    </div>
    
    <!-- 文档选择对话框 -->
    <el-dialog 
      v-model="documentSelectorVisible" 
      title="选择知识库文档生成图谱" 
      width="60%"
      :before-close="handleDialogClose"
    >
      <div class="document-selector">
        <div class="selector-header">
          <el-input 
            v-model="documentSearchQuery" 
            placeholder="搜索文档..."
            clearable
            style="width: 300px;"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <div class="selection-info">
            已选择 {{ selectedDocuments.length }} 个文档
            <el-button 
              v-if="selectedDocuments.length > 0" 
              @click="clearSelection" 
              size="small" 
              type="text"
            >
              清空选择
            </el-button>
          </div>
        </div>
        
        <div class="document-list">
          <el-checkbox-group v-model="selectedDocuments">
            <div 
              v-for="doc in filteredDocuments" 
              :key="doc.id" 
              class="document-item"
            >
              <el-checkbox :label="doc.id" class="document-checkbox">
                <div class="document-info">
                  <div class="document-title">{{ doc.title }}</div>
                  <div class="document-meta">
                    <span class="document-category">{{ doc.category }}</span>
                    <span class="document-size">{{ doc.size }}</span>
                    <span class="document-date">{{ doc.uploadDate }}</span>
                  </div>
                  <div v-if="doc.summary" class="document-summary">
                    {{ doc.summary }}
                  </div>
                </div>
              </el-checkbox>
            </div>
          </el-checkbox-group>
          
          <div v-if="filteredDocuments.length === 0" class="no-documents">
            <el-empty description="没有找到匹配的文档" />
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="documentSelectorVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="generateKnowledgeGraph" 
            :disabled="selectedDocuments.length === 0"
            :loading="isGenerating"
          >
            生成知识图谱
          </el-button>
        </span>
      </template>
     </el-dialog>
     
     <!-- 学习思路对话框 -->
     <el-dialog 
       v-model="learningPlanDialogVisible" 
       title="个性化学习思路" 
       width="70%"
       :before-close="handleLearningPlanDialogClose"
     >
       <div v-if="currentLearningPlan" class="learning-plan-content">
         <div class="plan-header">
           <h3>{{ selectedNodeForLearning?.label }} - 学习计划</h3>
           <div class="node-basic-info">
             <el-tag :type="getNodeTypeTagType(selectedNodeForLearning?.type)">{{ getNodeTypeLabel(selectedNodeForLearning?.type) }}</el-tag>
             <el-tag type="warning">难度: {{ selectedNodeForLearning?.difficulty }}级</el-tag>
             <el-tag type="info">预计时长: {{ selectedNodeForLearning?.duration }}</el-tag>
           </div>
         </div>
         
         <div class="plan-sections">
           <!-- 学习目标 -->
           <div class="plan-section">
             <h4><el-icon><Flag /></el-icon> 学习目标</h4>
             <div class="section-content" v-html="currentLearningPlan.objectives"></div>
           </div>
           
           <!-- 前置知识检查 -->
           <div class="plan-section" v-if="currentLearningPlan.prerequisites">
             <h4><el-icon><List /></el-icon> 前置知识检查</h4>
             <div class="section-content" v-html="currentLearningPlan.prerequisites"></div>
           </div>
           
           <!-- 学习路径 -->
           <div class="plan-section">
             <h4><el-icon><Guide /></el-icon> 学习路径</h4>
             <div class="section-content" v-html="currentLearningPlan.learningPath"></div>
           </div>
           
           <!-- 重点难点 -->
           <div class="plan-section" v-if="currentLearningPlan.keyPoints">
             <h4><el-icon><Star /></el-icon> 重点难点</h4>
             <div class="section-content" v-html="currentLearningPlan.keyPoints"></div>
           </div>
           
           <!-- 实践建议 -->
           <div class="plan-section" v-if="currentLearningPlan.practiceAdvice">
             <h4><el-icon><Tools /></el-icon> 实践建议</h4>
             <div class="section-content" v-html="currentLearningPlan.practiceAdvice"></div>
           </div>
           
           <!-- 相关资源 -->
           <div class="plan-section" v-if="currentLearningPlan.resources">
             <h4><el-icon><Document /></el-icon> 相关资源</h4>
             <div class="section-content">
               <div v-for="resource in currentLearningPlan.resources" :key="resource.id" class="resource-item">
                 <div class="resource-title">{{ resource.title }}</div>
                 <div class="resource-summary">{{ resource.summary }}</div>
                 <el-button size="small" type="text" @click="viewResource(resource)">查看详情</el-button>
               </div>
             </div>
           </div>
           
           <!-- 评估方式 -->
           <div class="plan-section" v-if="currentLearningPlan.assessment">
             <h4><el-icon><Medal /></el-icon> 学习评估</h4>
             <div class="section-content" v-html="currentLearningPlan.assessment"></div>
           </div>
         </div>
       </div>
       
       <template #footer>
          <span class="dialog-footer">
            <el-button @click="learningPlanDialogVisible = false">稍后学习</el-button>
            <el-button type="primary" @click="startLearningWithPlan">开始学习</el-button>
            <el-button type="success" @click="startAdaptiveLearning">智能学习</el-button>
          </span>
        </template>
     </el-dialog>
       
       <!-- 学习进度跟踪对话框 -->
       <el-dialog 
         v-model="learningProgressDialogVisible" 
         title="智能学习进度" 
         width="80%"
         :before-close="handleLearningProgressDialogClose"
       >
         <div v-if="currentLearningProgress.nodeId" class="learning-progress-content">
           <div class="progress-header">
             <h3>{{ selectedNodeForLearning?.label }} - 智能学习</h3>
             <div class="progress-info">
               <el-progress 
                 :percentage="Math.round((currentLearningProgress.currentStep / currentLearningProgress.totalSteps) * 100)" 
                 :stroke-width="8"
                 status="success"
               />
               <div class="time-info">
                 <span>已学习时间: {{ formatLearningTime(currentLearningProgress.timeSpent) }}</span>
                 <span>当前步骤: {{ currentLearningProgress.currentStep }} / {{ currentLearningProgress.totalSteps }}</span>
               </div>
             </div>
           </div>
           
           <div class="learning-content">
             <!-- 当前学习步骤 -->
             <div class="current-step-section">
               <h4><el-icon><Guide /></el-icon> 当前学习步骤</h4>
               <div class="step-content" v-if="getCurrentLearningStep()">
                 <div class="step-title">{{ getCurrentLearningStep().title }}</div>
                 <div class="step-description" v-html="getCurrentLearningStep().content"></div>
                 <div class="step-actions">
                   <el-button type="primary" @click="completeCurrentStep">完成此步骤</el-button>
                   <el-button @click="reportDifficulty">遇到困难</el-button>
                   <el-button @click="askQuestion">提问</el-button>
                 </div>
               </div>
             </div>
             
             <!-- 学习反馈区域 -->
             <div class="feedback-section" v-if="showFeedbackForm">
               <h4><el-icon><Star /></el-icon> 学习反馈</h4>
               <el-form :model="learningFeedback" label-width="120px">
                 <el-form-item label="难度评价">
                   <el-rate v-model="learningFeedback.difficulty" :max="5" show-text :disabled="isAdjustingPlan" />
                 </el-form-item>
                 <el-form-item label="理解程度">
                   <el-rate v-model="learningFeedback.understanding" :max="5" show-text :disabled="isAdjustingPlan" />
                 </el-form-item>
                 <el-form-item label="遇到的问题">
                   <el-input 
                     v-model="learningFeedback.questions" 
                     type="textarea" 
                     :rows="3" 
                     placeholder="请描述您在学习过程中遇到的具体问题..."
                     :disabled="isAdjustingPlan"
                   />
                 </el-form-item>
                 <el-form-item label="改进建议">
                   <el-input 
                     v-model="learningFeedback.suggestions" 
                     type="textarea" 
                     :rows="2" 
                     placeholder="您希望如何改进学习计划？"
                     :disabled="isAdjustingPlan"
                   />
                 </el-form-item>
                 <el-form-item>
                   <el-checkbox v-model="learningFeedback.needHelp" :disabled="isAdjustingPlan">需要AI重新调整学习计划</el-checkbox>
                 </el-form-item>
                 <el-form-item>
                   <el-button type="primary" @click="submitFeedback" :disabled="isAdjustingPlan" :loading="isAdjustingPlan">
                     {{ isAdjustingPlan ? 'AI调整中...' : '提交反馈' }}
                   </el-button>
                   <el-button @click="cancelFeedback" :disabled="isAdjustingPlan">取消</el-button>
                 </el-form-item>
               </el-form>
             </div>
             
             <!-- 已完成步骤 -->
             <div class="completed-steps-section" v-if="currentLearningProgress.completedSteps.length > 0">
               <h4><el-icon><Medal /></el-icon> 已完成步骤</h4>
               <div class="completed-steps">
                 <div 
                   v-for="(step, index) in currentLearningProgress.completedSteps" 
                   :key="index" 
                   class="completed-step"
                 >
                   <el-icon class="step-icon"><Check /></el-icon>
                   <span class="step-title">{{ step.title }}</span>
                   <span class="step-time">{{ formatTime(step.completedAt) }}</span>
                 </div>
               </div>
             </div>
             
             <!-- 学习建议 -->
             <div class="suggestions-section" v-if="learningAISuggestions">
               <h4><el-icon><Tools /></el-icon> AI学习建议</h4>
               <div class="ai-suggestions" v-html="learningAISuggestions"></div>
             </div>
           </div>
         </div>
         
         <template #footer>
           <span class="dialog-footer">
             <el-button @click="pauseLearning" :disabled="isAdjustingPlan">暂停学习</el-button>
             <el-button type="warning" @click="adjustLearningPlan" :disabled="isAdjustingPlan">调整计划</el-button>
             <el-button type="danger" @click="endLearning" :disabled="isAdjustingPlan">结束学习</el-button>
           </span>
         </template>
       </el-dialog>
       
       <div class="graph-content">
      <div class="graph-main">
        <div ref="graphContainer" class="graph-canvas" :style="{ height: graphHeight + 'px' }"></div>
        
        <!-- 节点详情面板 -->
        <div v-if="selectedNode" class="node-detail-panel">
          <div class="panel-header">
            <h4>{{ selectedNode.label }}</h4>
            <el-button @click="closeNodeDetail" size="small" circle>
              <el-icon><Close /></el-icon>
            </el-button>
          </div>
          
          <div class="panel-content">
            <div class="node-info">
              <p><strong>类型:</strong> {{ getNodeTypeLabel(selectedNode.type) }}</p>
              <p><strong>难度:</strong> 
                <el-rate 
                  v-model="selectedNode.difficulty" 
                  disabled 
                  show-score
                  text-color="#ff9900"
                  score-template="{value}级"
                />
              </p>
              <p><strong>学习时长:</strong> {{ selectedNode.duration || '未知' }}</p>
              <p><strong>前置知识:</strong> {{ selectedNode.prerequisites?.join(', ') || '无' }}</p>
            </div>
            
            <div class="node-description">
              <h5>描述</h5>
              <p>{{ selectedNode.description || '暂无描述' }}</p>
            </div>
            
            <div class="learning-path">
              <h5>推荐学习路径</h5>
              <div v-if="recommendedPath.length > 0" class="path-list">
                <div 
                  v-for="(pathNode, index) in recommendedPath" 
                  :key="pathNode.id"
                  class="path-item"
                  :class="{ current: pathNode.id === selectedNode.id }"
                  @click="selectNodeById(pathNode.id)"
                >
                  <div class="path-step">{{ index + 1 }}</div>
                  <div class="path-content">
                    <div class="path-title">{{ pathNode.label }}</div>
                    <div class="path-meta">{{ pathNode.duration }} · {{ getNodeTypeLabel(pathNode.type) }}</div>
                  </div>
                  <div v-if="index < recommendedPath.length - 1" class="path-arrow">
                    <el-icon><ArrowRight /></el-icon>
                  </div>
                </div>
              </div>
              <div v-else class="no-path">
                <el-empty description="暂无推荐路径" :image-size="60" />
              </div>
            </div>
            
            <div class="action-buttons">
              <el-button type="primary" @click="startLearning(selectedNode)" style="width: 100%; margin-bottom: 10px;">
                <el-icon><VideoPlay /></el-icon>
                开始学习
              </el-button>
              <el-button @click="addToLearningPlan(selectedNode)" style="width: 100%;">
                <el-icon><Plus /></el-icon>
                加入学习计划
              </el-button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 学习进度面板 -->
      <div class="progress-panel">
        <h4>学习进度</h4>
        <div class="progress-stats">
          <div class="stat-item">
            <div class="stat-value">{{ userProgress.completed }}</div>
            <div class="stat-label">已完成</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ userProgress.inProgress }}</div>
            <div class="stat-label">学习中</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ userProgress.total }}</div>
            <div class="stat-label">总计</div>
          </div>
        </div>
        
        <div class="progress-chart">
          <el-progress 
            :percentage="progressPercentage" 
            :stroke-width="8"
            :show-text="false"
          />
          <div class="progress-text">{{ progressPercentage }}% 完成</div>
        </div>
        
        <div class="recommended-next">
          <h5>推荐下一步学习</h5>
          <div v-if="nextRecommendations.length > 0" class="recommendation-list">
            <div 
              v-for="rec in nextRecommendations" 
              :key="rec.id"
              class="recommendation-item"
              @click="selectNodeById(rec.id)"
            >
              <div class="rec-icon" :style="{ backgroundColor: getNodeColor(rec.type) }">
                <el-icon><Document /></el-icon>
              </div>
              <div class="rec-content">
                <div class="rec-title">{{ rec.label }}</div>
                <div class="rec-meta">{{ rec.duration }} · 匹配度 {{ rec.matchScore }}%</div>
              </div>
            </div>
          </div>
          <div v-else class="no-recommendations">
            <el-empty description="暂无推荐" :image-size="40" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Refresh, Close, ArrowRight, VideoPlay, Plus, Document, Search, Flag, List, Guide, Star, Tools, Medal, Check 
} from '@element-plus/icons-vue'
import * as d3 from 'd3'
import { KnowledgeGraphService } from '../services/knowledgeGraphService.js'
import { useKnowledgeStore } from '../stores/knowledgeStore.js'
import * as aiService from '../services/aiService.js'

// Props
const props = defineProps({
  knowledgeData: {
    type: Object,
    default: () => ({ nodes: [], edges: [] })
  },
  userLearningData: {
    type: Object,
    default: () => ({ completedNodes: [], currentNodes: [], preferences: {} })
  },
  height: {
    type: Number,
    default: 600
  }
})

// Emits
const emit = defineEmits(['node-selected', 'start-learning', 'add-to-plan'])

// Reactive data
const graphContainer = ref(null)
const selectedNode = ref(null)
const layoutMode = ref('force')
const graphHeight = ref(props.height)
const recommendedPath = ref([])
const nextRecommendations = ref([])

// 动态生成相关数据
const knowledgeStore = useKnowledgeStore()
const documentSelectorVisible = ref(false)
const selectedDocuments = ref([])
const documentSearchQuery = ref('')
const availableDocuments = ref([])
const isGenerating = ref(false)
const currentGraphSource = ref('默认知识图谱')

// 学习思路相关数据
const learningPlanDialogVisible = ref(false)
const currentLearningPlan = ref(null)
const selectedNodeForLearning = ref(null)

// 动态学习调整相关数据
const learningProgressDialogVisible = ref(false)
const currentLearningProgress = ref({
  nodeId: null,
  currentStep: 0,
  totalSteps: 0,
  completedSteps: [],
  difficulties: [],
  questions: [],
  timeSpent: 0,
  startTime: null
})
const learningFeedback = ref({
  difficulty: 3, // 1-5 难度评分
  understanding: 3, // 1-5 理解程度
  questions: '', // 遇到的问题
  suggestions: '', // 改进建议
  needHelp: false // 是否需要帮助
})

// 学习状态管理
const showFeedbackForm = ref(false)
const learningAISuggestions = ref('')
const learningSteps = ref([])
const learningTimer = ref(null)
const isAdjustingPlan = ref(false) // AI调整学习计划的加载状态

// D3 variables
let svg = null
let simulation = null
let nodes = ref([])
let links = ref([])

// 知识图谱服务
const knowledgeService = new KnowledgeGraphService()
const knowledgeData = ref({ nodes: [], edges: [] })
const userLearningData = ref({ completedNodes: [], currentNodes: [], preferences: {} })

// 用户进度数据
const userProgress = computed(() => {
  const completed = userLearningData.value.completedNodes?.length || 0
  const inProgress = userLearningData.value.currentNodes?.length || 0
  const total = knowledgeData.value.nodes?.length || 0
  return { completed, inProgress, total }
})

const progressPercentage = computed(() => {
  if (userProgress.value.total === 0) return 0
  return Math.round((userProgress.value.completed / userProgress.value.total) * 100)
})

// 监听数据变化
watch(() => knowledgeData.value, (newData) => {
  if (newData && newData.nodes && newData.edges) {
    initializeGraph()
  }
}, { deep: true })

watch(() => userLearningData.value, (newData) => {
  updateNodeStates()
  generateRecommendations()
}, { deep: true })

// 生命周期
onMounted(async () => {
  try {
    // 加载知识图谱数据
    knowledgeData.value = knowledgeService.getKnowledgeData()
    userLearningData.value = knowledgeService.getUserLearningData()
    
    nextTick(() => {
      initializeGraph()
      generateRecommendations()
    })
  } catch (error) {
    console.error('加载知识图谱数据失败:', error)
    ElMessage.error('加载知识图谱数据失败')
  }
})

onUnmounted(() => {
  if (simulation) {
    simulation.stop()
  }
})

// 初始化图谱
function initializeGraph() {
  if (!graphContainer.value || !knowledgeData.value.nodes) return
  
  // 清除现有内容
  d3.select(graphContainer.value).selectAll('*').remove()
  
  // 准备数据
  nodes.value = knowledgeData.value.nodes.map(node => ({
    ...node,
    x: Math.random() * 800,
    y: Math.random() * 600,
    fx: null,
    fy: null
  }))
  
  links.value = knowledgeData.value.edges.map(edge => ({
    ...edge,
    source: edge.source,
    target: edge.target
  }))
  
  // 创建SVG
  const container = d3.select(graphContainer.value)
  const width = container.node().clientWidth
  const height = graphHeight.value
  
  svg = container
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .call(d3.zoom()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform)
      })
    )
  
  const g = svg.append('g')
  
  // 创建箭头标记
  svg.append('defs').selectAll('marker')
    .data(['end'])
    .enter().append('marker')
    .attr('id', String)
    .attr('viewBox', '0 -5 10 10')
    .attr('refX', 20)
    .attr('refY', 0)
    .attr('markerWidth', 6)
    .attr('markerHeight', 6)
    .attr('orient', 'auto')
    .append('path')
    .attr('d', 'M0,-5L10,0L0,5')
    .attr('fill', '#999')
  
  // 创建连线
  const link = g.append('g')
    .attr('class', 'links')
    .selectAll('line')
    .data(links.value)
    .enter().append('line')
    .attr('stroke', '#999')
    .attr('stroke-opacity', 0.6)
    .attr('stroke-width', d => Math.sqrt(d.weight || 1))
    .attr('marker-end', 'url(#end)')
  
  // 创建节点
  const node = g.append('g')
    .attr('class', 'nodes')
    .selectAll('g')
    .data(nodes.value)
    .enter().append('g')
    .attr('class', 'node')
    .call(d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended)
    )
  
  // 添加节点圆圈
  node.append('circle')
    .attr('r', d => getNodeSize(d))
    .attr('fill', d => getNodeColor(d.type))
    .attr('stroke', d => getNodeBorderColor(d))
    .attr('stroke-width', d => getNodeBorderWidth(d))
    .on('click', (event, d) => {
      selectNode(d)
    })
    .on('mouseover', function(event, d) {
      d3.select(this).attr('stroke-width', 3)
      showTooltip(event, d)
    })
    .on('mouseout', function(event, d) {
      d3.select(this).attr('stroke-width', getNodeBorderWidth(d))
      hideTooltip()
    })
  
  // 添加节点标签
  node.append('text')
    .attr('dy', '.35em')
    .attr('text-anchor', 'middle')
    .attr('font-size', '12px')
    .attr('fill', '#333')
    .text(d => d.label.length > 8 ? d.label.substring(0, 8) + '...' : d.label)
  
  // 创建力导向模拟
  createSimulation(width, height)
  
  // 应用布局
  applyLayout()
  
  // 更新节点状态
  updateNodeStates()
}

// 创建力导向模拟
function createSimulation(width, height) {
  simulation = d3.forceSimulation(nodes.value)
    .force('link', d3.forceLink(links.value).id(d => d.id).distance(100))
    .force('charge', d3.forceManyBody().strength(-300))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .on('tick', ticked)
  
  function ticked() {
    svg.selectAll('.links line')
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y)
    
    svg.selectAll('.nodes g')
      .attr('transform', d => `translate(${d.x},${d.y})`)
  }
}

// 应用不同布局
function applyLayout() {
  if (!simulation) return
  
  switch (layoutMode.value) {
    case 'hierarchical':
      applyHierarchicalLayout()
      break
    case 'force':
      applyForceLayout()
      break
    case 'circular':
      applyCircularLayout()
      break
  }
}

// 层次布局
function applyHierarchicalLayout() {
  const width = svg.attr('width')
  const height = svg.attr('height')
  
  // 计算节点层级
  const levels = calculateNodeLevels()
  const maxLevel = Math.max(...Object.values(levels))
  
  nodes.value.forEach(node => {
    const level = levels[node.id] || 0
    node.fx = (width / (maxLevel + 1)) * (level + 1)
    node.fy = height / 2 + (Math.random() - 0.5) * 200
  })
  
  simulation.alpha(1).restart()
}

// 力导向布局
function applyForceLayout() {
  nodes.value.forEach(node => {
    node.fx = null
    node.fy = null
  })
  
  simulation.alpha(1).restart()
}

// 环形布局
function applyCircularLayout() {
  const width = svg.attr('width')
  const height = svg.attr('height')
  const centerX = width / 2
  const centerY = height / 2
  const radius = Math.min(width, height) / 3
  
  nodes.value.forEach((node, i) => {
    const angle = (2 * Math.PI * i) / nodes.value.length
    node.fx = centerX + radius * Math.cos(angle)
    node.fy = centerY + radius * Math.sin(angle)
  })
  
  simulation.alpha(1).restart()
}

// 计算节点层级
function calculateNodeLevels() {
  const levels = {}
  const visited = new Set()
  
  // 找到根节点（没有入边的节点）
  const inDegree = {}
  nodes.value.forEach(node => {
    inDegree[node.id] = 0
  })
  
  links.value.forEach(link => {
    inDegree[link.target.id || link.target]++
  })
  
  const roots = nodes.value.filter(node => inDegree[node.id] === 0)
  
  // BFS计算层级
  const queue = roots.map(node => ({ node, level: 0 }))
  
  while (queue.length > 0) {
    const { node, level } = queue.shift()
    
    if (visited.has(node.id)) continue
    visited.add(node.id)
    levels[node.id] = level
    
    // 找到子节点
    const children = links.value
      .filter(link => (link.source.id || link.source) === node.id)
      .map(link => nodes.value.find(n => n.id === (link.target.id || link.target)))
      .filter(child => child && !visited.has(child.id))
    
    children.forEach(child => {
      queue.push({ node: child, level: level + 1 })
    })
  }
  
  return levels
}

// 获取节点大小
function getNodeSize(node) {
  const baseSize = 15
  const difficultyMultiplier = (node.difficulty || 1) * 0.2
  return baseSize + difficultyMultiplier * 5
}

// 获取节点颜色
function getNodeColor(type) {
  const colors = {
    'theory': '#409EFF',
    'method': '#67C23A',
    'diagnosis': '#E6A23C',
    'case': '#F56C6C',
    'practice': '#909399',
    'assessment': '#906EFF'
  }
  return colors[type] || '#909399'
}

// 获取节点边框颜色
function getNodeBorderColor(node) {
  const completedNodes = userLearningData.value.completedNodes || []
  const currentNodes = userLearningData.value.currentNodes || []
  
  if (completedNodes.includes(node.id)) {
    return '#67C23A' // 绿色表示已完成
  } else if (currentNodes.includes(node.id)) {
    return '#E6A23C' // 橙色表示正在学习
  } else {
    return '#ddd' // 默认颜色
  }
}

// 获取节点边框宽度
function getNodeBorderWidth(node) {
  const completedNodes = userLearningData.value.completedNodes || []
  const currentNodes = userLearningData.value.currentNodes || []
  
  if (completedNodes.includes(node.id) || currentNodes.includes(node.id)) {
    return 3
  }
  return 1
}

// 获取节点类型标签
function getNodeTypeLabel(type) {
  const labels = {
    'theory': '基础理论',
    'method': '学习方法',
    'diagnosis': '认知诊断',
    'case': '案例分析',
    'practice': '实践练习',
    'assessment': '能力评估'
  }
  return labels[type] || type
}

// 更新节点状态
function updateNodeStates() {
  if (!svg) return
  
  svg.selectAll('.nodes circle')
    .attr('stroke', d => getNodeBorderColor(d))
    .attr('stroke-width', d => getNodeBorderWidth(d))
}

// 选择节点
function selectNode(node) {
  selectedNode.value = node
  generateLearningPath(node)
  emit('node-selected', node)
  
  // 高亮选中节点
  svg.selectAll('.nodes circle')
    .attr('stroke-width', d => d.id === node.id ? 4 : getNodeBorderWidth(d))
    .attr('stroke', d => d.id === node.id ? '#409EFF' : getNodeBorderColor(d))
}

// 通过ID选择节点
function selectNodeById(nodeId) {
  const node = nodes.value.find(n => n.id === nodeId)
  if (node) {
    selectNode(node)
  }
}

// 生成学习路径
function generateLearningPath(targetNode) {
  const completedNodes = userLearningData.value.completedNodes || []
  const path = []
  
  // 找到前置知识路径
  const prerequisites = findPrerequisites(targetNode.id)
  
  // 按难度和依赖关系排序
  const sortedPrereqs = prerequisites
    .filter(nodeId => !completedNodes.includes(nodeId))
    .map(nodeId => nodes.value.find(n => n.id === nodeId))
    .filter(node => node)
    .sort((a, b) => (a.difficulty || 1) - (b.difficulty || 1))
  
  path.push(...sortedPrereqs)
  
  // 添加目标节点
  if (!path.find(n => n.id === targetNode.id)) {
    path.push(targetNode)
  }
  
  // 添加后续推荐
  const nextNodes = findNextNodes(targetNode.id)
  const recommendedNext = nextNodes
    .map(nodeId => nodes.value.find(n => n.id === nodeId))
    .filter(node => node && !completedNodes.includes(node.id))
    .slice(0, 2)
  
  path.push(...recommendedNext)
  
  recommendedPath.value = path
}

// 查找前置知识
function findPrerequisites(nodeId, visited = new Set()) {
  if (visited.has(nodeId)) return []
  visited.add(nodeId)
  
  const prerequisites = []
  const incomingLinks = links.value.filter(link => 
    (link.target.id || link.target) === nodeId
  )
  
  incomingLinks.forEach(link => {
    const sourceId = link.source.id || link.source
    prerequisites.push(sourceId)
    prerequisites.push(...findPrerequisites(sourceId, visited))
  })
  
  return [...new Set(prerequisites)]
}

// 查找后续节点
function findNextNodes(nodeId) {
  const nextNodes = []
  const outgoingLinks = links.value.filter(link => 
    (link.source.id || link.source) === nodeId
  )
  
  outgoingLinks.forEach(link => {
    const targetId = link.target.id || link.target
    nextNodes.push(targetId)
  })
  
  return nextNodes
}

// 生成个性化推荐
function generateRecommendations() {
  const completedNodes = userLearningData.value.completedNodes || []
  const currentNodes = userLearningData.value.currentNodes || []
  const preferences = userLearningData.value.preferences || {}
  
  // 找到可以学习的节点（前置知识已完成）
  const availableNodes = nodes.value.filter(node => {
    if (completedNodes.includes(node.id) || currentNodes.includes(node.id)) {
      return false
    }
    
    const prerequisites = findPrerequisites(node.id)
    return prerequisites.every(prereqId => completedNodes.includes(prereqId))
  })
  
  // 根据用户偏好和学习历史计算匹配度
  const recommendations = availableNodes.map(node => {
    let score = 50 // 基础分数
    
    // 根据类型偏好调整分数
    if (preferences.preferredTypes && preferences.preferredTypes.includes(node.type)) {
      score += 20
    }
    
    // 根据难度偏好调整分数
    if (preferences.preferredDifficulty) {
      const diffDiff = Math.abs((node.difficulty || 1) - preferences.preferredDifficulty)
      score -= diffDiff * 10
    }
    
    // 根据学习历史调整分数
    const completedSimilarTypes = completedNodes
      .map(id => nodes.value.find(n => n.id === id))
      .filter(n => n && n.type === node.type)
      .length
    
    score += completedSimilarTypes * 5
    
    return {
      ...node,
      matchScore: Math.max(0, Math.min(100, Math.round(score)))
    }
  })
  
  // 排序并取前3个
  nextRecommendations.value = recommendations
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3)
}

// 设置布局模式
function setLayoutMode(mode) {
  layoutMode.value = mode
  applyLayout()
}

// 重置图谱
function resetGraph() {
  selectedNode.value = null
  recommendedPath.value = []
  if (simulation) {
    simulation.alpha(1).restart()
  }
}

// 关闭节点详情
function closeNodeDetail() {
  selectedNode.value = null
  
  // 重置节点高亮
  if (svg) {
    svg.selectAll('.nodes circle')
      .attr('stroke-width', d => getNodeBorderWidth(d))
      .attr('stroke', d => getNodeBorderColor(d))
  }
}

// 开始学习
async function startLearning(node) {
  try {
    // 显示加载提示
    const loadingMessage = ElMessage({
      message: '正在为您生成个性化学习思路...',
      type: 'info',
      duration: 0,
      showClose: false
    })
    
    // 生成学习思路
    const learningPlan = await generateLearningPlan(node)
    
    // 关闭加载提示
    loadingMessage.close()
    
    // 显示学习思路对话框
    showLearningPlanDialog(node, learningPlan)
    
    emit('start-learning', node)
  } catch (error) {
    console.error('生成学习思路失败:', error)
    ElMessage.error('生成学习思路失败，将使用默认学习方式')
    emit('start-learning', node)
  }
}

// 添加到学习计划
function addToLearningPlan(node) {
  emit('add-to-plan', node)
  ElMessage.success(`已添加到学习计划：${node.label}`)
}

// 拖拽事件
function dragstarted(event, d) {
  if (!event.active) simulation.alphaTarget(0.3).restart()
  d.fx = d.x
  d.fy = d.y
}

function dragged(event, d) {
  d.fx = event.x
  d.fy = event.y
}

function dragended(event, d) {
  if (!event.active) simulation.alphaTarget(0)
  d.fx = null
  d.fy = null
}

// 工具提示
function showTooltip(event, node) {
  // 可以在这里添加工具提示逻辑
}

function hideTooltip() {
  // 隐藏工具提示
}

// 动态生成知识图谱相关方法

// 显示文档选择器
async function showDocumentSelector() {
  try {
    // 加载可用文档
    availableDocuments.value = await knowledgeStore.getAllDocuments()
    documentSelectorVisible.value = true
  } catch (error) {
    console.error('加载文档列表失败:', error)
    ElMessage.error('加载文档列表失败')
  }
}

// 过滤文档
const filteredDocuments = computed(() => {
  if (!documentSearchQuery.value) {
    return availableDocuments.value
  }
  
  const query = documentSearchQuery.value.toLowerCase()
  return availableDocuments.value.filter(doc => 
    doc.title.toLowerCase().includes(query) ||
    doc.category.toLowerCase().includes(query) ||
    (doc.summary && doc.summary.toLowerCase().includes(query))
  )
})

// 清空选择
function clearSelection() {
  selectedDocuments.value = []
}

// 处理对话框关闭
function handleDialogClose(done) {
  if (isGenerating.value) {
    ElMessage.warning('正在生成知识图谱，请稍候...')
    return
  }
  done()
}

// 生成知识图谱
async function generateKnowledgeGraph() {
  if (selectedDocuments.value.length === 0) {
    ElMessage.warning('请至少选择一个文档')
    return
  }
  
  try {
    isGenerating.value = true
    ElMessage.info('正在分析文档并生成知识图谱，请稍候...')
    
    // 调用知识图谱服务生成动态图谱
    const generatedGraph = await knowledgeService.generateDynamicKnowledgeGraph(selectedDocuments.value)
    
    if (generatedGraph && generatedGraph.nodes && generatedGraph.nodes.length > 0) {
      // 更新知识图谱数据
      knowledgeData.value = generatedGraph
      
      // 更新图谱来源信息
      const selectedDocs = availableDocuments.value.filter(doc => 
        selectedDocuments.value.includes(doc.id)
      )
      currentGraphSource.value = `基于 ${selectedDocs.length} 个文档生成`
      
      // 重新初始化图谱
      nextTick(() => {
        initializeGraph()
        generateRecommendations()
      })
      
      ElMessage.success(`成功生成包含 ${generatedGraph.nodes.length} 个知识点的图谱`)
    } else {
      ElMessage.warning('生成的知识图谱为空，请检查文档内容')
    }
    
    // 关闭对话框
    documentSelectorVisible.value = false
    selectedDocuments.value = []
    
  } catch (error) {
    console.error('生成知识图谱失败:', error)
    ElMessage.error('生成知识图谱失败: ' + error.message)
  } finally {
    isGenerating.value = false
  }
}

// 重置为默认图谱
function resetToDefault() {
  ElMessageBox.confirm(
    '确定要恢复为默认知识图谱吗？当前的动态图谱将被替换。',
    '确认重置',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    try {
      // 重置为默认图谱
      const defaultGraph = knowledgeService.resetToDefaultKnowledgeGraph()
      knowledgeData.value = defaultGraph
      currentGraphSource.value = '默认知识图谱'
      
      // 重新初始化图谱
      nextTick(() => {
        initializeGraph()
        generateRecommendations()
      })
      
      ElMessage.success('已恢复为默认知识图谱')
    } catch (error) {
      console.error('重置图谱失败:', error)
      ElMessage.error('重置图谱失败')
    }
  }).catch(() => {
    // 用户取消
  })
}

// 生成学习思路
async function generateLearningPlan(node) {
  try {
    // 获取相关文档内容
    const relatedDocuments = await getRelatedDocuments(node)
    
    // 构建AI提示词
    const prompt = buildLearningPlanPrompt(node, relatedDocuments)
    
    // 调用AI服务生成学习思路
    const response = await aiService.sendMessageToAI(prompt)
    
    // 解析AI响应
    const learningPlan = parseLearningPlanResponse(response, relatedDocuments)
    
    return learningPlan
  } catch (error) {
    console.error('生成学习思路失败:', error)
    // 返回默认学习思路
    return generateDefaultLearningPlan(node)
  }
}

// 获取与节点相关的文档
async function getRelatedDocuments(node) {
  try {
    const allDocuments = await knowledgeStore.getAllDocuments()
    
    // 根据节点标签和描述搜索相关文档
    const searchTerms = [node.label, node.description, ...(node.keywords || [])]
    const relatedDocs = []
    
    for (const doc of allDocuments) {
      const content = doc.content || ''
      const title = doc.title || ''
      
      // 检查文档是否包含相关关键词
      const isRelated = searchTerms.some(term => 
        content.toLowerCase().includes(term.toLowerCase()) ||
        title.toLowerCase().includes(term.toLowerCase())
      )
      
      if (isRelated) {
        relatedDocs.push({
          id: doc.id,
          title: doc.title,
          content: content.substring(0, 2000), // 限制内容长度
          type: doc.type,
          summary: content.substring(0, 200) + '...'
        })
      }
    }
    
    return relatedDocs.slice(0, 5) // 最多返回5个相关文档
  } catch (error) {
    console.error('获取相关文档失败:', error)
    return []
  }
}

// 构建学习计划提示词
function buildLearningPlanPrompt(node, relatedDocuments) {
  const documentsContext = relatedDocuments.map(doc => 
    `文档标题: ${doc.title}\n文档内容摘要: ${doc.summary}`
  ).join('\n\n')
  
  return `请为知识点"${node.label}"生成详细的个性化学习思路。

知识点信息:
- 名称: ${node.label}
- 类型: ${getNodeTypeLabel(node.type)}
- 难度等级: ${node.difficulty}级
- 预计学习时长: ${node.duration}
- 描述: ${node.description || '无'}

相关知识库文档:
${documentsContext}

请基于以上信息，生成一个结构化的学习计划，包含以下部分（请用HTML格式返回，便于展示）:

1. 学习目标 (objectives): 明确学习完成后应该掌握的知识和技能
2. 前置知识检查 (prerequisites): 学习此知识点需要的基础知识（如果有）
3. 学习路径 (learningPath): 详细的学习步骤和顺序
4. 重点难点 (keyPoints): 需要特别注意的重点和难点
5. 实践建议 (practiceAdvice): 具体的练习和实践建议
6. 学习评估 (assessment): 如何检验学习效果

请确保学习计划:
- 结合提供的知识库文档内容
- 符合指定的难度等级
- 实用且可操作
- 个性化且有针对性

请以JSON格式返回，格式如下:
{
  "objectives": "<HTML格式的学习目标>",
  "prerequisites": "<HTML格式的前置知识>",
  "learningPath": "<HTML格式的学习路径>",
  "keyPoints": "<HTML格式的重点难点>",
  "practiceAdvice": "<HTML格式的实践建议>",
  "assessment": "<HTML格式的评估方式>"
}`
}

// 解析AI响应
function parseLearningPlanResponse(response, relatedDocuments) {
  try {
    // 确保response是字符串类型
    let responseText = ''
    if (typeof response === 'string') {
      responseText = response
    } else if (response && typeof response === 'object') {
      // 如果是对象，尝试获取文本内容
      responseText = response.content || response.message || response.text || JSON.stringify(response)
    } else {
      responseText = String(response || '')
    }
    
    // 尝试从响应中提取JSON
    const jsonMatch = responseText.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const planData = JSON.parse(jsonMatch[0])
      
      // 添加相关资源信息
      planData.resources = relatedDocuments.map(doc => ({
        id: doc.id,
        title: doc.title,
        summary: doc.summary,
        type: doc.type
      }))
      
      return planData
    }
  } catch (error) {
    console.error('解析AI响应失败:', error)
  }
  
  // 如果解析失败，返回基于响应文本的简单格式
  const safeResponseText = String(response || 'AI响应为空')
  return {
    objectives: `<p>${safeResponseText.substring(0, 500)}...</p>`,
    learningPath: '<p>请参考AI生成的详细内容进行学习。</p>',
    resources: relatedDocuments.map(doc => ({
      id: doc.id,
      title: doc.title,
      summary: doc.summary,
      type: doc.type
    }))
  }
}

// 生成默认学习思路
function generateDefaultLearningPlan(node) {
  return {
    objectives: `<ul><li>理解${node.label}的基本概念和原理</li><li>掌握${node.label}的实际应用方法</li><li>能够解决相关的实际问题</li></ul>`,
    prerequisites: '<p>建议先掌握相关的基础知识点。</p>',
    learningPath: `<ol><li>阅读相关理论资料</li><li>理解${node.label}的核心概念</li><li>学习实际应用案例</li><li>进行实践练习</li><li>总结和复习</li></ol>`,
    keyPoints: `<p>${node.label}是一个重要的知识点，需要重点关注其核心概念和实际应用。</p>`,
    practiceAdvice: '<p>建议通过实际项目或案例来加深理解，多做相关练习。</p>',
    assessment: '<p>通过实际应用和练习来检验学习效果，确保能够熟练运用所学知识。</p>',
    resources: []
  }
}

// 显示学习思路对话框
function showLearningPlanDialog(node, learningPlan) {
  selectedNodeForLearning.value = node
  currentLearningPlan.value = learningPlan
  learningPlanDialogVisible.value = true
}

// 处理学习思路对话框关闭
function handleLearningPlanDialogClose() {
  learningPlanDialogVisible.value = false
  selectedNodeForLearning.value = null
  currentLearningPlan.value = null
}

// 开始按计划学习
function startLearningWithPlan() {
  learningPlanDialogVisible.value = false
  emit('start-learning', selectedNodeForLearning.value)
  ElMessage.success(`开始学习：${selectedNodeForLearning.value.label}`)
}

// 查看资源详情
function viewResource(resource) {
  // 这里可以打开资源详情页面或弹窗
  ElMessageBox.alert(
    `文档类型: ${resource.type}\n\n内容摘要: ${resource.summary}`,
    resource.title,
    {
      confirmButtonText: '确定',
      type: 'info'
    }
  )
}

// 获取节点类型标签样式
function getNodeTypeTagType(type) {
  const typeMap = {
    'theory': 'primary',
    'method': 'success', 
    'diagnosis': 'warning',
    'case': 'danger',
    'practice': 'info',
    'assessment': 'warning'
  }
  return typeMap[type] || 'info'
}

// 开始智能学习
function startAdaptiveLearning() {
  if (!selectedNodeForLearning.value || !currentLearningPlan.value) {
    ElMessage.error('请先生成学习计划')
    return
  }
  
  // 初始化学习进度
  initializeLearningProgress()
  
  // 解析学习步骤
  parseLearningSteps()
  
  // 关闭学习计划对话框，打开进度跟踪对话框
  learningPlanDialogVisible.value = false
  learningProgressDialogVisible.value = true
  
  // 开始计时
  startLearningTimer()
  
  ElMessage.success('开始智能学习模式')
}

// 初始化学习进度
function initializeLearningProgress() {
  currentLearningProgress.value = {
    nodeId: selectedNodeForLearning.value.id,
    currentStep: 1,
    totalSteps: 0,
    completedSteps: [],
    difficulties: [],
    questions: [],
    timeSpent: 0,
    startTime: Date.now()
  }
}

// 解析学习步骤
function parseLearningSteps() {
  const plan = currentLearningPlan.value
  const steps = []
  
  // 从学习路径中提取步骤
  if (plan.learningPath) {
    const pathContent = plan.learningPath
    const stepMatches = pathContent.match(/<li>(.*?)<\/li>/g)
    
    if (stepMatches) {
      stepMatches.forEach((match, index) => {
        const content = match.replace(/<\/?li>/g, '')
        steps.push({
          id: index + 1,
          title: `步骤 ${index + 1}`,
          content: content,
          completed: false,
          difficulty: null,
          timeSpent: 0
        })
      })
    }
  }
  
  // 如果没有找到步骤，创建默认步骤
  if (steps.length === 0) {
    steps.push(
      {
        id: 1,
        title: '理解基本概念',
        content: plan.objectives || '学习基本概念和原理',
        completed: false
      },
      {
        id: 2,
        title: '掌握重点难点',
        content: plan.keyPoints || '重点学习核心知识点',
        completed: false
      },
      {
        id: 3,
        title: '实践应用',
        content: plan.practiceAdvice || '进行实践练习',
        completed: false
      },
      {
        id: 4,
        title: '自我评估',
        content: plan.assessment || '检验学习效果',
        completed: false
      }
    )
  }
  
  learningSteps.value = steps
  currentLearningProgress.value.totalSteps = steps.length
}

// 获取当前学习步骤
function getCurrentLearningStep() {
  const currentIndex = currentLearningProgress.value.currentStep - 1
  return learningSteps.value[currentIndex] || null
}

// 完成当前步骤
function completeCurrentStep() {
  const currentStep = getCurrentLearningStep()
  if (!currentStep) return
  
  // 标记步骤完成
  currentStep.completed = true
  currentStep.completedAt = Date.now()
  
  // 添加到已完成列表
  currentLearningProgress.value.completedSteps.push({
    ...currentStep,
    completedAt: Date.now()
  })
  
  // 移动到下一步
  if (currentLearningProgress.value.currentStep < currentLearningProgress.value.totalSteps) {
    currentLearningProgress.value.currentStep++
    ElMessage.success('步骤完成！进入下一步')
  } else {
    // 学习完成
    completeLearning()
  }
}

// 报告困难
function reportDifficulty() {
  showFeedbackForm.value = true
  learningFeedback.value.needHelp = true
  ElMessage.info('请填写遇到的困难，AI将为您调整学习计划')
}

// 提问
function askQuestion() {
  showFeedbackForm.value = true
  ElMessage.info('请在问题描述中详细说明您的疑问')
}

// 提交反馈
async function submitFeedback() {
  try {
    // 设置加载状态
    isAdjustingPlan.value = true
    
    // 显示等待提示
    const loadingMessage = ElMessage({
      message: 'AI正在分析您的反馈，调整学习计划中...',
      type: 'info',
      duration: 0,
      showClose: false
    })
    
    // 记录反馈
    const feedback = {
      ...learningFeedback.value,
      stepId: getCurrentLearningStep()?.id,
      timestamp: Date.now()
    }
    
    currentLearningProgress.value.difficulties.push(feedback)
    
    // 如果需要帮助，调用AI调整学习计划
    if (feedback.needHelp) {
      await adjustLearningPlanWithAI(feedback)
    }
    
    // 关闭加载提示
    loadingMessage.close()
    
    // 重置反馈表单
    resetFeedbackForm()
    showFeedbackForm.value = false
    
    ElMessage.success('反馈已提交，学习计划已优化')
  } catch (error) {
    console.error('提交反馈失败:', error)
    ElMessage.error('提交反馈失败，请重试')
  } finally {
    // 重置加载状态
    isAdjustingPlan.value = false
  }
}

// 使用AI调整学习计划
async function adjustLearningPlanWithAI(feedback) {
  try {
    const adjustmentPrompt = buildAdjustmentPrompt(feedback)
    const response = await aiService.sendMessageToAI(adjustmentPrompt)
    
    // 解析AI建议
    const suggestions = parseAISuggestions(response)
    learningAISuggestions.value = suggestions
    
  } catch (error) {
    console.error('AI调整失败:', error)
    learningAISuggestions.value = '<p>AI调整暂时不可用，请继续当前学习计划。</p>'
  }
}

// 构建调整提示词
function buildAdjustmentPrompt(feedback) {
  const currentStep = getCurrentLearningStep()
  const progress = currentLearningProgress.value
  
  return `用户在学习"${selectedNodeForLearning.value.label}"时遇到了困难，请帮助调整学习计划。\n\n当前学习情况:\n- 当前步骤: ${currentStep?.title}\n- 学习进度: ${progress.currentStep}/${progress.totalSteps}\n- 已学习时间: ${Math.round(progress.timeSpent / 60000)}分钟\n\n用户反馈:\n- 难度评价: ${feedback.difficulty}/5\n- 理解程度: ${feedback.understanding}/5\n- 遇到的问题: ${feedback.questions}\n- 改进建议: ${feedback.suggestions}\n\n请提供:\n1. 针对当前困难的具体解决建议\n2. 是否需要调整学习步骤或顺序\n3. 额外的学习资源推荐\n4. 降低难度的方法\n\n请以HTML格式返回建议，便于展示。`
}

// 解析AI建议
function parseAISuggestions(response) {
  let responseText = ''
  if (typeof response === 'string') {
    responseText = response
  } else if (response && typeof response === 'object') {
    responseText = response.content || response.message || response.text || JSON.stringify(response)
  } else {
    responseText = String(response || '')
  }
  
  return responseText || '<p>AI正在分析您的学习情况，请稍后再试。</p>'
}

// 取消反馈
function cancelFeedback() {
  resetFeedbackForm()
  showFeedbackForm.value = false
}

// 重置反馈表单
function resetFeedbackForm() {
  learningFeedback.value = {
    difficulty: 3,
    understanding: 3,
    questions: '',
    suggestions: '',
    needHelp: false
  }
}

// 开始学习计时器
function startLearningTimer() {
  if (learningTimer.value) {
    clearInterval(learningTimer.value)
  }
  
  learningTimer.value = setInterval(() => {
    if (currentLearningProgress.value.startTime) {
      currentLearningProgress.value.timeSpent = Date.now() - currentLearningProgress.value.startTime
    }
  }, 1000)
}

// 暂停学习
function pauseLearning() {
  if (learningTimer.value) {
    clearInterval(learningTimer.value)
    learningTimer.value = null
  }
  learningProgressDialogVisible.value = false
  ElMessage.info('学习已暂停，可随时继续')
}

// 调整学习计划
function adjustLearningPlan() {
  showFeedbackForm.value = true
  learningFeedback.value.needHelp = true
  ElMessage.info('请填写需要调整的内容')
}

// 结束学习
function endLearning() {
  ElMessageBox.confirm(
    '确定要结束当前学习吗？学习进度将被保存。',
    '确认结束',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    completeLearning()
  })
}

// 完成学习
function completeLearning() {
  if (learningTimer.value) {
    clearInterval(learningTimer.value)
    learningTimer.value = null
  }
  
  learningProgressDialogVisible.value = false
  
  const totalTime = Math.round(currentLearningProgress.value.timeSpent / 60000)
  const completedSteps = currentLearningProgress.value.completedSteps.length
  
  ElMessage.success(`学习完成！共完成${completedSteps}个步骤，用时${totalTime}分钟`)
  
  // 重置学习状态
  resetLearningState()
}

// 重置学习状态
function resetLearningState() {
  currentLearningProgress.value = {
    nodeId: null,
    currentStep: 0,
    totalSteps: 0,
    completedSteps: [],
    difficulties: [],
    questions: [],
    timeSpent: 0,
    startTime: null
  }
  learningSteps.value = []
  showFeedbackForm.value = false
  learningAISuggestions.value = ''
}

// 处理学习进度对话框关闭
function handleLearningProgressDialogClose() {
  pauseLearning()
}

// 格式化学习时间
function formatLearningTime(milliseconds) {
  const minutes = Math.floor(milliseconds / 60000)
  const seconds = Math.floor((milliseconds % 60000) / 1000)
  return `${minutes}分${seconds}秒`
}

// 格式化时间
function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString()
}
</script>

<style scoped>
.knowledge-graph-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.graph-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid var(--el-border-color-light);
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.header-left h3 {
  margin: 0 0 5px 0;
  color: var(--el-text-color-primary);
  font-size: 18px;
}

.header-left p {
  margin: 0;
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

.graph-content {
  display: flex;
  height: 100%;
}

.graph-main {
  flex: 1;
  position: relative;
}

.graph-canvas {
  width: 100%;
  border-right: 1px solid var(--el-border-color-light);
}

.node-detail-panel {
  position: absolute;
  top: 0;
  right: 0;
  width: 320px;
  height: 100%;
  background: white;
  border-left: 1px solid var(--el-border-color-light);
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid var(--el-border-color-light);
  background: var(--el-bg-color-page);
}

.panel-header h4 {
  margin: 0;
  color: var(--el-text-color-primary);
  font-size: 16px;
}

.panel-content {
  padding: 20px;
  height: calc(100% - 60px);
  overflow-y: auto;
}

.node-info {
  margin-bottom: 20px;
}

.node-info p {
  margin: 8px 0;
  font-size: 14px;
  color: var(--el-text-color-regular);
}

.node-description {
  margin-bottom: 20px;
}

.node-description h5 {
  margin: 0 0 10px 0;
  color: var(--el-text-color-primary);
  font-size: 14px;
}

/* 动态生成面板样式 */
.dynamic-generation-panel {
  padding: 15px 20px;
  background: var(--el-bg-color-page);
  border-bottom: 1px solid var(--el-border-color-light);
}

.dynamic-generation-panel .panel-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.panel-left {
  display: flex;
  align-items: center;
}

.panel-right .graph-source {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-light);
  padding: 4px 8px;
  border-radius: 4px;
}

/* 文档选择器样式 */
.document-selector {
  max-height: 500px;
}

.selector-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid var(--el-border-color-light);
}

.selection-info {
  font-size: 14px;
  color: var(--el-text-color-regular);
}

.document-list {
  max-height: 350px;
  overflow-y: auto;
}

.document-item {
  margin-bottom: 15px;
  padding: 15px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 6px;
  transition: all 0.3s ease;
}

.document-item:hover {
  border-color: var(--el-color-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.document-checkbox {
  width: 100%;
}

.document-info {
  margin-left: 10px;
}

.document-title {
  font-size: 16px;
  font-weight: 500;
  color: var(--el-text-color-primary);
  margin-bottom: 8px;
}

.document-meta {
  display: flex;
  gap: 15px;
  margin-bottom: 8px;
}

.document-category,
.document-size,
.document-date {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-light);
  padding: 2px 6px;
  border-radius: 3px;
}

.document-summary {
  font-size: 13px;
  color: var(--el-text-color-regular);
  line-height: 1.4;
  margin-top: 8px;
}

.no-documents {
  text-align: center;
  padding: 40px 20px;
}

.node-description p {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--el-text-color-regular);
}

.learning-path {
  margin-bottom: 20px;
}

.learning-path h5 {
  margin: 0 0 15px 0;
  color: var(--el-text-color-primary);
  font-size: 14px;
}

.path-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.path-item {
  display: flex;
  align-items: center;
  padding: 10px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.path-item:hover {
  border-color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}

.path-item.current {
  border-color: var(--el-color-primary);
  background: var(--el-color-primary-light-8);
}

.path-step {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--el-color-primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  margin-right: 10px;
  flex-shrink: 0;
}

.path-content {
  flex: 1;
}

.path-title {
  font-size: 13px;
  color: var(--el-text-color-primary);
  margin-bottom: 2px;
}

.path-meta {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.path-arrow {
  margin-left: 10px;
  color: var(--el-text-color-secondary);
}

.no-path {
  text-align: center;
  padding: 20px 0;
}

.action-buttons {
  margin-top: 20px;
}

.progress-panel {
  width: 280px;
  padding: 20px;
  border-left: 1px solid var(--el-border-color-light);
  background: var(--el-bg-color-page);
}

.progress-panel h4 {
  margin: 0 0 20px 0;
  color: var(--el-text-color-primary);
  font-size: 16px;
}

.progress-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: var(--el-color-primary);
  margin-bottom: 5px;
}

.stat-label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.progress-chart {
  margin-bottom: 30px;
}

.progress-text {
  text-align: center;
  margin-top: 10px;
  font-size: 14px;
  color: var(--el-text-color-regular);
}

.recommended-next h5 {
  margin: 0 0 15px 0;
  color: var(--el-text-color-primary);
  font-size: 14px;
}

.recommendation-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.recommendation-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.recommendation-item:hover {
  border-color: var(--el-color-primary);
  background: white;
}

.rec-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  flex-shrink: 0;
}

.rec-icon .el-icon {
  color: white;
  font-size: 14px;
}

.rec-content {
  flex: 1;
}

.rec-title {
  font-size: 13px;
  color: var(--el-text-color-primary);
  margin-bottom: 2px;
}

.rec-meta {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.no-recommendations {
  text-align: center;
  padding: 20px 0;
}

/* 学习思路对话框样式 */
.learning-plan-content {
  max-height: 70vh;
  overflow-y: auto;
}

.plan-header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e5e7eb;
}

.plan-header h3 {
  margin: 0 0 10px 0;
  color: #1f2937;
  font-size: 18px;
  font-weight: 600;
}

.node-basic-info {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.plan-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.plan-section {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
}

.plan-section h4 {
  margin: 0 0 12px 0;
  color: #374151;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.plan-section h4 .el-icon {
  color: #3b82f6;
}

.section-content {
  color: #4b5563;
  line-height: 1.6;
}

.section-content ul,
.section-content ol {
  margin: 8px 0;
  padding-left: 20px;
}

.section-content li {
  margin: 4px 0;
}

.section-content p {
  margin: 8px 0;
}

.resource-item {
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 8px;
}

.resource-title {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.resource-summary {
  color: #6b7280;
  font-size: 14px;
  margin-bottom: 8px;
  line-height: 1.4;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .node-detail-panel {
    width: 280px;
  }
  
  .progress-panel {
    width: 240px;
  }
}

@media (max-width: 992px) {
  .graph-content {
    flex-direction: column;
  }
  
  .node-detail-panel {
    position: static;
    width: 100%;
    height: auto;
    border-left: none;
    border-top: 1px solid var(--el-border-color-light);
  }
  
  .progress-panel {
    width: 100%;
    border-left: none;
    border-top: 1px solid var(--el-border-color-light);
  }
}
</style>
// 知识图谱服务
import { ref } from 'vue'
import { generateKnowledgeGraphFromDocuments } from './aiService'
import { useKnowledgeStore } from '../stores/knowledgeStore'

// 模拟知识图谱数据
const mockKnowledgeData = {
  nodes: [
    {
      id: 'math-basic',
      label: '数学基础',
      type: 'theory',
      difficulty: 1,
      duration: '2小时',
      description: '数学的基本概念、运算规则和基础理论，为后续学习奠定基础。',
      prerequisites: []
    },
    {
      id: 'algebra',
      label: '代数',
      type: 'theory',
      difficulty: 2,
      duration: '4小时',
      description: '代数运算、方程求解、函数概念等代数基础知识。',
      prerequisites: ['math-basic']
    },
    {
      id: 'geometry',
      label: '几何',
      type: 'theory',
      difficulty: 2,
      duration: '3小时',
      description: '平面几何、立体几何的基本概念和定理。',
      prerequisites: ['math-basic']
    },
    {
      id: 'calculus',
      label: '微积分',
      type: 'theory',
      difficulty: 4,
      duration: '8小时',
      description: '极限、导数、积分等微积分基础理论和应用。',
      prerequisites: ['algebra']
    },
    {
      id: 'linear-algebra',
      label: '线性代数',
      type: 'theory',
      difficulty: 3,
      duration: '6小时',
      description: '向量、矩阵、线性变换等线性代数基础。',
      prerequisites: ['algebra']
    },
    {
      id: 'statistics',
      label: '统计学',
      type: 'theory',
      difficulty: 3,
      duration: '5小时',
      description: '概率论、统计推断、数据分析等统计学基础。',
      prerequisites: ['algebra']
    },
    {
      id: 'programming-basic',
      label: '编程基础',
      type: 'method',
      difficulty: 2,
      duration: '6小时',
      description: '编程语言基础语法、变量、控制结构等基本概念。',
      prerequisites: ['math-basic']
    },
    {
      id: 'data-structures',
      label: '数据结构',
      type: 'method',
      difficulty: 3,
      duration: '8小时',
      description: '数组、链表、栈、队列、树等数据结构的概念和应用。',
      prerequisites: ['programming-basic']
    },
    {
      id: 'algorithms',
      label: '算法',
      type: 'method',
      difficulty: 4,
      duration: '10小时',
      description: '排序、搜索、动态规划等算法设计和分析。',
      prerequisites: ['data-structures', 'math-basic']
    },
    {
      id: 'machine-learning',
      label: '机器学习',
      type: 'method',
      difficulty: 5,
      duration: '15小时',
      description: '监督学习、无监督学习、深度学习等机器学习方法。',
      prerequisites: ['linear-algebra', 'statistics', 'programming-basic']
    },
    {
      id: 'learning-strategies',
      label: '学习策略',
      type: 'method',
      difficulty: 1,
      duration: '2小时',
      description: '有效的学习方法、记忆技巧、时间管理等学习策略。',
      prerequisites: []
    },
    {
      id: 'cognitive-assessment',
      label: '认知评估',
      type: 'diagnosis',
      difficulty: 2,
      duration: '3小时',
      description: '认知能力测试、学习风格评估、知识掌握程度诊断。',
      prerequisites: ['learning-strategies']
    },
    {
      id: 'problem-solving',
      label: '问题解决',
      type: 'practice',
      difficulty: 3,
      duration: '4小时',
      description: '问题分析、解决方案设计、批判性思维等问题解决技能。',
      prerequisites: ['learning-strategies']
    },
    {
      id: 'project-practice',
      label: '项目实践',
      type: 'practice',
      difficulty: 4,
      duration: '12小时',
      description: '综合运用所学知识完成实际项目，提升实践能力。',
      prerequisites: ['algorithms', 'problem-solving']
    },
    {
      id: 'final-assessment',
      label: '综合评估',
      type: 'assessment',
      difficulty: 3,
      duration: '2小时',
      description: '综合评估学习成果，检验知识掌握程度和应用能力。',
      prerequisites: ['project-practice', 'cognitive-assessment']
    }
  ],
  edges: [
    { source: 'math-basic', target: 'algebra', weight: 1, type: 'prerequisite' },
    { source: 'math-basic', target: 'geometry', weight: 1, type: 'prerequisite' },
    { source: 'algebra', target: 'calculus', weight: 1, type: 'prerequisite' },
    { source: 'algebra', target: 'linear-algebra', weight: 1, type: 'prerequisite' },
    { source: 'algebra', target: 'statistics', weight: 1, type: 'prerequisite' },
    { source: 'math-basic', target: 'programming-basic', weight: 0.5, type: 'related' },
    { source: 'programming-basic', target: 'data-structures', weight: 1, type: 'prerequisite' },
    { source: 'data-structures', target: 'algorithms', weight: 1, type: 'prerequisite' },
    { source: 'math-basic', target: 'algorithms', weight: 0.5, type: 'related' },
    { source: 'linear-algebra', target: 'machine-learning', weight: 1, type: 'prerequisite' },
    { source: 'statistics', target: 'machine-learning', weight: 1, type: 'prerequisite' },
    { source: 'programming-basic', target: 'machine-learning', weight: 1, type: 'prerequisite' },
    { source: 'learning-strategies', target: 'cognitive-assessment', weight: 1, type: 'prerequisite' },
    { source: 'learning-strategies', target: 'problem-solving', weight: 1, type: 'prerequisite' },
    { source: 'algorithms', target: 'project-practice', weight: 1, type: 'prerequisite' },
    { source: 'problem-solving', target: 'project-practice', weight: 1, type: 'prerequisite' },
    { source: 'project-practice', target: 'final-assessment', weight: 1, type: 'prerequisite' },
    { source: 'cognitive-assessment', target: 'final-assessment', weight: 1, type: 'prerequisite' },
    // 添加一些相关性连接
    { source: 'geometry', target: 'linear-algebra', weight: 0.3, type: 'related' },
    { source: 'calculus', target: 'machine-learning', weight: 0.4, type: 'related' },
    { source: 'statistics', target: 'cognitive-assessment', weight: 0.3, type: 'related' }
  ]
}

// 模拟用户学习数据
const mockUserLearningData = {
  completedNodes: ['math-basic', 'learning-strategies'],
  currentNodes: ['algebra', 'programming-basic'],
  preferences: {
    preferredTypes: ['theory', 'method'],
    preferredDifficulty: 2,
    learningStyle: 'visual',
    timePreference: 'morning'
  },
  learningHistory: [
    {
      nodeId: 'math-basic',
      startTime: '2024-01-01T09:00:00Z',
      endTime: '2024-01-01T11:00:00Z',
      score: 85,
      timeSpent: 120 // 分钟
    },
    {
      nodeId: 'learning-strategies',
      startTime: '2024-01-02T10:00:00Z',
      endTime: '2024-01-02T12:00:00Z',
      score: 92,
      timeSpent: 120
    }
  ],
  learningPlan: [
    {
      nodeId: 'algebra',
      scheduledDate: '2024-01-03',
      priority: 1
    },
    {
      nodeId: 'geometry',
      scheduledDate: '2024-01-04',
      priority: 2
    }
  ]
}

// 知识图谱服务类
class KnowledgeGraphService {
  constructor() {
    this.knowledgeData = ref(mockKnowledgeData)
    this.userLearningData = ref(mockUserLearningData)
  }

  // 获取知识图谱数据
  getKnowledgeData() {
    return this.knowledgeData.value
  }

  // 获取用户学习数据
  getUserLearningData() {
    return this.userLearningData.value
  }

  // 更新用户学习进度
  updateUserProgress(nodeId, status) {
    const userData = this.userLearningData.value
    
    if (status === 'completed') {
      // 从当前学习中移除
      const currentIndex = userData.currentNodes.indexOf(nodeId)
      if (currentIndex > -1) {
        userData.currentNodes.splice(currentIndex, 1)
      }
      
      // 添加到已完成
      if (!userData.completedNodes.includes(nodeId)) {
        userData.completedNodes.push(nodeId)
      }
    } else if (status === 'current') {
      // 添加到当前学习
      if (!userData.currentNodes.includes(nodeId) && !userData.completedNodes.includes(nodeId)) {
        userData.currentNodes.push(nodeId)
      }
    }
  }

  // 添加学习记录
  addLearningRecord(record) {
    this.userLearningData.value.learningHistory.push({
      ...record,
      timestamp: new Date().toISOString()
    })
  }

  // 添加到学习计划
  addToLearningPlan(nodeId, scheduledDate = null, priority = null) {
    const plan = this.userLearningData.value.learningPlan
    const existingIndex = plan.findIndex(item => item.nodeId === nodeId)
    
    if (existingIndex > -1) {
      // 更新现有计划
      if (scheduledDate) plan[existingIndex].scheduledDate = scheduledDate
      if (priority) plan[existingIndex].priority = priority
    } else {
      // 添加新计划
      plan.push({
        nodeId,
        scheduledDate: scheduledDate || this.getNextAvailableDate(),
        priority: priority || plan.length + 1
      })
    }
  }

  // 获取下一个可用日期
  getNextAvailableDate() {
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(today.getDate() + 1)
    return tomorrow.toISOString().split('T')[0]
  }

  // 获取推荐学习路径
  getRecommendedPath(targetNodeId) {
    const knowledgeData = this.knowledgeData.value
    const userData = this.userLearningData.value
    
    // 使用图算法计算最优学习路径
    const path = this.calculateOptimalPath(targetNodeId, knowledgeData, userData)
    return path
  }

  // 从文档生成动态知识图谱
  async generateDynamicKnowledgeGraph(selectedDocuments = []) {
    try {
      console.log('开始生成动态知识图谱...', selectedDocuments)
      
      const knowledgeStore = useKnowledgeStore()
      
      // 获取选中的文档
      let documents = []
      if (selectedDocuments.length > 0) {
        // 根据ID获取指定文档
        for (const docId of selectedDocuments) {
          const doc = await knowledgeStore.getDocumentById(docId)
          if (doc) {
            documents.push(doc)
          }
        }
      } else {
        // 如果没有指定文档，获取所有文档
        documents = await knowledgeStore.getAllDocuments()
      }
      
      if (documents.length === 0) {
        console.warn('没有找到可用的文档')
        return this.knowledgeData.value // 返回默认数据
      }
      
      console.log(`找到 ${documents.length} 个文档，开始AI分析...`)
      
      // 调用AI服务生成知识图谱
      const generatedGraph = await generateKnowledgeGraphFromDocuments(documents)
      
      // 更新当前知识图谱数据
      this.knowledgeData.value = {
        nodes: generatedGraph.nodes || [],
        edges: generatedGraph.edges || []
      }
      
      console.log('动态知识图谱生成完成:', this.knowledgeData.value)
      return this.knowledgeData.value
      
    } catch (error) {
      console.error('生成动态知识图谱失败:', error)
      // 返回默认的知识图谱数据
      return this.knowledgeData.value
    }
  }

  // 重置为默认知识图谱
  resetToDefaultKnowledgeGraph() {
    this.knowledgeData.value = mockKnowledgeData
    return this.knowledgeData.value
  }

  // 计算最优学习路径
  calculateOptimalPath(targetNodeId, knowledgeData, userData) {
    const { nodes, edges } = knowledgeData
    const { completedNodes, preferences } = userData
    
    // 构建图的邻接表
    const graph = {}
    nodes.forEach(node => {
      graph[node.id] = []
    })
    
    edges.forEach(edge => {
      if (edge.type === 'prerequisite') {
        graph[edge.source].push({
          target: edge.target,
          weight: edge.weight || 1
        })
      }
    })
    
    // 使用修改的Dijkstra算法，考虑用户偏好
    const distances = {}
    const previous = {}
    const unvisited = new Set()
    
    nodes.forEach(node => {
      distances[node.id] = Infinity
      previous[node.id] = null
      unvisited.add(node.id)
    })
    
    // 已完成的节点距离为0
    completedNodes.forEach(nodeId => {
      distances[nodeId] = 0
    })
    
    while (unvisited.size > 0) {
      // 找到距离最小的未访问节点
      let current = null
      let minDistance = Infinity
      
      for (const nodeId of unvisited) {
        if (distances[nodeId] < minDistance) {
          minDistance = distances[nodeId]
          current = nodeId
        }
      }
      
      if (current === null || distances[current] === Infinity) break
      
      unvisited.delete(current)
      
      // 更新邻居节点的距离
      if (graph[current]) {
        graph[current].forEach(neighbor => {
          if (unvisited.has(neighbor.target)) {
            const node = nodes.find(n => n.id === neighbor.target)
            let weight = neighbor.weight
            
            // 根据用户偏好调整权重
            if (preferences.preferredTypes && !preferences.preferredTypes.includes(node.type)) {
              weight *= 1.5 // 增加不喜欢类型的权重
            }
            
            if (preferences.preferredDifficulty) {
              const difficultyDiff = Math.abs(node.difficulty - preferences.preferredDifficulty)
              weight *= (1 + difficultyDiff * 0.2)
            }
            
            const newDistance = distances[current] + weight
            
            if (newDistance < distances[neighbor.target]) {
              distances[neighbor.target] = newDistance
              previous[neighbor.target] = current
            }
          }
        })
      }
    }
    
    // 重构路径
    const path = []
    let current = targetNodeId
    
    while (current !== null) {
      const node = nodes.find(n => n.id === current)
      if (node) {
        path.unshift(node)
      }
      current = previous[current]
    }
    
    // 过滤掉已完成的节点（除了起点）
    return path.filter((node, index) => {
      return index === 0 || !completedNodes.includes(node.id)
    })
  }

  // 获取个性化推荐
  getPersonalizedRecommendations(limit = 5) {
    const knowledgeData = this.knowledgeData.value
    const userData = this.userLearningData.value
    const { nodes } = knowledgeData
    const { completedNodes, currentNodes, preferences, learningHistory } = userData
    
    // 找到可以学习的节点
    const availableNodes = nodes.filter(node => {
      // 排除已完成和正在学习的节点
      if (completedNodes.includes(node.id) || currentNodes.includes(node.id)) {
        return false
      }
      
      // 检查前置条件
      const prerequisites = node.prerequisites || []
      return prerequisites.every(prereq => completedNodes.includes(prereq))
    })
    
    // 计算推荐分数
    const recommendations = availableNodes.map(node => {
      let score = 50 // 基础分数
      
      // 类型偏好
      if (preferences.preferredTypes && preferences.preferredTypes.includes(node.type)) {
        score += 20
      }
      
      // 难度偏好
      if (preferences.preferredDifficulty) {
        const difficultyDiff = Math.abs(node.difficulty - preferences.preferredDifficulty)
        score -= difficultyDiff * 5
      }
      
      // 学习历史分析
      const similarTypeHistory = learningHistory.filter(record => {
        const historyNode = nodes.find(n => n.id === record.nodeId)
        return historyNode && historyNode.type === node.type
      })
      
      if (similarTypeHistory.length > 0) {
        const avgScore = similarTypeHistory.reduce((sum, record) => sum + record.score, 0) / similarTypeHistory.length
        if (avgScore > 80) {
          score += 15 // 在相似类型上表现良好
        }
      }
      
      // 时间偏好（简化处理）
      const estimatedMinutes = parseInt(node.duration) * 60 || 120
      if (preferences.timePreference === 'short' && estimatedMinutes <= 120) {
        score += 10
      } else if (preferences.timePreference === 'long' && estimatedMinutes > 240) {
        score += 10
      }
      
      return {
        ...node,
        recommendationScore: Math.max(0, Math.min(100, score)),
        estimatedTime: estimatedMinutes
      }
    })
    
    // 排序并返回前N个
    return recommendations
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, limit)
  }

  // 更新用户偏好
  updateUserPreferences(newPreferences) {
    Object.assign(this.userLearningData.value.preferences, newPreferences)
  }

  // 获取学习统计
  getLearningStatistics() {
    const userData = this.userLearningData.value
    const knowledgeData = this.knowledgeData.value
    
    const totalNodes = knowledgeData.nodes.length
    const completedNodes = userData.completedNodes.length
    const currentNodes = userData.currentNodes.length
    const totalTimeSpent = userData.learningHistory.reduce((sum, record) => sum + record.timeSpent, 0)
    const averageScore = userData.learningHistory.length > 0 
      ? userData.learningHistory.reduce((sum, record) => sum + record.score, 0) / userData.learningHistory.length
      : 0
    
    // 按类型统计
    const typeStats = {}
    knowledgeData.nodes.forEach(node => {
      if (!typeStats[node.type]) {
        typeStats[node.type] = { total: 0, completed: 0 }
      }
      typeStats[node.type].total++
      if (userData.completedNodes.includes(node.id)) {
        typeStats[node.type].completed++
      }
    })
    
    return {
      totalNodes,
      completedNodes,
      currentNodes,
      progressPercentage: Math.round((completedNodes / totalNodes) * 100),
      totalTimeSpent, // 分钟
      averageScore: Math.round(averageScore),
      typeStats,
      recentActivity: userData.learningHistory.slice(-5).reverse()
    }
  }

  // 搜索知识节点
  searchNodes(query, filters = {}) {
    const { nodes } = this.knowledgeData.value
    let results = nodes
    
    // 文本搜索
    if (query && query.trim()) {
      const searchTerm = query.toLowerCase()
      results = results.filter(node => 
        node.label.toLowerCase().includes(searchTerm) ||
        node.description.toLowerCase().includes(searchTerm)
      )
    }
    
    // 类型过滤
    if (filters.types && filters.types.length > 0) {
      results = results.filter(node => filters.types.includes(node.type))
    }
    
    // 难度过滤
    if (filters.minDifficulty !== undefined) {
      results = results.filter(node => node.difficulty >= filters.minDifficulty)
    }
    if (filters.maxDifficulty !== undefined) {
      results = results.filter(node => node.difficulty <= filters.maxDifficulty)
    }
    
    // 状态过滤
    if (filters.status) {
      const { completedNodes, currentNodes } = this.userLearningData.value
      switch (filters.status) {
        case 'completed':
          results = results.filter(node => completedNodes.includes(node.id))
          break
        case 'current':
          results = results.filter(node => currentNodes.includes(node.id))
          break
        case 'available':
          results = results.filter(node => {
            if (completedNodes.includes(node.id) || currentNodes.includes(node.id)) {
              return false
            }
            const prerequisites = node.prerequisites || []
            return prerequisites.every(prereq => completedNodes.includes(prereq))
          })
          break
        case 'locked':
          results = results.filter(node => {
            if (completedNodes.includes(node.id) || currentNodes.includes(node.id)) {
              return false
            }
            const prerequisites = node.prerequisites || []
            return !prerequisites.every(prereq => completedNodes.includes(prereq))
          })
          break
      }
    }
    
    return results
  }
}

// 创建服务实例
const knowledgeGraphService = new KnowledgeGraphService()

export default knowledgeGraphService

// 导出服务类供其他地方使用
export { KnowledgeGraphService }
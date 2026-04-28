/**
 * 学习日志诊断服务 - 用于分析学习过程中的问题并提供改进建议
 */
import aiService from './aiService'
import analyticsService from './analyticsService'
import { v4 as uuidv4 } from 'uuid'

/**
 * 分析学习日志
 * @param {Object} logData - 包含学习阶段、日志类型、日志内容的对象
 * @returns {Promise<Object>} - 返回结构化的改进建议
 */
export async function analyzeLearningLog(logData) {
  try {
    console.log('开始分析学习日志:', logData.logType);
    
    // 构建分析提示语
    const analysisPrompt = buildAnalysisPrompt(logData);
    
    // 通过AI服务发送分析请求
    const response = await callAIForLogAnalysis(analysisPrompt);
    
    // 解析AI回复，转换为结构化数据
    const analysisResult = parseAIResponse(response);
    
    // 记录分析请求用于统计
    await analyticsService.trackLogAnalysis(logData, analysisResult);
    
    console.log('日志分析完成，发现问题数:', analysisResult.issues?.length || 0);
    return analysisResult;
  } catch (error) {
    console.error('日志分析失败:', error);
    throw new Error('日志分析过程中出现错误，请稍后再试');
  }
}

/**
 * 构建日志分析提示语
 * @param {Object} logData - 日志数据对象
 * @returns {String} - 分析提示语
 */
function buildAnalysisPrompt(logData) {
  // 根据设备类型和日志类型构建专业的提示语
  const deviceTypeText = getDeviceTypeText(logData.deviceType);
  const logTypeText = getLogTypeText(logData.logType);
  
  return `你是一位专业的学习导师和教育专家，现在需要分析以下${deviceTypeText}学习者的${logTypeText}记录内容。
请详细分析学习日志，查找可能存在的学习问题，特别是知识理解困难、学习方法不当、进度滞后等常见学习障碍。

学习日志内容:
\`\`\`
${logData.logContent}
\`\`\`

请根据以上学习记录：
1. 确定学习状态和问题程度（良好、需要关注或严重困难）
2. 提供学习问题的清晰摘要
3. 分析每个发现的学习问题，包括:
   - 问题描述
   - 根本原因分析
   - 具体的改进建议和学习策略
   - 解决方案的详细说明
   - 验证学习效果的方法和评估标准

请以JSON格式返回分析结果，格式如下:
\`\`\`json
{
  "severity": "info|warning|critical",
  "summary": "学习问题概述",
  "issues": [
    {
      "title": "学习问题标题",
      "description": "详细描述",
      "rootCause": "根本原因",
      "suggestions": ["改进建议1", "学习策略2"],
      "solution": "解决方案详细说明",
      "verification": "效果验证方法说明",
      "assessmentMethods": ["评估方法1", "检验标准2"]
    }
  ],
  "rawDetails": "完整的诊断详情"
}
\`\`\`

请确保返回的是有效的JSON格式，不要包含额外的文本说明。`;
}

/**
 * 获取学习阶段文本
 * @param {String} deviceType - 学习阶段代码
 * @returns {String} - 学习阶段描述文本
 */
function getDeviceTypeText(deviceType) {
  switch (deviceType) {
    case 'basic':
      return '基础学习阶段';
    case 'advanced':
      return '进阶学习阶段';
    case 'professional':
      return '专业深化阶段';
    case 'other':
      return '其他阶段';
    default:
      return '学习阶段';
  }
}

/**
 * 获取学习日志类型文本
 * @param {String} logType - 学习日志类型代码
 * @returns {String} - 学习日志类型描述文本
 */
function getLogTypeText(logType) {
  switch (logType) {
    case 'learning_error':
      return '学习错误日志';
    case 'learning_progress':
      return '学习进度记录';
    case 'practice_analysis':
      return '练习错误分析';
    case 'knowledge_gap':
      return '知识盲点记录';
    case 'other':
      return '学习日志';
    default:
      return '学习日志';
  }
}

/**
 * 调用AI服务进行学习日志诊断
 * @param {String} prompt - 诊断提示语
 * @returns {Object} - AI回复内容
 */
async function callAIForLogAnalysis(prompt) {
  try {
    // 构建提交到AI服务的内容
    const history = []; // 无需历史记录，每次都是独立的诊断
    
    // 使用现有的AI服务发送消息
    const aiResponse = await aiService.sendMessageToAI(prompt, history, []);
    
    return aiResponse;
  } catch (error) {
    console.error('调用AI服务进行学习日志诊断失败:', error);
    throw error;
  }
}

/**
 * 解析AI回复，提取JSON数据
 * @param {Object} aiResponse - AI回复内容
 * @returns {Object} - 结构化的诊断结果
 */
function parseAIResponse(aiResponse) {
  try {
    const content = aiResponse.content || '';
    
    // 提取JSON内容
    const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
    
    if (jsonMatch && jsonMatch[1]) {
      // 成功提取到JSON
      const jsonStr = jsonMatch[1];
      const analysisResult = JSON.parse(jsonStr);
      
      return {
        ...analysisResult,
        id: uuidv4()  // 添加唯一ID，便于引用
      };
    } else {
      // 尝试从全文中解析JSON
      const possibleJson = content.trim();
      try {
        const analysisResult = JSON.parse(possibleJson);
        return {
          ...analysisResult,
          id: uuidv4()
        };
      } catch (jsonError) {
        console.error('无法从AI回复中解析JSON:', jsonError);
        
        // 构建一个基本的错误结果
        return {
          id: uuidv4(),
          severity: 'warning',
          summary: '无法解析诊断结果，但原始诊断内容已保存',
          issues: [],
          rawDetails: content
        };
      }
    }
  } catch (error) {
    console.error('解析AI回复失败:', error);
    return {
      id: uuidv4(),
      severity: 'warning',
      summary: '诊断过程出错，请查看原始详情或重试',
      issues: [],
      rawDetails: aiResponse.content || '无内容'
    };
  }
}

/**
 * 格式化诊断结果为Markdown格式(用于聊天窗口展示)
 * @param {Object} analysisResult - 诊断结果对象
 * @returns {String} - Markdown格式的文本
 */
export function formatAnalysisToMarkdown(analysisResult) {
  if (!analysisResult) {
    return '诊断结果为空，请重新诊断';
  }
  
  let markdown = `## 学习日志诊断结果\n\n`;
  
  // 添加严重程度和摘要
  const severityMap = {
    'info': '✅ 学习状态良好',
    'warning': '⚠️ 发现学习困难点',
    'critical': '❌ 发现严重学习问题'
  };
  
  markdown += `**${severityMap[analysisResult.severity] || '诊断完成'}**\n\n`;
  markdown += `### 摘要\n${analysisResult.summary || '无摘要信息'}\n\n`;
  
  // 添加发现的学习问题
  if (analysisResult.issues && analysisResult.issues.length > 0) {
    markdown += `### 发现的学习问题\n\n`;
    
    analysisResult.issues.forEach((issue, index) => {
      markdown += `#### ${index + 1}. ${issue.title}\n\n`;
      markdown += `**问题描述**：${issue.description}\n\n`;
      markdown += `**根本原因**：${issue.rootCause}\n\n`;
      
      // 添加改进建议
      if (issue.suggestions && issue.suggestions.length > 0) {
      markdown += `**改进建议**：\n\`\`\`\n${issue.suggestions.join('\n')}\n\`\`\`\n\n`;
      }
      
      markdown += `**学习策略**：${issue.solution}\n\n`;
      
      // 添加效果验证方法
      markdown += `**效果验证方法**：${issue.verification}\n\n`;
      
      if (issue.assessmentMethods && issue.assessmentMethods.length > 0) {
      markdown += `**评估方法**：\n\`\`\`\n${issue.assessmentMethods.join('\n')}\n\`\`\`\n\n`;
      }
      
      // 添加分隔线
      if (index < analysisResult.issues.length - 1) {
        markdown += `---\n\n`;
      }
    });
  } else {
    markdown += `未发现具体学习问题，如需更详细诊断，请提供更完整的学习日志信息。\n\n`;
  }
  
  return markdown;
}

export default {
  analyzeLearningLog,
  formatAnalysisToMarkdown
}
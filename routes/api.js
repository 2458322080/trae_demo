// API路由 - 处理前端请求
const express = require('express');
const router = express.Router();
const { KnowledgeModel, ChatHistoryModel } = require('../db/models');
const config = require('../config');

// 生成唯一会话ID
function generateSessionId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 检查API密钥中间件
function checkApiKey(req, res, next) {
  if (!config.deepseekApiKey || config.deepseekApiKey === 'YOUR_DEEPSEEK_API_KEY_HERE') {
    return res.status(500).json({
      success: false,
      message: '请在config.js中设置您的DeepSeek API Key'
    });
  }
  next();
}

// 调用DeepSeek API
async function callDeepSeekApi(message, chatHistory = []) {
  try {
    // 构建消息历史
    const messages = [
      { role: 'system', content: 'You are a helpful assistant' }
    ];
    
    // 添加历史消息（最多最近5条）
    const recentMessages = chatHistory.slice(-5);
    messages.push(...recentMessages.map(item => ({
      role: item.message_type === 'user' ? 'user' : 'assistant',
      content: item.content
    })));
    
    // 添加当前消息
    messages.push({ role: 'user', content: message });
    
    // 调用API
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.deepseekApiKey}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: messages,
        stream: false
      })
    });
    
    if (!response.ok) {
      throw new Error(`API请求失败：${response.statusText}`);
    }
    
    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('调用DeepSeek API失败:', error.message);
    throw error;
  }
}

// API路由

// 获取答案（优先从知识库，否则调用AI）
router.post('/get-answer', checkApiKey, async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    
    // 生成会话ID（如果不存在）
    const currentSessionId = sessionId || generateSessionId();
    
    // 保存用户消息
    await ChatHistoryModel.saveMessage(currentSessionId, 'user', message);
    
    // 优先从知识库中查找答案
    let answer = await KnowledgeModel.findAnswer(message);
    
    if (!answer) {
      // 获取会话历史用于上下文
      const history = await ChatHistoryModel.getSessionHistory(currentSessionId);
      // 知识库中没有找到答案，调用DeepSeek API
      answer = await callDeepSeekApi(message, history);
    }
    
    // 保存AI回复
    await ChatHistoryModel.saveMessage(currentSessionId, 'ai', answer);
    
    res.json({
      success: true,
      answer: answer,
      sessionId: currentSessionId
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `获取答案失败：${error.message}`
    });
  }
});

// 获取会话历史
router.get('/chat-history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const history = await ChatHistoryModel.getSessionHistory(sessionId);
    
    res.json({
      success: true,
      history: history
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `获取会话历史失败：${error.message}`
    });
  }
});

// 知识库管理

// 获取所有知识库条目
router.get('/knowledge', async (req, res) => {
  try {
    const knowledge = await KnowledgeModel.getAllKnowledge();
    res.json({
      success: true,
      knowledge: knowledge
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `获取知识库失败：${error.message}`
    });
  }
});

// 添加知识库条目
router.post('/knowledge', async (req, res) => {
  try {
    const { question, answer, keywords } = req.body;
    const id = await KnowledgeModel.addKnowledge(question, answer, keywords);
    
    if (id) {
      res.json({
        success: true,
        id: id,
        message: '添加知识库条目成功'
      });
    } else {
      res.status(500).json({
        success: false,
        message: '添加知识库条目失败'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `添加知识库条目失败：${error.message}`
    });
  }
});

// 更新知识库条目
router.put('/knowledge/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { question, answer, keywords } = req.body;
    const success = await KnowledgeModel.updateKnowledge(id, question, answer, keywords);
    
    if (success) {
      res.json({
        success: true,
        message: '更新知识库条目成功'
      });
    } else {
      res.status(500).json({
        success: false,
        message: '更新知识库条目失败'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `更新知识库条目失败：${error.message}`
    });
  }
});

// 删除知识库条目
router.delete('/knowledge/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const success = await KnowledgeModel.deleteKnowledge(id);
    
    if (success) {
      res.json({
        success: true,
        message: '删除知识库条目成功'
      });
    } else {
      res.status(500).json({
        success: false,
        message: '删除知识库条目失败'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `删除知识库条目失败：${error.message}`
    });
  }
});

module.exports = router;
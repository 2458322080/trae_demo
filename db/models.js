// 数据访问层 - 处理数据库操作
const { pool } = require('./connection');

// 知识库相关操作
const KnowledgeModel = {
  // 从知识库中查找答案
  async findAnswer(question) {
    try {
      // 将问题转换为小写进行匹配
      const questionLower = question.toLowerCase();
      
      // 使用全文搜索或关键词匹配查找相关答案
      const [rows] = await pool.query(
        `SELECT answer FROM knowledge 
         WHERE LOWER(question) LIKE CONCAT('%', ?, '%') 
         OR LOWER(keywords) LIKE CONCAT('%', ?, '%')
         LIMIT 1`,
        [questionLower, questionLower]
      );
      
      return rows.length > 0 ? rows[0].answer : null;
    } catch (error) {
      console.error('查询知识库失败:', error.message);
      return null;
    }
  },
  
  // 获取所有知识库条目
  async getAllKnowledge() {
    try {
      const [rows] = await pool.query('SELECT * FROM knowledge ORDER BY created_at DESC');
      return rows;
    } catch (error) {
      console.error('获取所有知识库条目失败:', error.message);
      return [];
    }
  },
  
  // 添加新的知识库条目
  async addKnowledge(question, answer, keywords) {
    try {
      const [result] = await pool.query(
        'INSERT INTO knowledge (question, answer, keywords) VALUES (?, ?, ?)',
        [question, answer, keywords]
      );
      return result.insertId;
    } catch (error) {
      console.error('添加知识库条目失败:', error.message);
      return null;
    }
  },
  
  // 更新知识库条目
  async updateKnowledge(id, question, answer, keywords) {
    try {
      const [result] = await pool.query(
        'UPDATE knowledge SET question = ?, answer = ?, keywords = ? WHERE id = ?',
        [question, answer, keywords, id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      console.error('更新知识库条目失败:', error.message);
      return false;
    }
  },
  
  // 删除知识库条目
  async deleteKnowledge(id) {
    try {
      const [result] = await pool.query(
        'DELETE FROM knowledge WHERE id = ?',
        [id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      console.error('删除知识库条目失败:', error.message);
      return false;
    }
  }
};

// 对话历史相关操作
const ChatHistoryModel = {
  // 保存对话消息
  async saveMessage(sessionId, messageType, content) {
    try {
      const [result] = await pool.query(
        'INSERT INTO chat_history (session_id, message_type, content) VALUES (?, ?, ?)',
        [sessionId, messageType, content]
      );
      return result.insertId;
    } catch (error) {
      console.error('保存对话消息失败:', error.message);
      return null;
    }
  },
  
  // 获取会话历史
  async getSessionHistory(sessionId) {
    try {
      const [rows] = await pool.query(
        'SELECT message_type, content, created_at FROM chat_history WHERE session_id = ? ORDER BY created_at ASC',
        [sessionId]
      );
      return rows;
    } catch (error) {
      console.error('获取会话历史失败:', error.message);
      return [];
    }
  },
  
  // 获取所有对话历史
  async getAllChatHistory() {
    try {
      const [rows] = await pool.query(
        'SELECT session_id, message_type, content, created_at FROM chat_history ORDER BY created_at DESC LIMIT 100'
      );
      return rows;
    } catch (error) {
      console.error('获取所有对话历史失败:', error.message);
      return [];
    }
  },
  
  // 删除会话历史
  async deleteSessionHistory(sessionId) {
    try {
      const [result] = await pool.query(
        'DELETE FROM chat_history WHERE session_id = ?',
        [sessionId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      console.error('删除会话历史失败:', error.message);
      return false;
    }
  }
};

module.exports = {
  KnowledgeModel,
  ChatHistoryModel
};
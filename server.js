// 服务器主文件 - 应用程序入口点
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// 数据库连接
const { testConnection, initDatabase } = require('./db/connection');

// 创建Express应用
const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static(path.join(__dirname)));

// API路由
const apiRoutes = require('./routes/api');
app.use('/api', apiRoutes);

// 前端路由 - 处理所有其他路由请求index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 启动服务器
async function startServer() {
  try {
    // 测试数据库连接
    await testConnection();
    
    // 初始化数据库表结构
    await initDatabase();
    
    // 启动服务器
    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`);
      console.log(`API文档: http://localhost:${PORT}/api-docs`);
      console.log(`前端应用: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('启动服务器失败:', error.message);
  }
}

// 启动服务器
startServer();

// 处理未捕获的异常
process.on('uncaughtException', (error) => {
  console.error('未捕获的异常:', error.message);
  console.error(error.stack);
});

// 处理未处理的Promise拒绝
process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason);
});
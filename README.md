# 智能客服系统 - MySQL版本

一个基于Web的智能客服系统，结合了MySQL数据库存储和AI回答能力，提供用户与AI客服助手的实时交互功能。

## 技术栈

### 前端
- HTML5
- CSS3 + Tailwind CSS v3
- JavaScript
- Font Awesome

### 后端
- Node.js
- Express
- MySQL2
- DeepSeek API

## 功能特点

1. **智能问答交互**：用户可以输入问题，系统优先从MySQL数据库中的知识库获取答案，若无匹配则调用DeepSeek API
2. **对话历史存储**：所有对话历史都存储在MySQL数据库中，可以跨会话保留
3. **知识库管理**：通过API可以管理知识库（添加、更新、删除条目）
4. **会话管理**：每个用户会话都有唯一ID，支持会话历史查询
5. **主题切换**：提供深色/浅色主题切换功能
6. **响应式设计**：适配不同屏幕尺寸

## 安装和设置

### 前提条件

- Node.js 14+ 
- MySQL 5.7+ 
- DeepSeek API Key（可从[DeepSeek官网](https://deepseek.com/)获取）

### 安装步骤

1. **克隆或下载项目**

2. **安装依赖**
```bash
npm install
```

3. **配置MySQL数据库**
   - 创建名为`customer_service`的数据库
   - 更新`.env`文件中的数据库配置信息：
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password  # 替换为您的MySQL密码
   DB_NAME=customer_service
   DB_PORT=3306
   ```

4. **配置DeepSeek API Key**
   - 在`config.js`文件中设置您的API Key

5. **启动服务器**
```bash
npm start
# 或使用开发模式（支持热重载）
npm run dev
```

6. **访问应用**
   打开浏览器，访问 http://localhost:3000

## 数据库结构

系统会自动创建以下表：

### knowledge（知识库表）
- `id`：主键，自增
- `question`：问题文本
- `answer`：回答文本
- `keywords`：关键词（用于匹配）
- `created_at`：创建时间
- `updated_at`：更新时间

### chat_history（对话历史表）
- `id`：主键，自增
- `session_id`：会话ID
- `message_type`：消息类型（'user'或'ai'）
- `content`：消息内容
- `created_at`：创建时间

## API端点

### 获取答案
- **POST** `/api/get-answer`
- **参数**：`message`（用户问题），`sessionId`（可选）
- **返回**：AI回答和会话ID

### 会话历史
- **GET** `/api/chat-history/:sessionId`
- **返回**：指定会话的历史消息

### 知识库管理
- **GET** `/api/knowledge` - 获取所有知识库条目
- **POST** `/api/knowledge` - 添加知识库条目（参数：`question`, `answer`, `keywords`）
- **PUT** `/api/knowledge/:id` - 更新知识库条目（参数：`question`, `answer`, `keywords`）
- **DELETE** `/api/knowledge/:id` - 删除知识库条目

## 项目结构

```
├── db/                # 数据库相关文件
│   ├── connection.js  # 数据库连接配置
│   └── models.js      # 数据访问层
├── routes/            # API路由
│   └── api.js         # 主要API路由
├── .env               # 环境变量配置
├── .gitignore         # Git忽略文件
├── config.js          # 配置文件
├── index.html         # 主页面
├── script.js          # 前端JavaScript
├── styles.css         # 自定义样式
├── knowledge.json     # 原始知识库文件（已不再使用）
├── knowledge.md       # 知识库说明
├── package.json       # 项目依赖
├── server.js          # 服务器入口文件
└── README.md          # 项目说明
```

## 注意事项

1. 确保MySQL服务正在运行，并且您有创建数据库的权限
2. 首次启动服务器时，系统会自动创建必要的表结构并导入初始知识库数据
3. DeepSeek API Key需要有效才能使用AI回答功能
4. 在生产环境中，请确保保护好您的.env文件，不要将其提交到版本控制系统中

## 开发指南

- 使用`npm run dev`命令启动开发服务器，支持代码热重载
- 前端代码修改后会自动生效
- 后端代码修改后，nodemon会自动重启服务器

## 故障排除

### 数据库连接问题
- 检查MySQL服务是否正在运行
- 确认.env文件中的数据库配置正确
- 确保数据库用户有足够的权限

### API调用失败
- 检查DeepSeek API Key是否正确
- 确认网络连接正常
- 查看服务器日志以获取详细错误信息
// 数据库连接配置
const mysql = require('mysql2');
require('dotenv').config();

// 创建连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 导出promise版本的连接池
const promisePool = pool.promise();

// 测试数据库连接
async function testConnection() {
  try {
    const [rows] = await promisePool.query('SELECT 1 + 1 AS solution');
    console.log('数据库连接成功! 结果:', rows[0].solution);
  } catch (error) {
    console.error('数据库连接失败:', error.message);
    // 提供更详细的错误信息和解决建议
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('访问被拒绝: 请检查用户名和密码是否正确');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('数据库不存在: 请创建名为`customer_service`的数据库');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('连接被拒绝: 请检查MySQL服务器是否正在运行，以及端口是否正确');
    }
  }
}

// 初始化数据库表结构
async function initDatabase() {
  try {
    // 创建知识表
    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS knowledge (
        id INT AUTO_INCREMENT PRIMARY KEY,
        question VARCHAR(255) NOT NULL,
        answer TEXT NOT NULL,
        keywords VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    // 创建对话历史表
    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS chat_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        session_id VARCHAR(36) NOT NULL,
        message_type ENUM('user', 'ai') NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('数据库表结构初始化成功');
    
    // 检查知识表是否为空，如果为空则导入初始数据
    const [rows] = await promisePool.query('SELECT COUNT(*) AS count FROM knowledge');
    if (rows[0].count === 0) {
      await importInitialKnowledge();
    }
  } catch (error) {
    console.error('数据库表初始化失败:', error.message);
  }
}

// 导入初始知识数据
async function importInitialKnowledge() {
  try {
    const initialKnowledge = [
      {
        question: '发货时间',
        answer: '亲，您好！本店的宝贝都是拍下之后的48个小时内尽快给你发货的哦，如果是急件，您可以提前和我们说一下，我们可以提前给您安排发货的呢！付款后我们是当天下午4:00前填写快递单，然后按照先后顺序发货，所以承诺48小时内发货，发货后外省3-5天左右收到的呢亲亲。',
        keywords: '发货,时间,配送'
      },
      {
        question: '什么快递',
        answer: '亲，您好！本店的宝贝一般情况下都是默认是发圆通快递、汇通快递和申通快递的哦，如果您要其他快递，请跟我们客服联系，之后会帮您备注好您需要的快递呢！',
        keywords: '快递,物流,配送方式'
      },
      {
        question: '到货时间',
        answer: '亲，您好！请您放心呢，我们家的合作快递都是非常的给力的哦，江浙沪地区一般是发货后的1-3天左右到货，其他地区一般是发货后的3-6天左右到货，根据发货仓库和运输快递的情况，具体到货时效以快递送货时间为准哦，感谢您的支持与理解，麻烦您收到货的时候认真仔细的检查一下，如果有什么问题，您可以随时和我们联系，我们会尽快给您处理的，祝您购物愉快！',
        keywords: '到货,收到,配送时间'
      },
      {
        question: '是否有货',
        answer: '亲，您好！本店的宝贝可以拍下的都是有货的哦，这个请您放心，如果有看中的宝贝您就可以去拍下了哦！',
        keywords: '有货,库存,现货'
      }
    ];
    
    for (const item of initialKnowledge) {
      await promisePool.query(
        'INSERT INTO knowledge (question, answer, keywords) VALUES (?, ?, ?)',
        [item.question, item.answer, item.keywords]
      );
    }
    
    console.log('初始知识数据导入成功');
  } catch (error) {
    console.error('初始知识数据导入失败:', error.message);
  }
}

module.exports = {
  pool: promisePool,
  testConnection,
  initDatabase
};
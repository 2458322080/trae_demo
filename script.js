// 全局变量
let chatHistory = [];
let isDarkMode = true;
let sessionId = null;

// DOM元素
const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const chatContainer = document.getElementById('chatContainer');
const downloadBtn = document.getElementById('downloadBtn');
const themeToggle = document.getElementById('themeToggle');

// 初始化
function init() {
    // 从本地存储恢复会话ID
    sessionId = localStorage.getItem('sessionId');
    
    // 如果没有会话ID，生成新的
    if (!sessionId) {
        sessionId = generateSessionId();
        localStorage.setItem('sessionId', sessionId);
    }

    // 自动调整文本域高度
    userInput.addEventListener('input', adjustTextareaHeight);
    
    // 表单提交处理
    chatForm.addEventListener('submit', handleSubmit);
    
    // 下载对话
    downloadBtn.addEventListener('click', downloadChatHistory);
    
    // 主题切换
    themeToggle.addEventListener('click', toggleTheme);
    
    // 加载上次会话历史（可选）
    // loadSessionHistory();
}

// 生成会话ID
function generateSessionId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 加载会话历史
async function loadSessionHistory() {
    try {
        const response = await fetch(`/api/chat-history/${sessionId}`);
        const data = await response.json();
        
        if (data.success && data.history) {
            // 清空当前聊天
            chatContainer.innerHTML = '';
            chatHistory = [];
            
            // 添加历史消息
            data.history.forEach(item => {
                addMessageToChat(item.message_type, item.content);
            });
        }
    } catch (error) {
        console.error('加载会话历史失败:', error);
    }
}

// 调整文本域高度
function adjustTextareaHeight() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
    // 限制最大高度
    if (this.scrollHeight > 120) {
        this.style.height = '120px';
        this.style.overflowY = 'auto';
    } else {
        this.style.overflowY = 'hidden';
    }
}

// 处理表单提交
async function handleSubmit(e) {
    e.preventDefault();
    
    const message = userInput.value.trim();
    if (!message) return;
    
    // 添加用户消息到聊天界面
    addMessageToChat('user', message);
    
    // 清空输入框
    userInput.value = '';
    adjustTextareaHeight.call(userInput);
    
    // 显示正在输入指示器
    const typingIndicator = showTypingIndicator();
    
    try {
        // 调用后端API获取答案
        const response = await fetch('/api/get-answer', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                sessionId: sessionId
            })
        });
        
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.message || '获取答案失败');
        }
        
        // 更新会话ID（如果后端返回了新的）
        if (data.sessionId) {
            sessionId = data.sessionId;
            localStorage.setItem('sessionId', sessionId);
        }
        
        // 移除正在输入指示器
        removeTypingIndicator(typingIndicator);
        
        // 添加AI回复到聊天界面
        addMessageToChat('ai', data.answer);
        
    } catch (error) {
        // 移除正在输入指示器
        removeTypingIndicator(typingIndicator);
        
        // 显示错误消息
        addMessageToChat('ai', `抱歉，发生错误：${error.message}`, true);
        showNotification('请求失败，请检查网络连接或稍后再试', 'error');
    }
}

// 添加消息到聊天界面
function addMessageToChat(type, message, isError = false) {
    const isUser = type === 'user';
    
    // 保存到历史记录
    chatHistory.push({
        type: type,
        message: message,
        timestamp: new Date()
    });
    
    // 创建消息元素
    const messageElement = document.createElement('div');
    messageElement.className = `flex items-start space-x-3 message-enter ${isUser ? 'flex-row-reverse' : ''}`;
    
    // 头像
    const avatarElement = document.createElement('div');
    avatarElement.className = `w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${isUser ? 'bg-secondary' : 'bg-primary'}`;
    avatarElement.innerHTML = isUser ? '<i class="fa fa-user"></i>' : '<i class="fa fa-robot"></i>';
    
    // 消息内容
    const contentWrapper = document.createElement('div');
    contentWrapper.className = `max-w-[80%] ${isUser ? 'text-right' : ''}`;
    
    const contentElement = document.createElement('div');
    contentElement.className = `glass-effect p-4 rounded-lg ${isUser ? 'rounded-tr-none' : 'rounded-tl-none'} ${isError ? 'border-error/50 bg-error/10' : ''}`;
    
    // 格式化消息内容（支持简单的Markdown）
    const formattedMessage = formatMessage(message);
    contentElement.innerHTML = formattedMessage;
    
    // 时间戳
    const timeElement = document.createElement('div');
    timeElement.className = 'text-xs text-gray-400 mt-1';
    timeElement.textContent = formatTime(new Date());
    
    // 组装元素
    contentWrapper.appendChild(contentElement);
    contentWrapper.appendChild(timeElement);
    messageElement.appendChild(avatarElement);
    messageElement.appendChild(contentWrapper);
    
    // 添加到聊天容器
    chatContainer.appendChild(messageElement);
    
    // 滚动到底部
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// 显示正在输入指示器
function showTypingIndicator() {
    const indicatorElement = document.createElement('div');
    indicatorElement.className = 'flex items-start space-x-3 message-enter';
    indicatorElement.id = 'typingIndicator';
    
    const avatarElement = document.createElement('div');
    avatarElement.className = 'w-8 h-8 rounded-full bg-primary flex-shrink-0 flex items-center justify-center';
    avatarElement.innerHTML = '<i class="fa fa-robot"></i>';
    
    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'max-w-[80%]';
    
    const contentElement = document.createElement('div');
    contentElement.className = 'glass-effect p-4 rounded-lg rounded-tl-none';
    contentElement.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
    
    contentWrapper.appendChild(contentElement);
    indicatorElement.appendChild(avatarElement);
    indicatorElement.appendChild(contentWrapper);
    
    chatContainer.appendChild(indicatorElement);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    
    return indicatorElement;
}

// 移除正在输入指示器
function removeTypingIndicator(element) {
    if (element && element.parentNode) {
        element.parentNode.removeChild(element);
    }
}

// 格式化消息内容
function formatMessage(message) {
    // 替换换行符
    let formatted = message.replace(/\n/g, '<br>');
    
    // 简单的Markdown支持
    // 加粗
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // 斜体
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // 代码
    formatted = formatted.replace(/`(.*?)`/g, '<code class="bg-black/30 px-1 rounded">$1</code>');
    
    return formatted;
}

// 格式化时间
function formatTime(date) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
}

// 下载对话历史
function downloadChatHistory() {
    if (chatHistory.length === 0) {
        showNotification('暂无对话记录可下载', 'error');
        return;
    }
    
    // 构建对话文本
    let chatText = '=== 对话记录 ===\n';
    chatText += `生成时间：${new Date().toLocaleString()}\n\n`;
    
    chatHistory.forEach(item => {
        const type = item.type === 'user' ? '用户' : 'AI';
        const time = item.timestamp.toLocaleString();
        chatText += `[${time}] ${type}：\n${item.message}\n\n`;
    });
    
    // 创建Blob对象
    const blob = new Blob([chatText], { type: 'text/plain;charset=utf-8' });
    
    // 创建下载链接
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `对话记录_${new Date().toISOString().replace(/[:.]/g, '-')}.txt`;
    
    // 触发下载
    document.body.appendChild(a);
    a.click();
    
    // 清理
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
    
    showNotification('对话记录已下载');
}

// 切换主题
function toggleTheme() {
    isDarkMode = !isDarkMode;
    const icon = themeToggle.querySelector('i');
    
    if (isDarkMode) {
        document.body.classList.remove('bg-gradient-to-br', 'from-slate-100', 'to-blue-100');
        document.body.classList.add('bg-gradient-to-br', 'from-slate-900', 'to-indigo-900');
        document.body.classList.add('text-white');
        icon.className = 'fa fa-moon-o';
    } else {
        document.body.classList.remove('bg-gradient-to-br', 'from-slate-900', 'to-indigo-900');
        document.body.classList.add('bg-gradient-to-br', 'from-slate-100', 'to-blue-100');
        document.body.classList.remove('text-white');
        document.body.classList.add('text-slate-800');
        icon.className = 'fa fa-sun-o';
    }
    
    // 保存主题偏好
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
}

// 显示通知
function showNotification(message, type = 'success') {
    // 检查是否已存在通知
    const existingNotification = document.getElementById('notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.id = 'notification';
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 transform transition-all duration-300 ease-in-out translate-x-full`;
    
    // 设置样式基于类型
    if (type === 'error') {
        notification.classList.add('bg-error', 'text-white');
        notification.innerHTML = `<i class="fa fa-exclamation-circle mr-2"></i>${message}`;
    } else {
        notification.classList.add('bg-success', 'text-white');
        notification.innerHTML = `<i class="fa fa-check-circle mr-2"></i>${message}`;
    }
    
    document.body.appendChild(notification);
    
    // 显示通知
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
        notification.classList.add('translate-x-0');
    }, 10);
    
    // 自动关闭
    setTimeout(() => {
        notification.classList.remove('translate-x-0');
        notification.classList.add('translate-x-full');
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// 当DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
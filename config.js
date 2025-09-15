// 前端配置文件
const config = {
    // 配置已移至后端，前端通过API调用获取服务
    apiBaseUrl: '' // 留空使用相对路径
};

// 导出配置（如果在模块化环境中使用）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = config;
}